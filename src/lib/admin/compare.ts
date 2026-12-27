import "server-only";
import type { AdminCompare, AdminCompareSide } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { minOf } from "@/lib/clinic/attendance-min";
import { cohortStudents, loadBundle, mySessions, summaryOf, todayOf, type Db } from "@/lib/clinic/data";
import { rank } from "@/lib/points/board";
import { readPoints } from "@/lib/points/data";
import { readPoints2 } from "@/lib/points/v2";
import { previousWeek, weekOf } from "@/lib/leagues/week";
import { createAdminClient } from "@/lib/supabase/server";

/** Old and new side by side for Kavya, before he switches anything. Reads only; works with the switches off. */
export async function compareAttendance(db: Db, cohortId: string, now: number): Promise<AdminCompare> {
  const [b, people] = await Promise.all([loadBundle(db, cohortId, undefined, { now }), cohortStudents(db, cohortId)]);
  const needed = minOf(b.settings);
  const past = b.sessions.filter((s) => s.date <= todayOf(now));
  const side = (value: number | null): AdminCompareSide => ({ value, place: null, below: value !== null && value < needed });
  const rows = people.map((p) => {
    const mine = mySessions(b, p.userId, past, now);
    return { userId: p.userId, name: p.name, before: side(summaryOf(mine).percent), after: side(summaryOf(mine, true).percent) };
  });
  // Whose side of the line changes comes first, then the largest difference.
  const moved = (r: (typeof rows)[number]) => (r.before.below !== r.after.below ? 1000 : 0) + Math.abs((r.before.value ?? 0) - (r.after.value ?? 0));
  rows.sort((x, y) => moved(y) - moved(x) || (x.name ?? "").localeCompare(y.name ?? ""));
  return { v: 1, what: "attendance", week: null, needed, exact: true, note: "Before: classes and OPD days together. After: discussions, classes and role plays only.", rows };
}

export async function comparePoints(db: Db, cohortId: string, week: string | null, now: number): Promise<AdminCompare> {
  const admin = createAdminClient();
  const at = new Date(now);
  const [people, old, neu] = await Promise.all([cohortStudents(db, cohortId), readPoints(admin, at), readPoints2(admin, at)]);
  if (!neu.ready) throw new ApiFail("unavailable", "The new points start once the database update is run.", { reason: "not_ready" });
  // The last full week, unless another one is asked for.
  const w = week ? weekOf(week) : previousWeek(old.week);
  const ids = people.map((p) => p.userId);
  const a = new Map(ids.map((id) => [id, old.weeks.get(w)?.get(id)?.total ?? 0]));
  const b = new Map(ids.map((id) => [id, neu.weeks.get(w)?.get(id)?.total ?? 0]));
  const places = (m: Map<string, number>) => new Map(rank(m).map((r) => [r.id, r.rank]));
  const [pa, pb] = [places(a), places(b)];
  const rows = people
    .map((p) => ({ userId: p.userId, name: p.name, before: { value: a.get(p.userId)!, place: pa.get(p.userId) ?? null }, after: { value: b.get(p.userId)!, place: pb.get(p.userId) ?? null } }))
    .sort((x, y) => (x.after.place ?? 9999) - (y.after.place ?? 9999) || (x.name ?? "").localeCompare(y.name ?? ""));
  const { data } = await admin.from("answer_weeks").select("week").order("week").limit(1);
  const since = (data?.[0] as { week: string } | undefined)?.week ?? null;
  const exact = Boolean(since && w > since);
  return { v: 1, what: "points", week: w, needed: null, exact, note: exact ? null : "This week is counted again from the first and last answer of each question, so a repeat in between can be missing.", rows };
}
