import "server-only";
import type { ClinicBatch, ClinicOpdDayRow, ClinicOpdDays } from "@/lib/app-api/contract";
import { liveRows } from "./admin";
import { cohortStudents, fetchAll, loadBundle, namesOf, requireCohort, type Db } from "./data";
import { tapsBetween } from "./day-life";
import { goneStand, opdStand, type MovedTo } from "./opd-stand";
import { timesOf } from "./teams";
import { addDays, hhmm, instant, localDate } from "./time";
import { batchOfKind } from "./timetable";

/**
 * Every OPD day of a batch with who was on it and one word for each, made from the real sessions and days. So an old
 * day shows without a published schedule, and a cancelled or moved one keeps its names. Reading only.
 */
export type OpdDayRow = ClinicOpdDayRow;

/** A change further back than this was the schedule being made, not news about the day. */
const NEAR_DAYS = 14;
type Gone = { userId: string; name: string | null; date: string; batch: ClinicBatch; to: MovedTo };

/** Who was planned on these days and went: to another day, or off the list. The newest change of each. */
export async function goneFrom(db: Db, cohortIds: readonly string[], from: string, to: string): Promise<Gone[]> {
  type E = { id: string; user_id: string | null; from_date: string; from_batch: ClinicBatch | null; to_date: string | null; to_batch: ClinicBatch | null; created_at: string };
  const rows = await fetchAll<E>(() => db.from("clinic_opd_events").select("id, user_id, from_date, from_batch, to_date, to_batch, created_at").in("cohort_id", [...cohortIds]).eq("entity", "assignment").in("action", ["moved", "removed", "extra_removed"]).gte("from_date", from).lte("from_date", to).order("created_at", { ascending: false }).order("id"));
  const out = new Map<string, Omit<Gone, "name">>();
  for (const e of rows) {
    const key = `${e.user_id}|${e.from_date}|${e.from_batch}`;
    if (!e.user_id || !e.from_batch || out.has(key) || localDate(Date.parse(e.created_at)) < addDays(e.from_date, -NEAR_DAYS)) continue;
    out.set(key, { userId: e.user_id, date: e.from_date, batch: e.from_batch, to: e.to_date ? { date: e.to_date, batch: e.to_batch } : null });
  }
  const names = await namesOf(db, [...out.values()].map((g) => g.userId));
  return [...out.values()].map((g) => ({ ...g, name: names.get(g.userId)?.name ?? null }));
}

export async function opdDays(db: Db, cohort: string | null | undefined, now: number): Promise<ClinicOpdDays> {
  const cohortId = await requireCohort(db, cohort);
  const today = localDate(now);
  const [b, people] = await Promise.all([loadBundle(db, cohortId, undefined, { now }), cohortStudents(db, cohortId)]);
  const out = new Map<string, OpdDayRow>();
  const rows = b.sessions.flatMap((s) => {
    const batch = batchOfKind(s.kind);
    return batch ? [{ s, batch }] : [];
  });
  const all = [...rows.map((r) => r.s.date), ...b.assignments.map((a) => a.date)].sort();
  if (!all.length) return { cohortId, today, days: [] };
  const until = all[all.length - 1]! > today ? today : all[all.length - 1]!;
  const [taps, gone] = await Promise.all([tapsBetween(db, cohortId, all[0]!, until), goneFrom(db, [cohortId], all[0]!, all[all.length - 1]!).catch(() => [])]);
  for (const { s, batch } of rows) {
    const key = `${s.date}|${batch}`;
    // Cancelled and made again: the one that is on is the day.
    if (out.has(key) && (s.status === "cancelled" || !out.get(key)!.cancelled)) continue;
    const cancelled = s.status === "cancelled";
    const over = now >= instant(s.date, hhmm(s.end_time));
    out.set(key, {
      sessionId: s.id, date: s.date, batch, start: hhmm(s.start_time), end: hhmm(s.end_time), cancelled, note: cancelled ? (s.note ?? null) : null,
      people: liveRows(b, s, people, now).rows.map((r) => ({ userId: r.userId, name: r.name, ...opdStand({ cancelled, over, leave: r.status === "on_leave", came: Boolean(r.inAt), absent: Boolean(r.markedAbsent) || r.status === "absent", taps: taps.get(`${r.userId}|${s.date}`) }) })),
    });
  }
  // A planned day whose session is missing still shows its names.
  const known = new Map(people.map((p) => [p.userId, p.name]));
  const times = timesOf(b.settings);
  const made = new Set(out.keys());
  for (const a of b.assignments) {
    const key = `${a.date}|${a.batch}`;
    if (made.has(key) || !known.has(a.user_id)) continue;
    const day = out.get(key) ?? { sessionId: null, date: a.date, batch: a.batch, ...times[a.batch], cancelled: false, note: null, people: [] };
    day.people.push({ userId: a.user_id, name: known.get(a.user_id) ?? null, ...opdStand({ over: now >= instant(a.date, times[a.batch].end), taps: taps.get(`${a.user_id}|${a.date}`) }) });
    out.set(key, day);
  }
  for (const g of gone) {
    const day = out.get(`${g.date}|${g.batch}`);
    if (!day || (day.date > today && !day.cancelled) || day.people.some((p) => p.userId === g.userId)) continue;
    day.people.push({ userId: g.userId, name: g.name, ...goneStand(g.to) });
  }
  return { cohortId, today, days: [...out.values()].sort((x, y) => x.date.localeCompare(y.date) || (x.batch === y.batch ? 0 : x.batch === "morning" ? -1 : 1)) };
}
