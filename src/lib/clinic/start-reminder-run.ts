import "server-only";
import { batchIdFor, sendNotifications, type NotifyInput, type NotifyReport } from "@/lib/notify/send";
import { isTestCohort } from "@/lib/test-mode/rules";
import { isEnded } from "@/lib/cohorts/ended";
import { chunk, fetchAll, type Db } from "./data";
import { hhmm, localDate } from "./time";
import { dueReminder, reminderKey, reminderNotice } from "./start-reminder";
import { trackingOf } from "./tracking";
import type { SessionRow } from "./types";

/**
 * The start reminder run (GET /api/internal/cron?task=start-reminders, every
 * 5 minutes from .github/workflows/reminders.yml).
 *
 * For each of today's sessions that has begun, has not ended and is not being
 * tracked, the Super Admins get ONE notice (bell and phone) at the planned
 * start and ONE more 15 minutes later, never a third. Each notice has a
 * once-only key, so a repeat or overlapping run sends nothing new, and a
 * session that is started in between gets nothing more.
 *
 * Attendance never opens by itself here: this only tells people. Before the
 * attendance database step (no tracking columns on the session rows) it does
 * nothing. Sessions of test cohorts are left out. Nothing here throws a
 * session away: a failed notice comes back in `errors`.
 */
export type StartReminderReport = { ok: boolean; sessions: number; due: number; sent: number; errors: string[]; note?: string };

export type StartReminderDeps = {
  db: Db;
  now: number;
  notify: (input: NotifyInput) => Promise<NotifyReport>;
};

type Admin = { id: string; status?: string | null; is_test?: boolean | null };

export async function runStartReminders({ db, now, notify }: StartReminderDeps): Promise<StartReminderReport> {
  const today = localDate(now);
  const rows = await fetchAll<SessionRow>(() => db.from("clinic_sessions").select("*").eq("date", today).order("id"));
  const open = rows.filter((r) => r.status === "scheduled");
  // No tracking columns on the rows: the database step has not run, so there is no "not started" yet.
  if (!open.length || !trackingOf(open[0]).ready) return { ok: true, sessions: open.length, due: 0, sent: 0, errors: [], note: open.length ? "attendance tracking is not switched on yet" : undefined };

  const due = open
    .map((r) => ({ r, n: dueReminder({ kind: r.kind, date: r.date, start: hhmm(r.start_time), end: hhmm(r.end_time), status: r.status }, trackingOf(r), now) }))
    .filter((x): x is { r: SessionRow; n: 1 | 2 } => x.n !== null);
  if (!due.length) return { ok: true, sessions: open.length, due: 0, sent: 0, errors: [] };

  // A session made only for a test cohort, or only for ended batches, tells no admin.
  const cohortIds = [...new Set(due.flatMap((x) => x.r.cohort_ids ?? []))];
  const testIds = new Set<string>();
  for (const part of chunk(cohortIds)) {
    const { data } = await db.from("cohorts").select("*").in("id", part);
    for (const c of (data ?? []) as { id: string; name?: string | null; is_test?: boolean | null; status?: string | null; completed_at?: string | null }[]) if (isTestCohort(c) || isEnded(c)) testIds.add(c.id);
  }
  const real = due.filter((x) => (x.r.cohort_ids ?? []).some((id) => !testIds.has(id)));
  if (!real.length) return { ok: true, sessions: open.length, due: 0, sent: 0, errors: [] };

  // Super Admins only (role admin): the ones who may press Start.
  const { data: people } = await db.from("profiles").select("id, status, is_test").eq("role", "admin");
  const admins = ((people ?? []) as Admin[]).filter((p) => p.status !== "blocked" && p.is_test !== true).map((p) => p.id);
  if (!admins.length) return { ok: true, sessions: open.length, due: real.length, sent: 0, errors: [], note: "no Super Admin to tell" };

  let sent = 0;
  const errors: string[] = [];
  for (const { r, n } of real) {
    const notice = reminderNotice(n, { id: r.id, title: r.title, start: r.start_time });
    const res = await notify({
      userIds: admins,
      title: notice.title,
      html: notice.html,
      type: "message",
      sentBy: null,
      batchId: batchIdFor(reminderKey(r.id, n)),
      pushExtra: { admin: "session_not_tracked", id: r.id },
    }).catch((e: unknown) => ({ error: e instanceof Error ? e.message : String(e), created: 0 }) as NotifyReport);
    sent += res.created;
    if (res.error) errors.push(`${r.id}: ${res.error}`);
  }
  return { ok: errors.length === 0, sessions: open.length, due: real.length, sent, errors };
}

/** The real thing: today's database, the real sender, the clock. */
export async function runStartRemindersNow(): Promise<StartReminderReport> {
  const { createAdminClient } = await import("@/lib/supabase/server");
  return runStartReminders({ db: createAdminClient() as unknown as Db, now: Date.now(), notify: sendNotifications });
}
