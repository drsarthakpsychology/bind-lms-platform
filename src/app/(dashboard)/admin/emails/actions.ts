"use server";

import { adminSight } from "@/lib/people/sight";
import { sendPersonalEmails } from "@/lib/email/personal";
import { appUrl as liveAppUrl } from "@/lib/app-url";
import { revalidatePath } from "next/cache";
import { requireAdmin, requireSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { allRows } from "@/lib/db/all-rows";
import { sendResendEmail, sendCredentialEmails } from "@/lib/auth/roster";
import { isTestCohort } from "@/lib/test-mode/rules";
import { cleanDesignedHtml, fillDesigned, prepareDesigned, type DesignedInput } from "@/lib/email/designed-html";
import { mergeVars } from "@/lib/email/personal-plan";
import { loadPeople } from "@/lib/crm/people";
import { ASK_EMAIL, phoneOnly } from "@/lib/people/phone-only";

export type RecipientData = {
  courses: Array<{ id: string; title: string }>;
  /** Cohorts, newest first, so "message just Cohort 2" is one tap. */
  cohorts: Array<{ id: string; name: string; status: string }>;
  students: Array<{ id: string; email: string }>;
  /** courseId → enrolled student user ids (for the by-course shortcuts). */
  enrolledByCourse: Record<string, string[]>;
  /** cohortId → that cohort's student user ids (for the by-cohort shortcuts). */
  membersByCohort: Record<string, string[]>;
};

/** Load the recipient universe for the compose tab (courses, cohorts, students). */
export async function loadRecipientData(): Promise<RecipientData> {
  const profile = await requireAdmin();
  if (!profile) return { courses: [], cohorts: [], students: [], enrolledByCourse: {}, membersByCohort: {} };

  const supabase = await createAdminClient();
  const [{ data: courses }, { data: students }, { data: enrollments }, cohortsRes, membersRes] = await Promise.all([
    supabase.from("courses").select("id, title").eq("is_published", true).order("title", { ascending: true }),
    // Every row, a page at a time: one read stops at 1000 rows.
    allRows(() =>
      supabase
        .from("profiles")
        .select("id, email, is_test")
        .eq("role", "student")
        .eq("is_test", false)
        .order("email", { ascending: true })
        .order("id", { ascending: true }),
    ),
    allRows(() => supabase.from("course_enrollments").select("course_id, user_id").order("user_id").order("course_id")),
    // Cohorts may not exist on older databases: tolerate the error.
    supabase.from("cohorts").select("id, name, status, created_at").order("created_at", { ascending: true }),
    allRows(() => supabase.from("cohort_members").select("cohort_id, user_id").order("cohort_id").order("user_id")),
  ]);

  const sight = await adminSight();
  const enrolledByCourse: Record<string, string[]> = {};
  for (const e of enrollments ?? []) {
    if (sight.noSendPeople.has(e.user_id as string)) continue;
    (enrolledByCourse[e.course_id] ??= []).push(e.user_id);
  }
  const membersByCohort: Record<string, string[]> = {};
  for (const m of cohortsRes.error ? [] : (membersRes.data ?? [])) {
    if (sight.noSendPeople.has(m.user_id as string)) continue;
    (membersByCohort[m.cohort_id as string] ??= []).push(m.user_id as string);
  }

  return {
    courses: (courses ?? []).map((c) => ({ id: c.id, title: c.title })),
    cohorts: cohortsRes.error ? [] : (cohortsRes.data ?? []).filter((c) => !isTestCohort(c) && !sight.hiddenCohorts.has(c.id as string)).map((c) => ({ id: c.id as string, name: c.name as string, status: String(c.status ?? "active") })),
    students: (students ?? []).filter((s) => !sight.noSendPeople.has(s.id as string)).map((s) => ({ id: s.id, email: s.email })),
    enrolledByCourse,
    membersByCohort,
  };
}

/** Any HTML from the page, cleaned (styles and layout kept, anything that runs code taken out). */
function safeHtml(raw: string): string {
  const v = String(raw ?? "").trim();
  if (!v) return "";
  const c = cleanDesignedHtml(v);
  return c.error ? "" : c.html;
}

/** Names for {{name}} and {{first_name}}, from the people list; an address without one uses its first part. */
async function namesFor(admin: ReturnType<typeof createAdminClient>, emails: string[]): Promise<Map<string, string>> {
  const want = new Set(emails);
  const out = new Map<string, string>();
  try {
    for (const p of await loadPeople(admin)) if (want.has(p.email) && p.name?.trim()) out.set(p.email, p.name.trim());
  } catch {
    // Names are a nicety: the email still goes, greeting by the address.
  }
  return out;
}

/** The subject, text and HTML of a designed email for one person. */
function personal(email: string, name: string | null, subject: string, d: { html: string; text: string }) {
  const vars = mergeVars({ email, name });
  return {
    subject: fillDesigned(subject, vars, "text").replace(/[\r\n]+/g, " ").trim(),
    text: fillDesigned(d.text, vars, "text").trim(),
    html: fillDesigned(d.html, vars, "html"),
  };
}

/** Cheap plain-text fallback derived from an HTML body (strip tags, collapse whitespace). */
function htmlToText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export type CampaignSendResult = {
  error: string | null;
  sent: number;
  /** Real failures only (not waiting, not already sent). */
  failed: number;
  /** Over today's allowance: saved, they go out after the daily reset. */
  waiting?: number;
  /** Already had this email (same subject) in the last 24 hours. */
  alreadySent?: number;
  results: Array<{ email: string; ok: boolean; reason?: string; outcome?: "sent" | "queued" | "failed" | "skipped" }>;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Send a composed email (template or custom HTML) to a list of recipients.
 * Loops the single proven Resend sender per recipient, logs every send to
 * email_sends, respects the daily send limit. Nothing is sent until the admin
 * has previewed + confirmed (the UI's Send-to-N step).
 */
export async function sendCampaignEmail(input: {
  subject: string;
  html: string;
  text?: string;
  recipientEmails: string[];
  templateId: string | null;
  /** A designed (HTML) email: cleaned again here, {{name}} and {{first_name}} filled per person. */
  designed?: DesignedInput;
}): Promise<CampaignSendResult> {
  const profile = await requireSuperAdmin();
  if (!profile) return { error: "Not authorized.", sent: 0, failed: 0, results: [] };

  const subject = input.subject.trim();
  const ready = input.designed ? prepareDesigned(subject, input.designed) : null;
  if (ready && "error" in ready) return { error: ready.error, sent: 0, failed: 0, results: [] };
  const design = ready && !("error" in ready) ? ready : null;
  // Whatever HTML the page sends is cleaned here too: nothing that runs code goes out.
  const html = design ? design.html : safeHtml(input.html);
  const picked = Array.from(
    new Set(
      input.recipientEmails
        .map((e) => e.trim().toLowerCase())
        .filter((e) => EMAIL_RE.test(e)),
    ),
  );

  // People who gave only a phone number have no address.
  const noEmail = picked.filter(phoneOnly);
  const emails = picked.filter((e) => !phoneOnly(e));

  if (!subject) return { error: "Add a subject line.", sent: 0, failed: 0, results: [] };
  if (!design && !html && !input.text?.trim()) return { error: "Write the email first.", sent: 0, failed: 0, results: [] };
  if (emails.length === 0 && noEmail.length) return { error: ASK_EMAIL, sent: 0, failed: 0, results: [] };
  if (emails.length === 0) return { error: "Select at least one recipient.", sent: 0, failed: 0, results: [] };

  const admin = createAdminClient();
  const text = design ? design.text : (input.text ?? htmlToText(html)).trim();
  const templateId = input.templateId ?? "custom";
  const names = design ? await namesFor(admin, emails) : new Map<string, string>();

  // The one shared sender: today's allowance (the rest waits and goes out
  // after the daily reset), bounced addresses skipped, each email claimed
  // before sending, and the same email to the same person within 24 hours
  // (a double click, two tabs) is not sent again.
  const report = await sendPersonalEmails(
    admin,
    emails.map((email) => ({ email, name: names.get(email) ?? null })),
    { subject, body: text, templateId, sentBy: profile.id },
    (t) => (design ? personal(t.email, names.get(t.email) ?? null, subject, design) : { subject, text, html }),
  );
  if (report.error) return { error: report.error, sent: report.sent.length, failed: report.failed.length, results: [] };
  const results: CampaignSendResult["results"] = (report.byEmail ?? []).map((b) =>
    b.outcome === "sent"
      ? { email: b.email, ok: true, outcome: "sent" }
      : { email: b.email, ok: false, outcome: b.outcome, reason: b.outcome === "queued" ? "Waiting for tomorrow's allowance. It goes out automatically." : b.reason },
  );
  const sent = report.sent.length;
  results.push(...noEmail.map((email) => ({ email, ok: false, outcome: "failed" as const, reason: ASK_EMAIL })));
  const failed = report.failed.length + noEmail.length;
  const waiting = report.queued.length;
  const alreadySent = report.skipped?.length ?? 0;

  revalidatePath("/admin/emails");
  return { error: null, sent, failed, waiting, alreadySent, results };
}

/** Send the current compose to the admin's own inbox for a visual check. */
export async function sendTestCampaignEmail(input: {
  subject: string;
  html: string;
  /** Plain-text emails: the text itself (html is then empty). */
  text?: string;
  /** A designed (HTML) email, filled in for `sampleEmail` (the first person picked) when given. */
  designed?: DesignedInput;
  sampleEmail?: string | null;
}): Promise<{ error: string | null; ok: boolean; detail: string }> {
  const profile = await requireSuperAdmin();
  if (!profile) return { error: "Not authorized.", ok: false, detail: "" };
  if (!profile.email) return { error: "Your account has no email on file.", ok: false, detail: "" };

  if (input.designed) {
    const d = prepareDesigned(input.subject, input.designed);
    if ("error" in d) return { error: d.error, ok: false, detail: "" };
    const sample = String(input.sampleEmail ?? "").trim().toLowerCase();
    const name = sample ? ((await namesFor(createAdminClient(), [sample])).get(sample) ?? null) : null;
    const m = personal(sample || profile.email, name, input.subject.trim(), d);
    const r = await sendResendEmail(profile.email, `[TEST] ${m.subject}`, m.text, m.html);
    return { error: null, ok: r.ok, detail: r.ok ? `Sent to ${profile.email}.` : (r.error ?? "Send failed.") };
  }

  const subject = `[TEST] ${input.subject.trim()}` || "[TEST] no subject";
  const html = safeHtml(input.html);
  const plain = input.text?.trim() ?? "";
  if (!html && !plain) return { error: "Write the email first.", ok: false, detail: "" };

  const res = await sendResendEmail(profile.email, subject, plain || htmlToText(html), html || undefined);
  return {
    error: null,
    ok: res.ok,
    detail: res.ok ? `Sent to ${profile.email}: Resend id ${res.id ?? "(none)"}` : (res.error ?? "Send failed."),
  };
}

/**
 * Retry the failed CREDENTIAL sends from the Sent history. Campaign emails
 * aren't re-sent here (their body isn't stored, re-compose to resend).
 */
export async function retryFailedCredentialSends(): Promise<{
  error: string | null;
  retried: number;
  sent: number;
  failed: number;
}> {
  const profile = await requireSuperAdmin();
  if (!profile) return { error: "Not authorized.", retried: 0, sent: 0, failed: 0 };

  const admin = createAdminClient();
  const { data } = await admin
    .from("email_sends")
    .select("recipient")
    .eq("template_id", "credential")
    .eq("status", "failed")
    .limit(500);
  const emails = Array.from(new Set((data ?? []).map((d) => d.recipient)));
  if (emails.length === 0) return { error: null, retried: 0, sent: 0, failed: 0 };

  const appUrl = liveAppUrl();
  const report = await sendCredentialEmails(emails, { admin, appUrl, sendEmail: sendResendEmail, sentBy: profile.id });

  revalidatePath("/admin/emails");
  return { error: null, retried: emails.length, sent: report.sent, failed: report.failed };
}
