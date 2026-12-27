import { hoursWords } from "@/lib/times";
import "server-only";
import type { NotifyInput, NotifyReport } from "@/lib/notify/send";
import { batchIdFor } from "@/lib/notify/send";
import type { ClinicBatchTimes } from "@/lib/app-api/contract";
import { chunk, type Db } from "../data";
import { CLINIC_OFFSET_MIN, localDate } from "../time";
import { timesOf } from "../teams";
import { fmtDay, fmtSeat } from "./explain";
import { opdStepMissing, softOpd } from "./guard";

/**
 * Telling students their OPD days changed. In-app notice and phone push only
 * (no email). One notice per student for everything not told yet, at most
 * MAX_PER_DAY notices per student per India day; the rest wait and go together
 * in the next notice. Each history row is told once (notified_at), and each
 * notice has a send-once key, so a repeated or overlapping sweep sends nothing new.
 *
 * Student wording is written here (the planner's own reasons are for admins).
 */
export const MAX_PER_DAY = 2;
const DAY_MS = 86_400_000;

export type EventRow = {
  id: string;
  cohort_id: string;
  user_id: string | null;
  entity: string;
  action: string;
  code: string | null;
  from_date: string | null;
  from_batch: "morning" | "evening" | null;
  to_date: string | null;
  to_batch: "morning" | "evening" | null;
  created_at: string;
  notified_at: string | null;
  notification_key?: string | null;
};

const TOLD = new Set(["added", "removed", "moved"]);
/** Every day this change is about is over: a late sweep (a clock that stood still) never tells old news. */
export const isOver = (e: Pick<EventRow, "from_date" | "to_date">, today: string) => {
  const days = [e.from_date, e.to_date].filter((d): d is string => Boolean(d));
  return days.length > 0 && days.every((d) => d < today);
};
const seat = (date: string | null, batch: string | null) => (date && batch ? { date, batch: batch as "morning" | "evening" } : null);

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

/** The title and text of one student's notice for these changes (oldest first). */
export function studentNotice(events: readonly EventRow[], times: ClinicBatchTimes): { title: string; text: string } | null {
  const list = events.filter((e) => TOLD.has(e.action));
  if (!list.length) return null;
  const tentative = "Your OPD schedule is tentative and can change.";
  const clock = (b: "morning" | "evening") => `${hoursWords(times[b].start, times[b].end)}`;
  const full = (s: { date: string; batch: "morning" | "evening" }) => `${fmtSeat(s)}, ${clock(s.batch)}`;
  if (list.length === 1) {
    const e = list[0]!;
    const from = seat(e.from_date, e.from_batch);
    const to = seat(e.to_date, e.to_batch);
    if (e.action === "moved" && from && to) {
      return { title: to.date < from.date ? "Your OPD day moved earlier" : "Your OPD day moved", text: `Was: ${fmtSeat(from)}. Now: ${full(to)}. ${tentative}` };
    }
    if (e.action === "added" && to) return { title: "New OPD day", text: `New OPD day: ${full(to)}. ${tentative}` };
    if (e.action === "removed" && from) {
      if (e.code === "released_done") return { title: "You have finished your OPD cases", text: `All your cases are done. This day is no longer needed: ${fmtDay(from.date)}.` };
      if (e.code === "released_surplus") return { title: "OPD day no longer needed", text: `Your OPD day on ${fmtSeat(from)} is no longer needed. ${tentative}` };
      if (!e.code) return { title: "OPD day removed", text: `Your OPD day on ${fmtSeat(from)} is removed. Open OPD to see all your days.` };
      return { title: "OPD day removed", text: `Your OPD day on ${fmtSeat(from)} is removed. We will give you another day soon.` };
    }
  }
  if (list.every((e) => e.action === "removed" && e.code === "released_done")) {
    const days = list.map((e) => e.from_date).filter((d): d is string => !!d).sort().map(fmtDay);
    return { title: "You have finished your OPD cases", text: `All your cases are done. These days are no longer needed: ${days.join(", ")}.` };
  }
  // Several changes: the end state, not every step (a day added then removed in the same batch is not mentioned).
  const added = new Map<string, { date: string; batch: "morning" | "evening" }>();
  const removed = new Map<string, { date: string; batch: "morning" | "evening" }>();
  const k = (s: { date: string; batch: string }) => `${s.date}|${s.batch}`;
  for (const e of [...list].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    const from = seat(e.from_date, e.from_batch);
    const to = seat(e.to_date, e.to_batch);
    if (from && (e.action === "removed" || e.action === "moved")) {
      if (added.has(k(from))) added.delete(k(from));
      else removed.set(k(from), from);
    }
    if (to && (e.action === "added" || e.action === "moved")) {
      if (removed.has(k(to))) removed.delete(k(to));
      else added.set(k(to), to);
    }
  }
  const line = (m: Map<string, { date: string; batch: "morning" | "evening" }>) => [...m.values()].sort((a, b) => k(a).localeCompare(k(b))).map(fmtSeat).join("; ");
  const parts = [added.size ? `Added: ${line(added)}.` : "", removed.size ? `Removed: ${line(removed)}.` : ""].filter(Boolean);
  if (!parts.length) return null;
  return { title: "Your OPD days changed", text: `${parts.join(" ")} Open OPD to see all your days. ${tentative}` };
}

/** The start of today in India, as an ISO time. */
export function indiaDayStart(now: number): string {
  const d = localDate(now);
  return new Date(Date.parse(`${d}T00:00:00Z`) - CLINIC_OFFSET_MIN * 60_000).toISOString();
}

export type NoticeReport = { sent: number; held: number; quiet: number; errors: string[] };

/**
 * Sends what has not been told yet for one cohort. Called after every applied
 * plan, after every admin day edit, and on every planner cron tick (so a
 * notice held back by the daily limit goes out the next day). Quiet before
 * the update.
 */
export async function sendScheduleNotices(db: Db, cohortId: string, now: number, notify: (i: NotifyInput) => Promise<NotifyReport>): Promise<NoticeReport> {
  const report: NoticeReport = { sent: 0, held: 0, quiet: 0, errors: [] };
  const since = new Date(now - 14 * DAY_MS).toISOString();
  const rows = softOpd(await db.from("clinic_opd_events").select("*").eq("cohort_id", cohortId).eq("entity", "assignment").is("notified_at", null).gte("created_at", since).order("created_at").order("id").limit(1000), [] as EventRow[]);
  if (!rows?.length) return report;
  const stamp = new Date(now).toISOString();
  const mark = async (ids: string[], key: string | null, channels: string[]) => {
    for (const part of chunk(ids)) {
      const { error } = await db.from("clinic_opd_events").update({ notified_at: stamp, notification_key: key, channels }).in("id", part).is("notified_at", null);
      if (error) report.errors.push(error.message ?? "events not marked");
    }
  };

  const today = localDate(now);
  const tell = (r: EventRow) => Boolean(r.user_id) && TOLD.has(r.action) && !isOver(r, today);
  // Nothing to tell (pins, no student, or a day that is over): marked so they are never looked at again.
  const quiet = rows.filter((r) => !tell(r));
  if (quiet.length) {
    await mark(quiet.map((r) => r.id), null, []);
    report.quiet = quiet.length;
  }
  const byUser = new Map<string, EventRow[]>();
  for (const r of rows) if (tell(r)) byUser.set(r.user_id!, [...(byUser.get(r.user_id!) ?? []), r]);
  if (!byUser.size) return report;

  // Notices already sent today per student (distinct keys).
  const told = softOpd(await db.from("clinic_opd_events").select("user_id, notification_key, notified_at").eq("cohort_id", cohortId).gte("notified_at", indiaDayStart(now)).in("user_id", [...byUser.keys()]), [] as { user_id: string; notification_key: string | null }[]) ?? [];
  const sentToday = new Map<string, Set<string>>();
  for (const r of told) if (r.notification_key) (sentToday.get(r.user_id) ?? sentToday.set(r.user_id, new Set()).get(r.user_id)!).add(r.notification_key);

  const settings = softOpd(await db.from("clinic_opd_settings").select("*").eq("cohort_id", cohortId).maybeSingle(), null as Record<string, unknown> | null);
  const times = timesOf(settings);
  const dayStart = indiaDayStart(now);
  /**
   * Takes this student's rows for one notice BEFORE sending, so two sweeps at once never send twice and
   * never pass the daily limit: in the database under a per-student lock (clinic_opd_claim_notice); before
   * that function exists, by a conditional update (the same rows are never sent twice, but two sweeps at
   * the very same moment could still pass the limit by one).
   */
  const claim = async (userId: string, ids: string[], key: string): Promise<string[]> => {
    if (typeof db.rpc === "function") {
      const r = (await db.rpc("clinic_opd_claim_notice", { p_cohort: cohortId, p_user: userId, p_ids: ids, p_day_start: dayStart, p_max: MAX_PER_DAY, p_key: key })) as { data: unknown; error: { code?: string; message?: string } | null };
      if (!r.error) return Array.isArray(r.data) ? (r.data as string[]) : [];
      if (!opdStepMissing(r.error)) {
        report.errors.push(`${userId}: ${r.error.message ?? "not claimed"}`);
        return [];
      }
    }
    if ((sentToday.get(userId)?.size ?? 0) >= MAX_PER_DAY) return [];
    const out: string[] = [];
    for (const part of chunk(ids)) {
      const { data, error } = await db.from("clinic_opd_events").update({ notified_at: stamp, notification_key: key, channels: ["in_app", "push"] }).in("id", part).is("notified_at", null).select("id");
      if (error) report.errors.push(error.message ?? "events not claimed");
      out.push(...((data ?? []) as { id: string }[]).map((r) => r.id));
    }
    return out;
  };
  /** A send that failed: the rows go back, so the next sweep tells the student. */
  const release = async (ids: string[], key: string) => {
    for (const part of chunk(ids)) await db.from("clinic_opd_events").update({ notified_at: null, notification_key: null, channels: [] }).in("id", part).eq("notification_key", key);
  };

  for (const [userId, list] of byUser) {
    const ids = list.map((e) => e.id).sort();
    const key = `opd:${cohortId}:${userId}:${batchIdFor(ids.join(","))}`.slice(0, 200);
    if (!studentNotice(list, times)) {
      await mark(ids, null, []);
      report.quiet += ids.length;
      continue;
    }
    const took = new Set(await claim(userId, ids, key));
    if (!took.size) {
      report.held++;
      continue;
    }
    // Only what this sweep took (another sweep may have taken some rows a moment before).
    const msg = studentNotice(list.filter((e) => took.has(e.id)), times);
    if (!msg) continue;
    const res = await notify({
      userIds: [userId],
      title: msg.title,
      html: `<p>${esc(msg.text)}</p><p><a href="/opd">Open OPD</a></p>`,
      type: "message",
      sentBy: null,
      batchId: batchIdFor(key),
    }).catch((e: unknown) => ({ error: e instanceof Error ? e.message : String(e), created: 0 }) as NotifyReport);
    // Nobody to reach (a test, blocked or removed account): told as far as it can be.
    const nobody = res.error === "Pick at least one student.";
    if (res.error && !res.alreadySent && !nobody) {
      report.errors.push(`${userId}: ${res.error}`);
      await release([...took], key);
      continue;
    }
    report.sent += res.created > 0 ? 1 : 0;
  }
  return report;
}
