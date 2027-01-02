import "server-only";
import type { ClinicBatch } from "@/lib/app-api/contract";
import { fetchAll, seenCohorts, type Db } from "./data";
import { addDays, hhmm, localDate, mondayOf } from "./time";
import { batchOfKind } from "./timetable";
import type { SessionRow } from "./types";

/** One row of the week at the top of the admin home. `come`: students on an OPD, null for a session. */
export type HomeWeekItem = { id: string; date: string; start: string; end: string; name: string; opd: ClinicBatch | null; cancelled: boolean; come: number | null; cohortId: string; cohort: string | null };
export type HomeWeek = { monday: string; today: string; items: HomeWeekItem[] };

/** Every OPD and session of one week, over the running batches the admin sees. Reading only. */
export async function homeWeek(db: Db, day: string | null, now: number): Promise<HomeWeek> {
  const today = localDate(now);
  const monday = mondayOf(day ?? today);
  const until = addDays(monday, 6);
  const cohorts = new Map((await seenCohorts(db, null)).filter((c) => !c.ended).map((c) => [c.id, c.name]));
  if (!cohorts.size) return { monday, today, items: [] };
  const [sessions, days] = await Promise.all([
    fetchAll<SessionRow>(() => db.from("clinic_sessions").select("*").gte("date", monday).lte("date", until).order("date").order("start_time").order("id")),
    fetchAll<{ cohort_id: string; date: string; batch: ClinicBatch }>(() => db.from("clinic_opd_assignments").select("id, cohort_id, date, batch").in("cohort_id", [...cohorts.keys()]).eq("state", "published").gte("date", monday).lte("date", until).order("id")),
  ]);
  const items = sessions.flatMap((s): HomeWeekItem[] => {
    const mine = s.cohort_ids.filter((c) => cohorts.has(c));
    if (!mine.length) return [];
    const opd = batchOfKind(s.kind);
    return [{ id: s.id, date: s.date, start: hhmm(s.start_time), end: hhmm(s.end_time), name: opd ? `OPD ${opd}` : s.title || "Session", opd, cancelled: s.status === "cancelled", come: opd ? days.filter((a) => a.date === s.date && a.batch === opd && mine.includes(a.cohort_id)).length : null, cohortId: mine[0]!, cohort: cohorts.size > 1 ? mine.map((c) => cohorts.get(c)).join(", ") : null }];
  });
  return { monday, today, items };
}
