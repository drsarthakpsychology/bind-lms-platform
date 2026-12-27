import { hoursWords } from "@/lib/times";
import "server-only";
import { startsLater } from "@/lib/cohorts/joining";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { ClinicOpdEmailReminders } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appUrl } from "@/lib/app-url";
import type { ComposeInput, PersonalReport } from "@/lib/email/personal";
import { mergeVars, type PersonalTarget } from "@/lib/email/personal-plan";
import { richToEmailHtml, textToHtml } from "@/lib/email/rich-html";
import { isTestCohort } from "@/lib/test-mode/rules";
import { assertSandbox, chunk, loadBundle, myVisits, quotaFor, type Bundle, type Db } from "../data";
import { owesCases, toSendOf } from "../case-count";
import { periodKey } from "../opd-store";
import { addDays, instant, localDate, localTime, TIME_RE } from "../time";
import { timesOf } from "../teams";
import { fmtSeat } from "../engine/explain";
import { changeEmail } from "../engine/change-emails";
import {
  PAPERS_NOT_READY,
  assertCohortOpen,
  needStep,
  requireStaff,
  soft,
  softAll,
  stepMissing,
  type CasePaperRow,
  type CaseRecordRow,
  reachableStudent,
  type AccountLite,
  type Staff,
} from "./records";

/**
 * "Check your OPD schedule" emails (owner brief 7.2, decision D14).
 *
 *   Off until an admin switches it on, per cohort. Every few days (default 3) after a set
 *   time (default 6 pm India time), every student still doing OPD (required cases not all done,
 *   not marked finished, withdrawn or on hold) is reminded to check their OPD schedule: it is planned ahead and can change.
 *   A student with case papers needing attention (missing after the due date, or sent back for
 *   changes) gets one more plain line with how many. Other audiences: "papers" (only students
 *   with papers needing attention, even when their cases are done) and "all" (every student
 *   in the cohort but withdrawn).
 *   Students cannot turn it off. Bounced addresses are skipped, and everything goes through the
 *   existing email path (Resend, the daily limit, the nightly email drain).
 *
 *   One email per student per period: a row in clinic_opd_email_sends (cohort, student, period)
 *   is claimed BEFORE sending, so a repeat or overlapping run sends nothing new, and switching it
 *   off and on again in the same period sends nothing twice.
 */

type Res<T> = { data: T | null; error: { code?: string; message?: string } | null };

export const DEFAULT_SUBJECT = "Check your OPD schedule";
export const DEFAULT_BODY = "Hello {first_name}, your OPD schedule is planned ahead and can change. Please check your latest OPD days: {link}";

/** The extra line for a student with papers needing attention. Plain words, no dashes. */
export function papersLine(count: number): string {
  if (count <= 0) return "";
  return count === 1
    ? "One of your case papers needs your attention (missing, late or sent back for changes). Please upload it in OPD."
    : `${count} of your case papers need your attention (missing, late or sent back for changes). Please upload them in OPD.`;
}
/** The only fields an admin can put in the subject and body. Anything else is refused on save. */
export const MERGE_FIELDS = ["first_name", "link"] as const;
const FIELD_RE = /\{\s*([a-zA-Z_]+)\s*\}/g;

/** Fields in the text that are not allowed. */
export function unknownFields(text: string): string[] {
  return [...new Set([...text.matchAll(FIELD_RE)].map((m) => m[1]!.toLowerCase()).filter((k) => !(MERGE_FIELDS as readonly string[]).includes(k)))];
}

/**
 * One student's email: the admin's subject and body with {first_name} and {link} filled (anything
 * else dropped), dashes taken out, then the papers line when there is one. The HTML is made from
 * the plain text with every character escaped (links made clickable); the plain text is sent too.
 */
export function composeReminder(t: PersonalTarget, subject: string, body: string): { subject: string; text: string; html: string } {
  const vars: Record<string, string> = { first_name: mergeVars(t).first_name || "there", link: t.vars?.link ?? `${appUrl()}/opd` };
  const fill = (tpl: string) => plain(tpl.replace(FIELD_RE, (_w, k: string) => vars[k.toLowerCase()] ?? ""));
  const days = t.vars?.days?.trim() ?? "";
  const extra = t.vars?.papers?.trim() ?? "";
  const text = [fill(body).trim(), plain(days), extra].filter(Boolean).join("\n\n");
  return {
    subject: fill(subject).replace(/[\r\n]+/g, " ").trim().slice(0, 150),
    text,
    html: richToEmailHtml(textToHtml(text), { preheader: text.slice(0, 120) }),
  };
}
type Audience = "active" | "papers" | "all";

type SettingsRow = {
  cohort_id: string;
  enabled: boolean;
  every_days: number;
  send_time: string;
  audience: Audience;
  subject: string | null;
  body: string | null;
  last_run_on: string | null;
  updated_by: string | null;
  updated_at?: string | null;
  /** When emails were last switched on (2026_12_20_opd_followups.sql). Missing before it is pasted. */
  enabled_at?: string | null;
  /** The changed days email (2026_12_20_opd_pairs_mail.sql). Missing before it is pasted. */
  change_emails?: boolean | null;
  change_emails_at?: string | null;
};

/** Said when the changed days email is switched on before its database update. */
export const CHANGE_NOT_READY = "The changed days email starts once the OPD pairs and emails database update is run.";

/** How many upcoming days the schedule email lists. */
export const DAYS_LISTED = 6;

/** The schedule email's line with the student's next OPD days (with the time of day), or a plain line when none are planned. */
export function daysLine(days: readonly { date: string; batch: "morning" | "evening" }[], times: ReturnType<typeof timesOf>): string {
  if (!days.length) return "No OPD days are planned for you right now.";
  const shown = days.slice(0, DAYS_LISTED).map((d) => `${fmtSeat(d)}, ${hoursWords(times[d.batch].start, times[d.batch].end)}`);
  const more = days.length > DAYS_LISTED ? ` And ${days.length - DAYS_LISTED} more in OPD.` : "";
  return `Your next OPD days: ${shown.join("; ")}.${more}`;
}

/** Each student's planned OPD days from today on (published), in date order. */
async function upcomingDays(db: Db, cohortId: string, today: string): Promise<Map<string, { date: string; batch: "morning" | "evening" }[]>> {
  const rows = (await softAll<{ user_id: string; date: string; batch: "morning" | "evening" }>(() => db.from("clinic_opd_assignments").select("user_id, date, batch").eq("cohort_id", cohortId).eq("state", "published").gte("date", today).order("date"))) ?? [];
  const out = new Map<string, { date: string; batch: "morning" | "evening" }[]>();
  for (const r of rows.sort((a, b) => a.date.localeCompare(b.date) || (a.batch === b.batch ? 0 : a.batch === "morning" ? -1 : 1))) {
    (out.get(r.user_id) ?? out.set(r.user_id, []).get(r.user_id)!).push({ date: r.date, batch: r.batch });
  }
  return out;
}

/**
 * The moment emails were switched on: enabled_at, or before that column exists the last save
 * (updated_at), which is never earlier than the switch on. Null when neither is known.
 */
export function switchedOnAt(r: Pick<SettingsRow, "enabled_at" | "updated_at">): number | null {
  const at = Date.parse(r.enabled_at ?? r.updated_at ?? "");
  return Number.isFinite(at) ? at : null;
}

// Owner, 20 Dec: the schedule email every 7 days unless the admin picks another number.
const defaults = (cohortId: string): ClinicOpdEmailReminders => ({ cohortId, enabled: false, everyDays: 7, sendTime: "18:00", audience: "active", subject: DEFAULT_SUBJECT, body: DEFAULT_BODY, lastRunOn: null, changeEmails: false });

function toView(r: SettingsRow): ClinicOpdEmailReminders {
  return {
    cohortId: r.cohort_id,
    enabled: Boolean(r.enabled),
    everyDays: r.every_days ?? 3,
    sendTime: String(r.send_time ?? "18:00").slice(0, 5),
    audience: r.audience === "all" || r.audience === "papers" ? r.audience : "active",
    subject: r.subject?.trim() || DEFAULT_SUBJECT,
    body: r.body?.trim() || DEFAULT_BODY,
    lastRunOn: r.last_run_on ?? null,
    changeEmails: Boolean(r.change_emails),
    changeEmailsReady: "change_emails" in r,
  };
}

/** Student text never has en or em dashes. */
export const plain = (s: string) => s.replace(/\s*[\u2013\u2014]\s*/g, ", ");

export const remindersSchema = z
  .object({
    cohortId: z.string().uuid(),
    enabled: z.boolean().optional(),
    everyDays: z.number().int().min(1).max(14).optional(),
    // 6 am to 10 pm India time: never at night.
    sendTime: z
      .string()
      .regex(TIME_RE)
      .refine((t) => t.slice(0, 5) >= "06:00" && t.slice(0, 5) <= "22:00", "Choose a time from 6 am to 10 pm.")
      .optional(),
    audience: z.enum(["active", "papers", "all"]).optional(),
    subject: z.string().trim().min(1).max(150).optional(),
    body: z.string().trim().min(1).max(3000).optional(),
    changeEmails: z.boolean().optional(),
    test: z.boolean().optional(),
    testKind: z.enum(["schedule", "change"]).optional(),
    testAs: z.string().uuid().nullable().optional(),
    testTo: z.enum(["me", "student"]).optional(),
  })
  .strict();

/** GET /clinic/admin/opd/email-reminders?cohort= (defaults, switched off, before the SQL). */
export async function getReminders(db: Db, cohortId: string, now: number = Date.now()): Promise<ClinicOpdEmailReminders> {
  const r = soft((await db.from("clinic_opd_email_settings").select("*").eq("cohort_id", cohortId).maybeSingle()) as Res<SettingsRow>, null as SettingsRow | null);
  if (!r) {
    // No row yet: whether the changed days email can be switched on depends on its column being there.
    const probe = (await db.from("clinic_opd_email_settings").select("change_emails").limit(1)) as Res<unknown>;
    return { ...defaults(cohortId), changeEmailsReady: !probe.error };
  }
  const v = toView(r);
  const next = nextSendAt(now, v.everyDays, v.sendTime, switchedOnAt(r), v.enabled);
  return { ...v, nextSendAt: next === null ? null : new Date(next).toISOString() };
}

export type ComposeFn = (t: PersonalTarget & { email: string }) => { subject: string; text: string; html: string };
export type SendFn = (targets: PersonalTarget[], input: ComposeInput, compose: ComposeFn) => Promise<PersonalReport>;

export const TEST_TO_REFUSED = "Test emails go only to you or to a test account. Pick a test student, or send it to yourself.";

/**
 * PUT /clinic/admin/opd/email-reminders. Super Admin, or a View Admin with "opd.settings".
 * `test` saves first, then sends one test: the schedule email (default) or the changed days email
 * (`testKind`), filled with a chosen student's real days (`testAs`), to me or (`testTo` "student")
 * to that student when it is a test account.
 */
export async function putReminders(db: Db, who: Staff, body: z.infer<typeof remindersSchema>, now: number, send: SendFn): Promise<ClinicOpdEmailReminders & { test?: { sent: boolean; reason: string | null } }> {
  await requireStaff(db, who, "opd.settings", body.cohortId);
  await assertSandbox([body.cohortId]);
  await assertCohortOpen(db, body.cohortId);
  const bad = unknownFields(`${body.subject ?? ""} ${body.body ?? ""}`);
  if (bad.length) throw new ApiFail("bad_request", `Only {first_name} and {link} can be used in the email. Remove {${bad[0]}}.`);
  const cur = await getReminders(db, body.cohortId);
  const enabled = body.enabled ?? cur.enabled;
  const row: Record<string, unknown> = {
    cohort_id: body.cohortId,
    enabled,
    every_days: body.everyDays ?? cur.everyDays,
    send_time: (body.sendTime ?? cur.sendTime).slice(0, 5),
    audience: body.audience ?? cur.audience,
    subject: plain(body.subject ?? cur.subject),
    body: plain(body.body ?? cur.body),
    updated_by: who.id,
    updated_at: new Date(now).toISOString(),
  };
  // Switched on now: remember when, so the period before this moment is never sent as a catch up.
  if (enabled && !cur.enabled) row.enabled_at = row.updated_at;
  // The changed days email: only changes made after it was switched on are emailed.
  if (body.changeEmails !== undefined) {
    row.change_emails = body.changeEmails;
    if (body.changeEmails && !cur.changeEmails) row.change_emails_at = row.updated_at;
  }
  let saved0 = (await db.from("clinic_opd_email_settings").upsert(row, { onConflict: "cohort_id" })) as Res<unknown>;
  if (saved0.error && ("change_emails" in row || "change_emails_at" in row) && (missingColumn(saved0.error, "change_emails") || missingColumn(saved0.error, "change_emails_at"))) {
    // Before 2026_12_20_opd_pairs_mail.sql: switching it on needs the update; switching it off is already true.
    if (body.changeEmails) throw new ApiFail("unavailable", CHANGE_NOT_READY);
    delete row.change_emails;
    delete row.change_emails_at;
    saved0 = (await db.from("clinic_opd_email_settings").upsert(row, { onConflict: "cohort_id" })) as Res<unknown>;
  }
  if (saved0.error && "enabled_at" in row && missingColumn(saved0.error, "enabled_at")) {
    // Before 2026_12_20_opd_followups.sql: updated_at (set just now) stands in for enabled_at.
    delete row.enabled_at;
    saved0 = (await db.from("clinic_opd_email_settings").upsert(row, { onConflict: "cohort_id" })) as Res<unknown>;
  }
  // The "papers" choice needs 2026_12_20_opd_papers_extra.sql (the older rule allows only active and all).
  if (saved0.error?.code === "23514" && row.audience === "papers") throw new ApiFail("unavailable", "Sending only to students with papers needing attention starts once the OPD papers database update is run.");
  needStep(saved0, null);
  const saved = await getReminders(db, body.cohortId, now);
  if (!body.test) return saved;
  return { ...saved, test: await sendTest(db, who, body, saved, now, send) };
}

/** One test email (see putReminders). */
async function sendTest(db: Db, who: Staff, body: z.infer<typeof remindersSchema>, saved: ClinicOpdEmailReminders, now: number, send: SendFn): Promise<{ sent: boolean; reason: string | null }> {
  type P = { id: string; name: string | null; email: string | null; is_test?: boolean | null };
  const profile = async (id: string) => ((await db.from("profiles").select("id, name, email, is_test").eq("id", id).maybeSingle()) as Res<P>).data;
  const me = await profile(who.id);
  let as: P | null = null;
  if (body.testAs) {
    const member = ((await db.from("cohort_members").select("user_id").eq("cohort_id", body.cohortId).eq("user_id", body.testAs).maybeSingle()) as Res<{ user_id: string }>).data;
    as = member ? await profile(body.testAs) : null;
    if (!as) throw new ApiFail("not_found", "This student is not in this cohort. Reload and try again.");
  }
  const toStudent = body.testTo === "student";
  if (toStudent && (!as || as.is_test !== true || !as.email || /\.invalid$/i.test(as.email))) throw new ApiFail("bad_request", TEST_TO_REFUSED);
  const to = toStudent ? as! : me;
  if (!to?.email) return { sent: false, reason: "Your account has no email address." };
  const today = localDate(now);
  const settings = ((await db.from("clinic_opd_settings").select("*").eq("cohort_id", body.cohortId).maybeSingle()) as Res<Record<string, unknown>>).data;
  const times = timesOf(settings);
  const theirDays = as ? ((await upcomingDays(db, body.cohortId, today)).get(as.id) ?? []) : [];
  // The email reads as that student would get it (their name and days); without one, as me.
  const target: PersonalTarget = { email: to.email, name: as?.name ?? me?.name ?? null };
  const templateId = `opd-${body.testKind === "change" ? "change" : "reminder"}-test:${body.cohortId}:${now}`;
  let report: PersonalReport;
  if (body.testKind === "change") {
    // A sample change: their next day (or tomorrow morning) as newly given.
    const sample = theirDays.find((d) => d.date > today) ?? { date: addDays(today, 1), batch: "morning" as const };
    const mail = (t: PersonalTarget) => changeEmail(t, { added: [sample], removed: [] }, times);
    const m = mail(target);
    report = await send([target], { subject: m.subject, body: m.text, templateId, sentBy: who.id }, (t) => mail(t));
  } else {
    // The test shows what a student with papers needing attention gets.
    const vars = { link: `${appUrl()}/opd`, papers: papersLine(2), ...(as ? { days: daysLine(theirDays, times) } : {}) };
    report = await send([{ ...target, vars }], { subject: saved.subject, body: saved.body, templateId, sentBy: who.id }, (t) => composeReminder(t, saved.subject, saved.body));
  }
  const ok = report.sent.length + report.queued.length > 0;
  return { sent: ok, reason: ok ? null : (report.error ?? report.failed[0]?.reason ?? report.skipped?.[0]?.reason ?? "Not sent.") };
}

/* -------------------------------------------------------------- run */

export type ReminderRunReport = { ok: boolean; cohorts: number; due: number; claimed: number; sent: number; queued: number; skipped: number; failed: number; errors: string[]; note?: string };

export type ReminderDeps = { db: Db; now: number; send: SendFn };


/** A case PDF still not sent after this many days gets an email. */
const EMAIL_AFTER_DAYS = 2;

/**
 * PDFs each student still has to send, counted as the student sees it (../case-count.ts): one for
 * each OPD day still owed, one for each offline case that is late or sent back. `late`: worth an
 * email, because something waits since two days or more (the app's evening notice comes first).
 */
export function attentionCounts(b: Bundle, records: readonly CaseRecordRow[], papers: readonly CasePaperRow[], userIds: readonly string[], today: string): Map<string, { count: number; late: boolean }> {
  const out = new Map<string, { count: number; late: boolean }>();
  const old = addDays(today, -EMAIL_AFTER_DAYS);
  for (const u of userIds) {
    const visits = myVisits(b, u, today);
    const s = toSendOf({ visits, records: records.filter((r) => r.user_id === u), papers: papers.filter((p) => p.user_id === u), today });
    const n = s.days + s.overdue + s.changes;
    if (n) out.set(u, { count: n, late: s.overdue + s.changes > 0 || visits.some((v) => owesCases(v) && v.date <= old) });
  }
  return out;
}

/** All required cases done (a student with no requirement set is never "complete"). */
export function casesComplete(q: { total: number; done: number }): boolean {
  return q.total > 0 && q.done >= q.total;
}

function missingColumn(e: { code?: string; message?: string }, col: string): boolean {
  return (e.code === "PGRST204" || e.code === "42703") && (e.message ?? "").includes(col);
}

/** When a period's emails become due: its first day at the send time (India). */
export function periodDueAt(period: number, everyDays: number, sendTime: string): number {
  const every = Math.max(1, Math.min(14, Math.floor(everyDays) || 1));
  return instant(addDays("2026-01-01", period * every), String(sendTime || "18:00").slice(0, 5));
}

/**
 * The period to send now: the latest one whose due time has passed. So a late or missed run
 * (GitHub starts are often late) still sends that period's emails at the next run, never skipping
 * one; the per-student claim keeps it to one email per period. Nothing goes out from 11 pm to 6 am.
 *
 * The previous period is only caught up when it fell due AFTER emails were switched on
 * (`enabledAt`): switching emails on in the morning before the send time must not send the
 * previous period straight away; the first email goes at today's send time.
 */
export function periodToRun(now: number, everyDays: number, sendTime: string, enabledAt: number | null = null): number | null {
  const t = localTime(now);
  if (t < "06:00" || t >= "23:00") return null;
  const p = periodKey(localDate(now), everyDays);
  // The same rule for every period: only one that fell due after emails were switched on.
  const after = (q: number) => enabledAt === null || periodDueAt(q, everyDays, sendTime) > enabledAt;
  if (now >= periodDueAt(p, everyDays, sendTime)) return after(p) ? p : null;
  if (p <= 0) return null;
  return after(p - 1) ? p - 1 : null;
}

/**
 * When the next reminder email goes out: the first period due after both now and the moment emails
 * were switched on (the rule periodToRun follows). Null when switched off.
 */
export function nextSendAt(now: number, everyDays: number, sendTime: string, enabledAt: number | null, enabled = true): number | null {
  if (!enabled) return null;
  const from = Math.max(now, enabledAt ?? now);
  const p = periodKey(localDate(from), everyDays);
  for (let q = Math.max(0, p - 1); q <= p + 3; q++) {
    const due = periodDueAt(q, everyDays, sendTime);
    if (due > from) return due;
  }
  return null;
}

/** The cron task "opd-emails" (hourly is enough): sends what is due, once per student per period. */
export async function runOpdEmails({ db, now, send }: ReminderDeps): Promise<ReminderRunReport> {
  const report: ReminderRunReport = { ok: true, cohorts: 0, due: 0, claimed: 0, sent: 0, queued: 0, skipped: 0, failed: 0, errors: [] };
  const rows = soft((await db.from("clinic_opd_email_settings").select("*").eq("enabled", true)) as Res<SettingsRow[]>, []);
  if (rows === null) return { ...report, note: "reminder emails are not switched on yet" };
  const today = localDate(now);
  for (const s of rows) {
    report.cohorts++;
    try {
      const period = periodToRun(now, s.every_days ?? 3, s.send_time ?? "18:00", switchedOnAt(s));
      if (period === null) continue;
      const cohort = ((await db.from("cohorts").select("*").eq("id", s.cohort_id).maybeSingle()) as Res<{ id: string; name?: string | null; is_test?: boolean | null; completed_at?: string | null; reopened_at?: string | null }>).data;
      if (!cohort || isTestCohort(cohort)) continue;
      if (cohort.completed_at && !(cohort.reopened_at && cohort.reopened_at > cohort.completed_at)) continue;
      await runCohort(db, s, period, today, now, send, report);
    } catch (e) {
      report.ok = false;
      report.errors.push(`${s.cohort_id}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return report;
}

async function runCohort(db: Db, s: SettingsRow, period: number, today: string, now: number, send: SendFn, report: ReminderRunReport): Promise<void> {
  const cohortId = s.cohort_id;
  // Someone who joins later gets no email before their first day.
  const members = needStep((await db.from("cohort_members").select("user_id, added_at").eq("cohort_id", cohortId)) as Res<{ user_id: string; added_at?: string | null }[]>, [])
    .filter((m) => !startsLater(m.added_at, now))
    .map((m) => m.user_id);
  // Finished, withdrawn or on hold: not doing OPD now ("all" still sends to everyone but withdrawn).
  const profiles = (await softAll<{ user_id: string; status: string }>(() => db.from("clinic_opd_students").select("user_id, status").eq("cohort_id", cohortId).order("user_id"))) ?? [];
  const audience: Audience = s.audience === "all" || s.audience === "papers" ? s.audience : "active";
  const out = new Set(profiles.filter((p) => (audience === "all" ? p.status === "withdrawn" : ["finished_by_admin", "withdrawn", "on_hold"].includes(p.status))).map((p) => p.user_id));
  let eligible = members.filter((u) => !out.has(u));
  const records = (await softAll<CaseRecordRow>(() => db.from("clinic_case_records").select("*").eq("cohort_id", cohortId).neq("completion", "void").order("id"))) ?? [];
  const papers = (await softAll<CasePaperRow>(() => db.from("clinic_case_papers").select("*").eq("cohort_id", cohortId).order("id"))) ?? [];
  const b = await loadBundle(db, cohortId, undefined, { now });
  const owing = attentionCounts(b, records, papers, eligible, today);
  if (audience === "papers") eligible = eligible.filter((u) => owing.get(u)?.late);
  // Students whose required cases are all done (OPD and offline) are no longer doing OPD.
  if (audience === "active" && eligible.length) {
    eligible = eligible.filter((u) => !casesComplete(quotaFor(b, u, myVisits(b, u, today))));
  }

  // People: students only, not blocked, paused or ended, not test accounts, with an email address.
  const people = new Map<string, { email: string; name: string | null }>();
  for (const part of chunk(eligible)) {
    const rows = needStep((await db.from("profiles").select("id, name, email, role, status, expires_at, is_test").in("id", part)) as Res<({ id: string; name: string | null; email: string | null } & AccountLite)[]>, []);
    for (const p of rows) if (p.email && reachableStudent(p, now)) people.set(p.id, { email: p.email, name: p.name });
  }
  eligible = eligible.filter((u) => people.has(u));
  report.due += eligible.length;
  if (!eligible.length) return void (await stamp(db, cohortId, today));

  // Claim first: only students claimed by THIS run get an email.
  const claimed: string[] = [];
  for (const part of chunk(eligible)) {
    const r = (await db
      .from("clinic_opd_email_sends")
      .upsert(part.map((u) => ({ cohort_id: cohortId, user_id: u, period_key: period, status: "claimed", claimed_at: new Date(now).toISOString() })), { onConflict: "cohort_id,user_id,period_key", ignoreDuplicates: true })
      .select("user_id")) as Res<{ user_id: string }[]>;
    if (r.error) {
      if (stepMissing(r.error)) throw new Error(PAPERS_NOT_READY);
      throw new Error(r.error.message ?? "could not claim");
    }
    claimed.push(...(r.data ?? []).map((x) => x.user_id).filter((u) => part.includes(u)));
  }
  report.claimed += claimed.length;
  if (!claimed.length) return void (await stamp(db, cohortId, today));

  const subject = s.subject?.trim() || DEFAULT_SUBJECT;
  const body = s.body?.trim() || DEFAULT_BODY;
  const link = `${appUrl()}/opd`;
  // Each student's next OPD days, with the time of day (a student who has finished OPD gets no days line).
  const upcoming = await upcomingDays(db, cohortId, today);
  const settings = ((await db.from("clinic_opd_settings").select("*").eq("cohort_id", cohortId).maybeSingle()) as Res<Record<string, unknown>>).data;
  const times = timesOf(settings);
  const finished = new Set(profiles.filter((p) => p.status === "finished_by_admin").map((p) => p.user_id));
  const targets: PersonalTarget[] = claimed.map((u) => ({
    email: people.get(u)!.email,
    name: people.get(u)!.name,
    vars: { link, papers: papersLine(owing.get(u)?.count ?? 0), days: upcoming.get(u)?.length ? daysLine(upcoming.get(u)!, times) : audience === "active" && !finished.has(u) ? daysLine([], times) : "" },
  }));
  const compose: ComposeFn = (t) => composeReminder(t, subject, body);
  const res = await send(targets, { subject, body, templateId: `opd-reminder:${cohortId}:${period}`, sentBy: s.updated_by ?? "00000000-0000-0000-0000-000000000000" }, compose);
  const byEmail = new Map((res.byEmail ?? []).map((b) => [b.email.toLowerCase(), b]));
  const at = new Date(now).toISOString();
  for (const u of claimed) {
    const b = byEmail.get(people.get(u)!.email.trim().toLowerCase());
    const status = !b ? (res.error ? "failed" : "skipped") : b.outcome === "sent" || b.outcome === "queued" ? "sent" : b.outcome === "skipped" ? "skipped" : "failed";
    if (b?.outcome === "sent") report.sent++;
    else if (b?.outcome === "queued") report.queued++;
    else if (status === "skipped") report.skipped++;
    else report.failed++;
    await db
      .from("clinic_opd_email_sends")
      .update({ status, sent_at: status === "sent" ? at : null, error: (b?.outcome === "queued" ? "Waiting in the email queue." : (b?.reason ?? res.error ?? null))?.slice(0, 500) ?? null })
      .eq("cohort_id", cohortId)
      .eq("user_id", u)
      .eq("period_key", period);
  }
  if (res.error) report.errors.push(`${cohortId}: ${res.error}`);
  await stamp(db, cohortId, today);
}

async function stamp(db: Db, cohortId: string, today: string): Promise<void> {
  await db.from("clinic_opd_email_settings").update({ last_run_on: today }).eq("cohort_id", cohortId);
}

/** For the cron: the real sender over the service client. */
export function realSend(db: Db): SendFn {
  return async (targets, input, compose) => {
    const { sendPersonalEmails } = await import("@/lib/email/personal");
    return sendPersonalEmails(db as unknown as SupabaseClient, targets, input, compose);
  };
}

