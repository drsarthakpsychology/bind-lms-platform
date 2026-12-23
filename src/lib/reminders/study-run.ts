import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { allRows } from "@/lib/db/all-rows";
import { sendPush, type BellRow } from "@/lib/app-api/push";
import { endedOnlyUserIds } from "@/lib/cohorts/ended";
import { localDate } from "@/lib/clinic/time";
import { readPoints } from "@/lib/points/data";
import type { Weeks } from "@/lib/points/rules";
import { weekdayIndex, weekOf } from "@/lib/leagues/week";
import { studyDue, studyText, type StudyChoice } from "./study";

/**
 * Sends the study reminders that are due (every ten minutes, with the clinic
 * reminders). Each one is claimed in app_reminder_log first, with the day, so
 * two runs at once still send one. Phone notice only: nothing is added to the
 * bell. Before the database step nothing is sent (the phone makes its own).
 */
type Admin = ReturnType<typeof createAdminClient>;
export type StudyReport = { ok: boolean; due: number; pushed: number; note?: string };

export async function runStudyReminders(admin: Admin = createAdminClient(), now = Date.now(), push: (rows: BellRow[]) => Promise<number> = (rows) => sendPush(rows, "reminders"), points?: Weeks): Promise<StudyReport> {
  const today = localDate(now);
  const r = await allRows<{ user_id: string; study_reminder_time: string; push: boolean }>(() => admin.from("app_notification_prefs").select("user_id, study_reminder_time, push").eq("study_reminder", true).eq("study_from_server", true).order("user_id"));
  if (r.error) return { ok: false, due: 0, pushed: 0, note: "Run the database step 2026_12_23_points.sql first." };
  const choices: StudyChoice[] = (r.data ?? []).map((x) => ({ userId: x.user_id, time: x.study_reminder_time, push: x.push }));
  const timely = choices.filter((c) => studyDue(c, now, false));
  if (!timely.length) return { ok: true, due: 0, pushed: 0 };

  // Not on a day already done, not to closed accounts, not once every batch has ended.
  const weeks = points ?? (await readPoints(admin, new Date(now))).weeks;
  const bit = 1 << weekdayIndex(today);
  const done = (id: string) => Boolean((weeks.get(weekOf(today))?.get(id)?.mask ?? 0) & bit);
  const ids = timely.map((c) => c.userId);
  const [{ data: people, error }, ended] = await Promise.all([admin.from("profiles").select("id, role, status, expires_at").in("id", ids), endedOnlyUserIds(admin, ids)]);
  if (error) return { ok: false, due: 0, pushed: 0, note: `profiles: ${error.message}` };
  const open = new Set((people ?? []).filter((p) => p.role === "student" && p.status !== "blocked" && p.status !== "paused" && !(p.expires_at && Date.parse(p.expires_at as string) <= now)).map((p) => p.id as string));
  const due = timely.filter((c) => studyDue(c, now, done(c.userId)) && open.has(c.userId) && !ended.has(c.userId));
  if (!due.length) return { ok: true, due: 0, pushed: 0 };

  const won = await admin
    .from("app_reminder_log")
    .upsert(due.map((c) => ({ user_id: c.userId, kind: "study", ref: today, sent_at: new Date(now).toISOString() })), { onConflict: "user_id,kind,ref", ignoreDuplicates: true })
    .select("user_id");
  if (won.error) return { ok: false, due: due.length, pushed: 0, note: `log: ${won.error.message}` };
  const go = new Set((won.data ?? []).map((x) => x.user_id as string));
  const text = studyText(today);
  const rows: BellRow[] = due.filter((c) => go.has(c.userId)).map((c) => ({ id: null, user_id: c.userId, type: "message", title: text.title, body: text.body, href: text.title.startsWith("Today's case") ? "/practice/daily" : "/dashboard" }));
  return { ok: true, due: due.length, pushed: rows.length ? await push(rows) : 0 };
}
