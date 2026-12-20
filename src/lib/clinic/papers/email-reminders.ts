import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { ClinicOpdEmailReminders } from "@/lib/app-api/contract";
import { appUrl } from "@/lib/app-url";
import type { ComposeInput, PersonalReport } from "@/lib/email/personal";
import type { PersonalTarget } from "@/lib/email/personal-plan";
import { isHiddenAccount } from "@/lib/people/hidden";
import { isTestCohort } from "@/lib/test-mode/rules";
import { assertSandbox, chunk, loadBundle, myVisits, quotaFor, type Db } from "../data";
import { paperState, periodKey } from "../opd-store";
import { localDate, localTime, TIME_RE } from "../time";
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
  type Staff,
} from "./records";

/**
 * "Check your OPD schedule" emails (owner brief 7.2, decision D14).
 *
 *   Off until an admin switches it on, per cohort. Every few days (default 3) after a set
 *   time (default 6 pm India time). Sent only to students still doing OPD who have case papers
 *   to upload (missing, late, or asked to be redone); "every student" sends to all students
 *   still doing OPD. Students cannot turn it off. Bounced addresses are skipped, and everything
 *   goes through the existing email path (Resend, the daily limit, the nightly email drain).
 *
 *   One email per student per period: a row in clinic_opd_email_sends (cohort, student, period)
 *   is claimed BEFORE sending, so a repeat or overlapping run sends nothing new, and switching it
 *   off and on again in the same period sends nothing twice.
 */

type Res<T> = { data: T | null; error: { code?: string; message?: string } | null };

export const DEFAULT_SUBJECT = "Check your OPD schedule";
export const DEFAULT_BODY =
  "Hello {first_name}, your OPD schedule is tentative and may have changed. Your next OPD day: {next_day}. {papers}Open the app to see your latest OPD days: {link}";
export const PAPERS_LINE = "Some of your case papers still need to be uploaded. Please upload them in OPD. ";
export const MERGE_FIELDS = ["name", "first_name", "next_day", "cases_left", "papers", "link"] as const;
const NO_NEXT_DAY = "not given yet, we will tell you soon";

type SettingsRow = {
  cohort_id: string;
  enabled: boolean;
  every_days: number;
  send_time: string;
  audience: "active" | "all";
  subject: string | null;
  body: string | null;
  last_run_on: string | null;
  updated_by: string | null;
};

const defaults = (cohortId: string): ClinicOpdEmailReminders => ({ cohortId, enabled: false, everyDays: 3, sendTime: "18:00", audience: "active", subject: DEFAULT_SUBJECT, body: DEFAULT_BODY, lastRunOn: null });

function toView(r: SettingsRow): ClinicOpdEmailReminders {
  return {
    cohortId: r.cohort_id,
    enabled: Boolean(r.enabled),
    everyDays: r.every_days ?? 3,
    sendTime: String(r.send_time ?? "18:00").slice(0, 5),
    audience: r.audience === "all" ? "all" : "active",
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
    sendTime: z.string().regex(TIME_RE).optional(),
    audience: z.enum(["active", "all"]).optional(),
    subject: z.string().trim().min(1).max(150).optional(),
    body: z.string().trim().min(1).max(3000).optional(),
    test: z.boolean().optional(),
  })
  .strict();

/** GET /clinic/admin/opd/email-reminders?cohort= (defaults, switched off, before the SQL). */
export async function getReminders(db: Db, cohortId: string): Promise<ClinicOpdEmailReminders> {
  const r = soft((await db.from("clinic_opd_email_settings").select("*").eq("cohort_id", cohortId).maybeSingle()) as Res<SettingsRow>, null as SettingsRow | null);
  return r ? toView(r) : defaults(cohortId);
}

export type SendFn = (targets: PersonalTarget[], input: ComposeInput) => Promise<PersonalReport>;

/** PUT /clinic/admin/opd/email-reminders. Super Admin, or a View Admin with "opd.settings". `test` sends one to the admin only. */
export async function putReminders(db: Db, who: Staff, body: z.infer<typeof remindersSchema>, now: number, send: SendFn): Promise<ClinicOpdEmailReminders & { test?: { sent: boolean; reason: string | null } }> {
  await requireStaff(db, who, "opd.settings", body.cohortId);
  await assertSandbox([body.cohortId]);
  await assertCohortOpen(db, body.cohortId);
  const cur = await getReminders(db, body.cohortId);
  const row = {
    cohort_id: body.cohortId,
    enabled: body.enabled ?? cur.enabled,
    every_days: body.everyDays ?? cur.everyDays,
    send_time: (body.sendTime ?? cur.sendTime).slice(0, 5),
    audience: body.audience ?? cur.audience,
    subject: plain(body.subject ?? cur.subject),
    body: plain(body.body ?? cur.body),
    updated_by: who.id,
    updated_at: new Date(now).toISOString(),
  };
  needStep((await db.from("clinic_opd_email_settings").upsert(row, { onConflict: "cohort_id" })) as Res<unknown>, null);
  const saved = await getReminders(db, body.cohortId);
  if (!body.test) return saved;
  const me = (await db.from("profiles").select("id, name, email").eq("id", who.id).maybeSingle()) as Res<{ id: string; name: string | null; email: string | null }>;
  if (!me.data?.email) return { ...saved, test: { sent: false, reason: "Your account has no email address." } };
  const report = await send([{ email: me.data.email, name: me.data.name, vars: { next_day: "Tue 8 Dec, morning", cases_left: "3", papers: PAPERS_LINE, link: `${appUrl()}/opd` } }], {
    subject: saved.subject,
    body: saved.body,
    templateId: `opd-reminder-test:${body.cohortId}`,
    sentBy: who.id,
  });
  const ok = report.sent.length + report.queued.length > 0;
  return { ...saved, test: { sent: ok, reason: ok ? null : (report.error ?? report.failed[0]?.reason ?? report.skipped?.[0]?.reason ?? "Not sent.") } };
}

/* -------------------------------------------------------------- run */

export type ReminderRunReport = { ok: boolean; cohorts: number; due: number; claimed: number; sent: number; queued: number; skipped: number; failed: number; errors: string[]; note?: string };

export type ReminderDeps = { db: Db; now: number; send: SendFn };

const fmtDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/** Who still has a paper to upload: a counting case with a due date whose required paper is pending, overdue, or asked to be redone. */
export function needsPapers(records: readonly CaseRecordRow[], papers: readonly CasePaperRow[], kinds: readonly string[], today: string): Set<string> {
  const out = new Set<string>();
  for (const r of records) {
    if (r.completion === "void" || !r.paper_due_on) continue;
    for (const k of kinds) {
      const state = paperState(papers.filter((p) => p.case_id === r.id && p.kind === k), r.paper_due_on, today);
      if (state === "pending" || state === "overdue" || state === "changes_requested") out.add(r.user_id);
    }
  }
  return out;
}

/** The cron task "opd-emails" (hourly is enough): sends what is due, once per student per period. */
export async function runOpdEmails({ db, now, send }: ReminderDeps): Promise<ReminderRunReport> {
  const report: ReminderRunReport = { ok: true, cohorts: 0, due: 0, claimed: 0, sent: 0, queued: 0, skipped: 0, failed: 0, errors: [] };
  const rows = soft((await db.from("clinic_opd_email_settings").select("*").eq("enabled", true)) as Res<SettingsRow[]>, []);
  if (rows === null) return { ...report, note: "reminder emails are not switched on yet" };
  const today = localDate(now);
  const time = localTime(now);
  for (const s of rows) {
    report.cohorts++;
    try {
      if (time < String(s.send_time ?? "18:00").slice(0, 5)) continue;
      const cohort = ((await db.from("cohorts").select("*").eq("id", s.cohort_id).maybeSingle()) as Res<{ id: string; name?: string | null; is_test?: boolean | null; completed_at?: string | null; reopened_at?: string | null }>).data;
      if (!cohort || isTestCohort(cohort)) continue;
      if (cohort.completed_at && !(cohort.reopened_at && cohort.reopened_at > cohort.completed_at)) continue;
      await runCohort(db, s, today, now, send, report);
    } catch (e) {
      report.ok = false;
      report.errors.push(`${s.cohort_id}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return report;
}

async function runCohort(db: Db, s: SettingsRow, today: string, now: number, send: SendFn, report: ReminderRunReport): Promise<void> {
  const cohortId = s.cohort_id;
  const period = periodKey(today, s.every_days ?? 3);
  const members = needStep((await db.from("cohort_members").select("user_id").eq("cohort_id", cohortId)) as Res<{ user_id: string }[]>, []).map((m) => m.user_id);
  // Students the admin marked finished or withdrawn are no longer doing OPD.
  const profiles = (await softAll<{ user_id: string; status: string }>(() => db.from("clinic_opd_students").select("user_id, status").eq("cohort_id", cohortId).order("user_id"))) ?? [];
  const done = new Set(profiles.filter((p) => p.status === "finished_by_admin" || p.status === "withdrawn").map((p) => p.user_id));
  let eligible = members.filter((u) => !done.has(u));
  const rules = await paperRules(db, cohortId);
  const records = (await softAll<CaseRecordRow>(() => db.from("clinic_case_records").select("*").eq("cohort_id", cohortId).neq("completion", "void").order("id"))) ?? [];
  const papers = (await softAll<CasePaperRow>(() => db.from("clinic_case_papers").select("*").eq("cohort_id", cohortId).order("id"))) ?? [];
  const owing = needsPapers(records, papers, rules.kinds, today);
  if (s.audience !== "all") eligible = eligible.filter((u) => owing.has(u));

  // People: real, not blocked, with an email address.
  const people = new Map<string, { email: string; name: string | null }>();
  for (const part of chunk(eligible)) {
    const rows = needStep((await db.from("profiles").select("id, name, email, status, is_test").in("id", part)) as Res<{ id: string; name: string | null; email: string | null; status?: string | null; is_test?: boolean | null }[]>, []);
    for (const p of rows) if (p.email && p.status !== "blocked" && !isHiddenAccount(p)) people.set(p.id, { email: p.email, name: p.name });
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

  const subject = plain(s.subject?.trim() || DEFAULT_SUBJECT);
  const body = plain(s.body?.trim() || DEFAULT_BODY);
  const next = await nextDays(db, cohortId, claimed, today);
  const left = /\{\s*cases_left\s*\}/i.test(subject + body) ? await casesLeft(db, cohortId, claimed, today) : new Map<string, number>();
  const link = `${appUrl()}/opd`;
  const targets: PersonalTarget[] = claimed.map((u) => ({
    email: people.get(u)!.email,
    name: people.get(u)!.name,
    vars: { next_day: next.get(u) ?? NO_NEXT_DAY, cases_left: String(left.get(u) ?? ""), papers: owing.has(u) ? PAPERS_LINE : "", link },
  }));
  const res = await send(targets, { subject, body, templateId: `opd-reminder:${cohortId}:${period}`, sentBy: s.updated_by ?? "00000000-0000-0000-0000-000000000000" });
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

async function nextDays(db: Db, cohortId: string, users: readonly string[], today: string): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  for (const part of chunk([...users])) {
    const rows = ((await db.from("clinic_opd_assignments").select("user_id, date, batch").eq("cohort_id", cohortId).eq("state", "published").in("user_id", part).gte("date", today).order("date")) as Res<{ user_id: string; date: string; batch: string }[]>).data ?? [];
    for (const r of rows) if (!out.has(r.user_id)) out.set(r.user_id, `${fmtDay(r.date)}, ${r.batch}`);
  }
  return out;
}

async function casesLeft(db: Db, cohortId: string, users: readonly string[], today: string): Promise<Map<string, number>> {
  const b = await loadBundle(db, cohortId);
  return new Map(users.map((u) => [u, quotaFor(b, u, myVisits(b, u, today)).pending]));
}

/** For the cron: the real sender over the service client. */
export function realSend(db: Db): SendFn {
  return async (targets, input) => {
    const { sendPersonalEmails } = await import("@/lib/email/personal");
    return sendPersonalEmails(db as unknown as SupabaseClient, targets, input);
  };
}

