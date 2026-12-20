import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { ClinicOpdEmailReminders } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appUrl } from "@/lib/app-url";
import type { ComposeInput, PersonalReport } from "@/lib/email/personal";
import { mergeVars, type PersonalTarget } from "@/lib/email/personal-plan";
import { richToEmailHtml, textToHtml } from "@/lib/email/rich-html";
import { isTestCohort } from "@/lib/test-mode/rules";
import { assertSandbox, chunk, loadBundle, myVisits, quotaFor, type Db } from "../data";
import { paperState, periodKey } from "../opd-store";
import { addDays, instant, localDate, localTime, TIME_RE } from "../time";
import {
  PAPERS_NOT_READY,
  assertCohortOpen,
  needStep,
  paperRules,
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
  const extra = t.vars?.papers?.trim() ?? "";
  const text = [fill(body).trim(), extra].filter(Boolean).join("\n\n");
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
  /** When emails were last switched on (2026_12_20_opd_papers_extra.sql). Missing before it is pasted. */
  enabled_at?: string | null;
};

/**
 * The moment emails were switched on: enabled_at, or before that column exists the last save
 * (updated_at), which is never earlier than the switch on. Null when neither is known.
 */
export function switchedOnAt(r: Pick<SettingsRow, "enabled_at" | "updated_at">): number | null {
  const at = Date.parse(r.enabled_at ?? r.updated_at ?? "");
  return Number.isFinite(at) ? at : null;
}

const defaults = (cohortId: string): ClinicOpdEmailReminders => ({ cohortId, enabled: false, everyDays: 3, sendTime: "18:00", audience: "active", subject: DEFAULT_SUBJECT, body: DEFAULT_BODY, lastRunOn: null });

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
    test: z.boolean().optional(),
  })
  .strict();

/** GET /clinic/admin/opd/email-reminders?cohort= (defaults, switched off, before the SQL). */
export async function getReminders(db: Db, cohortId: string, now: number = Date.now()): Promise<ClinicOpdEmailReminders> {
  const r = soft((await db.from("clinic_opd_email_settings").select("*").eq("cohort_id", cohortId).maybeSingle()) as Res<SettingsRow>, null as SettingsRow | null);
  if (!r) return defaults(cohortId);
  const v = toView(r);
  const next = nextSendAt(now, v.everyDays, v.sendTime, switchedOnAt(r), v.enabled);
  return { ...v, nextSendAt: next === null ? null : new Date(next).toISOString() };
}

export type ComposeFn = (t: PersonalTarget & { email: string }) => { subject: string; text: string; html: string };
export type SendFn = (targets: PersonalTarget[], input: ComposeInput, compose: ComposeFn) => Promise<PersonalReport>;

/** PUT /clinic/admin/opd/email-reminders. Super Admin, or a View Admin with "opd.settings". `test` sends one to the admin only. */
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
  let saved0 = (await db.from("clinic_opd_email_settings").upsert(row, { onConflict: "cohort_id" })) as Res<unknown>;
  if (saved0.error && "enabled_at" in row && missingColumn(saved0.error, "enabled_at")) {
    // Before 2026_12_20_opd_papers_extra.sql: updated_at (set just now) stands in for enabled_at.
    delete row.enabled_at;
    saved0 = (await db.from("clinic_opd_email_settings").upsert(row, { onConflict: "cohort_id" })) as Res<unknown>;
  }
  // The "papers" choice needs 2026_12_20_opd_papers_extra.sql (the older rule allows only active and all).
  if (saved0.error?.code === "23514" && row.audience === "papers") throw new ApiFail("unavailable", "Sending only to students with papers needing attention starts once the OPD papers database update is run.");
  needStep(saved0, null);
  const saved = await getReminders(db, body.cohortId, now);
  if (!body.test) return saved;
  const me = (await db.from("profiles").select("id, name, email").eq("id", who.id).maybeSingle()) as Res<{ id: string; name: string | null; email: string | null }>;
  if (!me.data?.email) return { ...saved, test: { sent: false, reason: "Your account has no email address." } };
  // The test shows what a student with papers needing attention gets.
  const report = await send(
    [{ email: me.data.email, name: me.data.name, vars: { link: `${appUrl()}/opd`, papers: papersLine(2) } }],
    { subject: saved.subject, body: saved.body, templateId: `opd-reminder-test:${body.cohortId}:${now}`, sentBy: who.id },
    (t) => composeReminder(t, saved.subject, saved.body),
  );
  const ok = report.sent.length + report.queued.length > 0;
  return { ...saved, test: { sent: ok, reason: ok ? null : (report.error ?? report.failed[0]?.reason ?? report.skipped?.[0]?.reason ?? "Not sent.") } };
}

/* -------------------------------------------------------------- run */

export type ReminderRunReport = { ok: boolean; cohorts: number; due: number; claimed: number; sent: number; queued: number; skipped: number; failed: number; errors: string[]; note?: string };

export type ReminderDeps = { db: Db; now: number; send: SendFn };


/**
 * Papers needing attention per student: for each counting case with a due date and each paper kind
 * the cohort needs, a paper missing after its due date (overdue) or sent back for changes.
 */
export function attentionCounts(records: readonly CaseRecordRow[], papers: readonly CasePaperRow[], kinds: readonly string[], today: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const r of records) {
    if (r.completion === "void" || !r.paper_due_on) continue;
    for (const k of kinds) {
      const state = paperState(papers.filter((p) => p.case_id === r.id && p.kind === k), r.paper_due_on, today);
      if (state === "overdue" || state === "changes_requested") out.set(r.user_id, (out.get(r.user_id) ?? 0) + 1);
    }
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
  const members = needStep((await db.from("cohort_members").select("user_id").eq("cohort_id", cohortId)) as Res<{ user_id: string }[]>, []).map((m) => m.user_id);
  // Finished, withdrawn or on hold: not doing OPD now ("all" still sends to everyone but withdrawn).
  const profiles = (await softAll<{ user_id: string; status: string }>(() => db.from("clinic_opd_students").select("user_id, status").eq("cohort_id", cohortId).order("user_id"))) ?? [];
  const audience: Audience = s.audience === "all" || s.audience === "papers" ? s.audience : "active";
  const out = new Set(profiles.filter((p) => (audience === "all" ? p.status === "withdrawn" : ["finished_by_admin", "withdrawn", "on_hold"].includes(p.status))).map((p) => p.user_id));
  let eligible = members.filter((u) => !out.has(u));
  const rules = await paperRules(db, cohortId);
  const records = (await softAll<CaseRecordRow>(() => db.from("clinic_case_records").select("*").eq("cohort_id", cohortId).neq("completion", "void").order("id"))) ?? [];
  const papers = (await softAll<CasePaperRow>(() => db.from("clinic_case_papers").select("*").eq("cohort_id", cohortId).order("id"))) ?? [];
  const owing = attentionCounts(records, papers, rules.kinds, today);
  if (audience === "papers") eligible = eligible.filter((u) => (owing.get(u) ?? 0) > 0);
  // Students whose required cases are all done (OPD and offline) are no longer doing OPD.
  if (audience === "active" && eligible.length) {
    const b = await loadBundle(db, cohortId);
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
  const targets: PersonalTarget[] = claimed.map((u) => ({ email: people.get(u)!.email, name: people.get(u)!.name, vars: { link, papers: papersLine(owing.get(u) ?? 0) } }));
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

