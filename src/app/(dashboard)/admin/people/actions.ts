"use server";

import { z } from "zod";
import { ASK_EMAIL, phoneOnly, phoneOnlyEmail } from "@/lib/people/phone-only";
import { isRobotEmail } from "@/lib/people/hidden";
import { escapeLike } from "@/lib/auth/master-login";
import { appUrl as liveAppUrl } from "@/lib/app-url";
import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { deriveName, generateCredential, issueSetupLink, sendCredentialEmails, sendResendEmail } from "@/lib/auth/roster";
import { STAGE_LABEL, isStage, loadPeople, personKey } from "@/lib/crm/people";
import { audit } from "@/lib/auth/audit";
import { PERSONAL_LIMITS } from "@/lib/email/personal-plan";
import { sendPersonalEmails, sendWaitingPersonal, type PersonalReport } from "@/lib/email/personal";
import { checkSendBody, type DesignedInput } from "@/lib/email/designed-html";
import { CAME_FROM, CRM_SQL_NEEDED, LOST_REASONS, STEPS, crmWord, type PersonAddBody, type PersonCrmBody } from "@/lib/app-api/contract-crm";
import { removePerson } from "@/lib/crm/remove-person";
import { STAGE_OF_STEP } from "@/lib/crm/stages";
import { waDigits } from "@/lib/phone";
import { tidyPhone } from "@/lib/front/call-request";
import { stripMarkup } from "@/lib/sanitize";
import { isEnrolFilter, isEnrolled, keepEnrol, type EnrolFilter } from "@/lib/crm/enrolment";

type Result = { error: string | null };
const NO_REPORT: PersonalReport = { error: null, sent: [], queued: [], failed: [], noEmail: [], duplicates: 0, remainingToday: 0, queueFailed: false };
const clean = (email: string) => email.trim().toLowerCase();
const ok = (email: string): Result => {
  revalidatePath("/admin/people");
  revalidatePath("/admin");
  void email;
  return { error: null };
};

/** Move someone to a pipeline stage (and log it on their timeline). */
export async function setStage(email: string, stage: string): Promise<Result> {
  const admin0 = await requireSuperAdmin();
  if (!admin0) return { error: "Not authorized." };
  if (!isStage(stage)) return { error: "Unknown stage." };
  const admin = createAdminClient();
  const e = clean(email);
  const lost = stage === "not_interested" || stage === "no_reply";
  const had = await admin.from("crm_contacts").select("stage").eq("email", e).maybeSingle();
  if (had.error) return { error: "Couldn't save the stage." };
  const was = (had.data as { stage?: string } | null)?.stage;
  // An installed app sends the step back with every save, and knows a visit only as a talk: nothing moved, nothing to write.
  if (was === stage || (was === "visit" && stage === "call_done")) return ok(e);
  // Lost takes the next day away, as in changePerson.
  const { error } = await admin.from("crm_contacts").upsert({ email: e, stage, updated_at: new Date().toISOString(), ...(lost ? { next_follow_up_at: null } : {}) }, { onConflict: "email" });
  if (error) return { error: crmStepMissing(error) ? CRM_SQL_NEEDED : "Couldn't save the stage." };
  // When they were lost counts for the week. Without the database step there is no place for it, and the stage stands.
  await admin.from("crm_contacts").upsert({ email: e, lost_at: lost ? new Date().toISOString() : null, lost_reason: stage === "no_reply" ? "no_answer" : null }, { onConflict: "email" });
  await admin.from("crm_activities").insert({ email: e, kind: "stage", body: `Moved to ${STAGE_LABEL[stage]}`, created_by: admin0.id });
  return ok(e);
}

/** The database refused because 2027_01_02_crm.sql is not in: a column that is not there, or a stage it does not know. */
const crmStepMissing = (e: { message: string }): boolean => /came_from|lost_reason|lost_at|crm_contacts_stage_check/i.test(e.message);

const day = /^\d{4}-\d{2}-\d{2}$/;
const ids = <T extends string>(list: readonly { id: T }[]) => z.enum(list.map((x) => x.id) as [T, ...T[]]);
const nextDay = z.union([z.string().regex(day), z.null()]);
const changeShape = z.object({
  step: z.enum(["new", "talked", "visit", "price", "lost"]).optional(),
  reason: ids(LOST_REASONS).optional(),
  from: ids(CAME_FROM).optional(),
  next: nextDay.optional(),
  note: z.string().max(2000).optional(),
  call: z.enum(["talked", "no_answer"]).optional(),
});
/** Lost already: a reason added later does not make it a new loss of this week. */
const LOST_STAGES = new Set(["not_interested", "no_reply"]);
const morning = (d: string) => new Date(`${d}T09:00:00+05:30`).toISOString();

/**
 * One change to somebody who wants to join: the step, the next day, where they came from, a note, how the call went.
 * Only what is given changes. Lost takes the next day away. Writes the contact first, so a failure leaves no half line
 * in the history. Super Admin only.
 */
export async function changePerson(email: string, input: PersonCrmBody): Promise<Result & { missingStep?: boolean }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  const parsed = changeShape.safeParse(input);
  if (!parsed.success) return { error: "That could not be read. Nothing was changed." };
  const b = parsed.data;
  const note = (b.note ?? "").trim();
  if (b.reason && b.step !== "lost") return { error: "A reason belongs to Lost." };
  if (!b.step && !b.from && b.next === undefined && !note && !b.call) return { error: "Nothing to save." };
  const e = clean(email);
  const admin = createAdminClient();
  const had = await admin.from("crm_contacts").select("stage").eq("email", e).maybeSingle();
  if (had.error) return { error: "Couldn't save that. Nothing was changed." };
  const was = String((had.data as { stage?: string } | null)?.stage ?? "new");
  // A talk moves somebody who was only new, or given up, one step on. Nobody moves back by a call.
  const talkedNow = b.call === "talked" && !b.step && ["new", "contacted", "no_reply", "not_interested"].includes(was);
  const stage = b.step ? STAGE_OF_STEP[b.step] : talkedNow ? "call_done" : undefined;
  const now = new Date().toISOString();
  const next = b.next !== undefined ? b.next : b.step === "lost" ? null : undefined;
  const base = { email: e, updated_at: now, ...(stage ? { stage } : {}), ...(next !== undefined ? { next_follow_up_at: next ? morning(next) : null } : {}) };
  const extra = { ...(b.from ? { came_from: b.from } : {}), ...(stage ? { lost_reason: b.step === "lost" ? (b.reason ?? null) : null, ...(b.step !== "lost" ? { lost_at: null } : LOST_STAGES.has(was) ? {} : { lost_at: now }) } : {}) };
  let saved = await admin.from("crm_contacts").upsert({ ...base, ...extra }, { onConflict: "email" });
  // Before the database step: everything the old columns can hold is saved. The reason stands in the history line.
  if (saved.error && crmStepMissing(saved.error) && !b.from && b.step !== "visit") saved = await admin.from("crm_contacts").upsert(base, { onConflict: "email" });
  if (saved.error) return crmStepMissing(saved.error) ? { error: CRM_SQL_NEEDED, missingStep: true } : { error: "Couldn't save that. Nothing was changed." };

  const lines: { kind: string; body: string }[] = [];
  if (b.call) lines.push({ kind: "call", body: [b.call === "talked" ? "Talked" : "No answer", note].filter(Boolean).join(". ") });
  else if (note) lines.push({ kind: "note", body: note });
  if (b.step && (stage !== was || b.reason)) lines.push({ kind: "stage", body: `Moved to ${crmWord(STEPS, b.step)}${b.reason ? `: ${crmWord(LOST_REASONS, b.reason)}` : ""}` });
  if (lines.length) {
    const act = await admin.from("crm_activities").insert(lines.map((l) => ({ email: e, ...l, created_by: me.id })));
    if (act.error) {
      ok(e);
      return { error: note ? "Saved, but the note was not. Write it again." : "Saved, but it is missing in the history." };
    }
  }
  return ok(e);
}

const addShape = z.object({
  name: z.string().trim().min(1).max(160),
  phone: z.string().trim().max(40).optional().default(""),
  email: z.string().trim().max(200).optional().default(""),
  from: ids(CAME_FROM),
  next: nextDay.optional(),
  note: z.string().max(2000).optional().default(""),
});

/** Somebody who did not fill a form: a WhatsApp message, a college, a friend. The same number or email is never added twice. */
export async function addPerson(input: PersonAddBody): Promise<AddEmailResult> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  const parsed = addShape.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.path[0] === "name" ? "Write the name." : "That could not be read. Nothing was saved." };
  const b = parsed.data;
  const phone = b.phone ? tidyPhone(b.phone) : null;
  if (b.phone && !phone) return { error: "Check the mobile number." };
  const mail = b.email ? emailShape.safeParse(b.email) : null;
  if (mail && (!mail.success || phoneOnly(mail.data) || isRobotEmail(mail.data))) return { error: "Check the email address." };
  if (!phone && !mail) return { error: "Write a mobile number or an email." };
  const admin = createAdminClient();
  const people = await loadPeople(admin).catch(() => null);
  if (!people) return { error: "The list could not be read, so nothing was saved. Try again." };
  const e = mail?.success ? mail.data : phoneOnlyEmail(phone!);
  const same = people.find((p) => p.email === e || (phone && waDigits(p.phone) === waDigits(phone)));
  if (same) return { error: `${same.name} is in the list already.`, taken: true, openKey: same.key };
  const now = new Date().toISOString();
  const name = stripMarkup(b.name);
  // The same moment in both rows: added by hand is not "nobody has answered".
  const row = await admin.from("enquiries").insert({ name, email: e, phone, status: "other", message: null, source: crmWord(CAME_FROM, b.from), created_at: now });
  if (row.error) return { error: "Couldn't save that. Try again." };
  const contact = await admin.from("crm_contacts").upsert({ email: e, updated_at: now, next_follow_up_at: b.next ? morning(b.next) : null }, { onConflict: "email" });
  const note = stripMarkup(b.note).trim();
  const act = note ? await admin.from("crm_activities").insert({ email: e, kind: "note", body: note, created_by: me.id }) : { error: null };
  ok(e);
  if (contact.error || act.error) return { error: `${name} is saved, but the ${contact.error ? "next day" : "note"} is not. Open them and add it.`, key: personKey(e) };
  return { error: null, key: personKey(e) };
}

/** Deletes somebody who only asked, with every note. A student or a payment is never deleted here. */
export async function deletePerson(email: string): Promise<Result> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  const admin = createAdminClient();
  const r = await removePerson(admin, clean(email));
  if (r.error) return r;
  await audit(admin, { action: "pipeline.deleted", targetType: "crm", targetId: null, details: {}, actor: me }).catch(() => {});
  return ok(email);
}

/** Set (or clear, with an empty date) the next follow-up. */
export async function setFollowUp(email: string, date: string): Promise<Result> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };
  const admin = createAdminClient();
  const at = date ? new Date(`${date}T09:00:00+05:30`).toISOString() : null;
  const { error } = await admin.from("crm_contacts").upsert({ email: clean(email), next_follow_up_at: at, updated_at: new Date().toISOString() }, { onConflict: "email" });
  if (error) return { error: "Couldn't save the follow-up." };
  return ok(email);
}

/** Log a call, WhatsApp, meeting or note. A call or a meeting moves somebody new to "Contacted". */
export async function logActivity(email: string, kind: string, body: string): Promise<Result> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  if (!["note", "call", "whatsapp", "email", "meeting"].includes(kind)) return { error: "Unknown activity." };
  const text = body.trim().slice(0, 4000);
  const admin = createAdminClient();
  const e = clean(email);
  const { error } = await admin.from("crm_activities").insert({ email: e, kind, body: text || null, created_by: me.id });
  if (error) return { error: "Couldn't save that." };
  // A message that was opened or sent is not a talk yet: only a call or a meeting moves them on.
  if (kind === "call" || kind === "meeting") {
    const { data: c } = await admin.from("crm_contacts").select("stage").eq("email", e).maybeSingle();
    if (!c || c.stage === "new") {
      await admin.from("crm_contacts").upsert({ email: e, stage: "contacted", updated_at: new Date().toISOString() }, { onConflict: "email" });
    }
  }
  return ok(e);
}

/** The same check as the enquiry form (request-invitation). */
const emailShape = z.string().trim().toLowerCase().email().max(200);

export type AddEmailResult = { error: string | null; /** Where the person is now. */ key?: string; /** Somebody else has this email: their record, when it is in People. */ openKey?: string | null; taken?: boolean };

/**
 * The email of somebody who gave only a phone number. People are kept by email,
 * so their rows move to it: contact, history, enquiries. When one step fails the
 * earlier ones are put back.
 */
export async function addEmail(email: string, typed: string): Promise<AddEmailResult> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  const from = clean(email);
  if (!phoneOnly(from)) return { error: "This person already has an email." };
  const p = emailShape.safeParse(typed);
  if (!p.success || phoneOnly(p.data) || isRobotEmail(p.data)) return { error: "Check the email address." };
  const to = p.data;
  const admin = createAdminClient();

  const away = { error: "Could not save the email. Nothing was changed. Try again." };
  const had = await Promise.all(["profiles", "enquiries", "crm_contacts", "credential_invites"].map((t) => admin.from(t).select("email").ilike("email", escapeLike(to)).limit(1)));
  if (had.some((r) => r.error)) return away;
  if (had.some((r) => r.data?.length)) {
    // Who has it is a help. When the people cannot be read, the refusal still stands.
    const other = (await loadPeople(admin).catch(() => [])).find((x) => x.email === to);
    return { error: "Another person already has this email.", taken: true, openKey: other?.key ?? null };
  }

  const [acts, asked] = await Promise.all([admin.from("crm_activities").select("id").eq("email", from), admin.from("enquiries").select("id").eq("email", from)]);
  if (acts.error || asked.error) return away;
  const ids = (r: { data: unknown }) => ((r.data ?? []) as { id: string }[]).map((x) => x.id);
  if (!ids(asked).length) return { error: "This person was not found." };
  const steps: ((from: string, to: string) => PromiseLike<{ error: unknown }>)[] = [
    (a, b) => admin.from("crm_contacts").update({ email: b }).eq("email", a),
    (_, b) => admin.from("crm_activities").update({ email: b }).in("id", ids(acts)),
    (_, b) => admin.from("enquiries").update({ email: b }).in("id", ids(asked)),
  ];
  for (let i = 0; i < steps.length; i++) {
    if (!(await steps[i]!(from, to)).error) continue;
    let back = true;
    for (const undo of steps.slice(0, i).reverse()) if ((await undo(to, from)).error) back = false;
    return back ? away : { error: "The email was saved only in part. Try again, and tell the developer if it stays like this." };
  }
  await admin.from("crm_activities").insert({ email: to, kind: "note", body: "Email added", created_by: me.id });
  ok(to);
  return { error: null, key: personKey(to) };
}

/** Turn an enquiry into a student account and return a one-time setup link. */
export async function convertToStudent(email: string, name: string): Promise<{ error: string | null; setupUrl: string | null }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized.", setupUrl: null };
  const e = clean(email);
  if (phoneOnly(e)) return { error: ASK_EMAIL, setupUrl: null };
  const admin = createAdminClient();
  const { data: existing } = await admin.from("profiles").select("id").eq("email", e).maybeSingle();
  if (!existing) {
    const { data: created, error } = await admin.auth.admin.createUser({ email: e, password: generateCredential(), email_confirm: true });
    if (error || !created.user) return { error: error?.message ?? "Couldn't create the account.", setupUrl: null };
    await admin.from("profiles").update({ scope: "full" }).eq("id", created.user.id);
  }
  await admin
    .from("credential_invites")
    .upsert({ email: e, name: name.trim() || deriveName(e), status: "pending", error_reason: null, sent_at: null }, { onConflict: "email" });
  await admin.from("crm_contacts").upsert({ email: e, stage: "joined", updated_at: new Date().toISOString() }, { onConflict: "email" });
  await admin.from("crm_activities").insert({ email: e, kind: "stage", body: "Became a student", created_by: me.id });
  const appUrl = liveAppUrl();
  const setupUrl = await issueSetupLink(admin, e, appUrl, me.id);
  revalidatePath("/admin/students");
  revalidatePath("/admin/emails");
  ok(e);
  return { error: null, setupUrl };
}

/* ------------------------------------------------------------------ */
/* Pipeline v2: paid, invite, email a filtered group                   */
/* ------------------------------------------------------------------ */

/** The email template id pipeline emails are logged under (their timeline and "Send waiting" read it). */
const PIPELINE_TEMPLATE = "pipeline";

type PaidRow = { paid_at: string | null; paid_amount: number | string | null; paid_note: string | null; paid_by: string | null };
const rupees = (n: number | string | null): string => (n == null ? "no amount" : `₹${Number(n).toLocaleString("en-IN")}`);
const paidWords = (w: PaidRow): string => `${rupees(w.paid_amount)} on ${new Date(w.paid_at as string).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}${w.paid_note ? `. ${w.paid_note}` : ""}`;

/**
 * Mark someone paid (or not paid). Only an admin's own word: there is no payment provider. The first day stays when
 * it is marked again, and every change writes what stood there before into the timeline. Needs the database step
 * 2026_11_15_people_payment.sql; until it is pasted this says so and
 * nothing is written.
 */
export async function markPaid(email: string, paid: boolean, amount?: number | null, note?: string | null): Promise<Result & { missingStep?: boolean }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  const e = clean(email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return { error: "No email for this person." };
  const amt = paid && amount != null && Number.isFinite(amount) && amount >= 0 ? Math.round(amount * 100) / 100 : null;
  const admin = createAdminClient();
  const now = new Date().toISOString();
  const words = (note ?? "").trim().slice(0, 300) || null;
  const read = await admin.from("crm_contacts").select("paid_at, paid_amount, paid_note, paid_by").eq("email", e).maybeSingle();
  const was = (read.error ? null : read.data) as PaidRow | null;
  // A failed read must not write over a payment nobody has seen. A missing column is told below.
  if (read.error && !/paid_at|paid_amount|paid_note|paid_by|column/i.test(read.error.message)) return { error: "Couldn't save that." };
  const before = was?.paid_at ? was : null;
  const next = paid
    ? before
      ? { paid_at: before.paid_at, paid_amount: amt ?? (before.paid_amount == null ? null : Number(before.paid_amount)), paid_note: words ?? before.paid_note, paid_by: before.paid_by }
      : { paid_at: now, paid_amount: amt, paid_note: words, paid_by: me.id }
    : { paid_at: null, paid_amount: null, paid_note: was?.paid_note ?? null, paid_by: null };
  // The same again, or "not paid" for somebody who never was: nothing changes and the history gets no second line.
  if (!read.error && (paid ? before && Number(before.paid_amount ?? -1) === Number(next.paid_amount ?? -1) && before.paid_note === next.paid_note : !before)) return ok(e);
  const { error } = await admin.from("crm_contacts").upsert({ email: e, ...next, updated_at: now }, { onConflict: "email" });
  if (error) {
    if (/paid_at|paid_amount|paid_note|paid_by|column/i.test(error.message)) return { error: "Paste 2026_11_15_people_payment.sql in Supabase first, then Mark paid will save.", missingStep: true };
    return { error: "Couldn't save that." };
  }
  const body = !paid
    ? `Marked not paid${before ? `. Before: ${paidWords(before)}` : ""}`
    : before
      ? `Payment changed to ${rupees(next.paid_amount)}${words ? `. ${words}` : ""}. Before: ${paidWords(before)}`
      : `Marked paid${amt != null ? `: ${rupees(amt)}` : ""}${words ? `. ${words}` : ""}`;
  // The "payment" kind comes with the same database step; a note keeps the history if it is refused.
  const act = await admin.from("crm_activities").insert({ email: e, kind: "payment", body, created_by: me.id });
  if (act.error) await admin.from("crm_activities").insert({ email: e, kind: "note", body, created_by: me.id });
  return ok(e);
}

/**
 * Send the login link (invite). Someone without an account gets one first,
 * exactly as "Make a student" does. Goes through the shared credential sender.
 */
export async function sendInvite(email: string, name: string): Promise<{ error: string | null; sent: boolean; reason?: string }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized.", sent: false };
  const e = clean(email);
  if (phoneOnly(e)) return { error: ASK_EMAIL, sent: false };
  const admin = createAdminClient();
  const { data: existing } = await admin.from("profiles").select("id").eq("email", e).maybeSingle();
  if (!existing) {
    const made = await convertToStudent(e, name);
    if (made.error) return { error: made.error, sent: false };
  } else {
    await admin.from("credential_invites").upsert({ email: e, name: name.trim() || deriveName(e), status: "pending" }, { onConflict: "email", ignoreDuplicates: true });
  }
  const report = await sendCredentialEmails([e], { admin, appUrl: liveAppUrl(), sendEmail: sendResendEmail, sentBy: me.id });
  await admin.from("crm_activities").insert({ email: e, kind: "email", body: report.sent ? "Login link sent" : `Login link failed: ${report.results[0]?.reason ?? "unknown"}`, created_by: me.id });
  revalidatePath("/admin/students");
  revalidatePath("/admin/emails");
  ok(e);
  return { error: null, sent: report.sent > 0, reason: report.results[0]?.reason };
}

/**
 * Email a group from the pipeline (one person or a filtered view). Only
 * addresses that are in the pipeline are emailed, whatever the page sends.
 * Shared sender and daily allowance; the rest wait in the queue.
 */
export async function emailPeople(input: { emails: string[]; subject: string; body: string; designed?: DesignedInput; audience?: EnrolFilter }): Promise<PersonalReport> {
  const me = await requireSuperAdmin();
  if (!me) return { ...NO_REPORT, error: "Only the Super Admin can send emails." };
  const ready = checkSendBody(input.subject, input.body, input.designed);
  if ("error" in ready) return { ...NO_REPORT, error: ready.error };
  const want = new Set(input.emails.map(clean));
  if (!want.size) return { ...NO_REPORT, error: "Pick at least one person." };
  if (want.size > PERSONAL_LIMITS.recipients) return { ...NO_REPORT, error: `${PERSONAL_LIMITS.recipients} people at a time at most.` };
  const admin = createAdminClient();
  const audience = isEnrolFilter(input.audience) ? input.audience : "";
  const everyone = await loadPeople(admin).catch(() => null);
  if (!everyone) return { ...NO_REPORT, error: "The people could not be read. Nothing was sent. Try again." };
  const inPipeline = everyone.filter((p) => want.has(p.email));
  if (!inPipeline.length) return { ...NO_REPORT, error: "None of these people are in the pipeline." };
  // Somebody who asked for a call gave no email: nothing is sent to the address that stands in for one.
  const reachable = inPipeline.filter((p) => !phoneOnly(p.email));
  if (!reachable.length) return { ...NO_REPORT, error: ASK_EMAIL };
  // The "Not enrolled yet" / "Enrolled" filter is checked again here, not trusted from the page.
  const people = reachable.filter((p) => keepEnrol(isEnrolled(p), audience));
  if (!people.length) return { ...NO_REPORT, error: audience === "enrolled" ? "None of them are enrolled." : "All of them are enrolled already." };
  const report = await sendPersonalEmails(
    admin,
    people.map((p) => ({ email: p.email, name: p.name })),
    { subject: input.subject, body: input.body, templateId: PIPELINE_TEMPLATE, sentBy: me.id, designed: ready.designed },
  );
  await audit(admin, {
    action: "pipeline.emailed",
    targetType: "crm",
    targetId: null,
    details: { picked: people.length, sent: report.sent.length, queued: report.queued.length, failed: report.failed.length, subject: input.subject.trim().slice(0, 160), designed: Boolean(ready.designed), audience: audience || null },
    actor: me,
  }).catch(() => {});
  revalidatePath("/admin/people");
  revalidatePath("/admin/emails");
  return report;
}

/** Send the pipeline emails that are waiting, up to today's allowance. */
export async function sendWaitingPeopleEmails(): Promise<{ error: string | null; sent: number; failed: number; left: number }> {
  if (!(await requireSuperAdmin())) return { error: "Only the Super Admin can send emails.", sent: 0, failed: 0, left: 0 };
  const r = await sendWaitingPersonal(createAdminClient(), [PIPELINE_TEMPLATE]);
  revalidatePath("/admin/people");
  return r;
}

/** Log that WhatsApp messages were opened for these people (so "last contact" moves). */
export async function logWhatsApp(emails: string[], text: string): Promise<Result> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  const list = [...new Set(emails.map(clean))].filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)).slice(0, 500);
  if (!list.length) return { error: null };
  const admin = createAdminClient();
  const body = text.trim().slice(0, 1000) || null;
  const { error } = await admin.from("crm_activities").insert(list.map((email) => ({ email, kind: "whatsapp", body, created_by: me.id })));
  if (error) return { error: "Couldn't save that." };
  revalidatePath("/admin/people");
  revalidatePath("/admin");
  return { error: null };
}
