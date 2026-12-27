import "server-only";
import type { CertStanding } from "@/lib/app-api/contract";
import type { CertAttendance } from "@/lib/app-api/contract-practise-admin";
import { currentFirst } from "@/lib/cohorts/joining";
import { DEFAULT_ATTENDANCE_MIN, minOf } from "./attendance-min";
import { chunk, loadBundle, must, mySessions, myVisits, quotaFor, summaryOf, todayOf, type Db } from "./data";
import { reflectionCounts } from "./reflections";

/**
 * Attendance next to a certificate. How much is needed is set for each batch
 * (./attendance-min.ts, 80 until changed). It only warns: the admin decides. The percentage is the one shared count (data.ts summaryOf), the same number as
 * the student's own page and the progress list.
 */

/**
 * Each student's attendance in percent (null: no sessions yet, or no clinic cohort) and what their
 * batch needs. `cohortId`: the batch the certificate is for. A student can be in more than one; its
 * attendance and its number are used, never another batch's. Without it: the batch of their own pages.
 */
export async function certAttendance(db: Db, userIds: readonly string[], now: number, cohortId: string | null = null): Promise<CertAttendance> {
  return (await readStandings(db, userIds, now, cohortId)).attendance;
}

export async function certStandings(db: Db, userIds: readonly string[], now: number): Promise<Map<string, CertStanding>> {
  return (await readStandings(db, userIds, now)).standings;
}

async function readStandings(db: Db, userIds: readonly string[], now: number, forBatch: string | null = null): Promise<{ attendance: CertAttendance; standings: Map<string, CertStanding> }> {
  const ids = [...new Set(userIds)];
  const out: CertAttendance["percent"] = Object.fromEntries(ids.map((id) => [id, null]));
  const min: CertAttendance["min"] = Object.fromEntries(ids.map((id) => [id, DEFAULT_ATTENDANCE_MIN]));
  const members: { user_id: string; cohort_id: string; added_at: string | null }[] = [];
  for (const part of chunk(ids)) members.push(...must(await db.from("cohort_members").select("user_id, cohort_id, added_at").in("user_id", part), [] as typeof members));
  const standings = new Map<string, CertStanding>(ids.map((id) => [id, { cases: null, attendance: null, ready: false }]));
  if (!members.length) return { attendance: { min, percent: out }, standings };
  const set = new Set(must(await db.from("clinic_opd_settings").select("cohort_id").in("cohort_id", [...new Set(members.map((m) => m.cohort_id))]), [] as { cohort_id: string }[]).map((s) => s.cohort_id));
  // The same cohort as the student's own pages: the newest one with a clinic, else their newest.
  const byCohort = new Map<string, string[]>();
  for (const id of ids) {
    const mine = currentFirst(members.filter((m) => m.user_id === id), now);
    const pick = forBatch ? mine.find((m) => m.cohort_id === forBatch) : (mine.find((m) => set.has(m.cohort_id)) ?? mine[0]);
    if (pick) byCohort.set(pick.cohort_id, [...(byCohort.get(pick.cohort_id) ?? []), id]);
  }
  const today = todayOf(now);
  for (const [cohortId, list] of byCohort) {
    const b = await loadBundle(db, cohortId, list.length === 1 ? list[0] : undefined, { now });
    const past = b.sessions.filter((s) => s.date <= today);
    // Off at first: only then does a missing reflection hold the certificate. The number of cases stays the accepted one.
    const reflections = b.settings.cert_needs_reflections === true && b.settings.reflections_on === true ? await reflectionCounts(db, cohortId, list, now) : null;
    for (const id of list) {
      out[id] = summaryOf(mySessions(b, id, past, now), b.sessionsOnly).percent;
      min[id] = minOf(b.settings);
      const percent = out[id];
      const quota = quotaFor(b, id, myVisits(b, id, today));
      const { done } = quota;
      const cases = quota.total > 0 || done > 0 ? { done, needed: quota.total } : null;
      const attendance = percent === null || percent === undefined ? null : { percent, needed: min[id]! };
      const r = reflections?.get(id);
      standings.set(id, { cases, attendance, ...(r ? { reflections: { done: r.complete, needed: r.accepted } } : {}), ready: !r?.missing && (cases !== null || attendance !== null) && (!cases || cases.done >= cases.needed) && (!attendance || attendance.percent >= attendance.needed) });
    }
  }
  return { attendance: { min, percent: out, cases: Object.fromEntries([...standings].map(([id, s]) => [id, s.cases])) }, standings };
}
