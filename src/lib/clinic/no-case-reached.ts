import "server-only";
import type { ClinicAdminVisitCases } from "@/lib/app-api/contract";
import type { Db } from "./data";
import { tapsBetween } from "./day-life";

/** Beside each one: did they tap "I have reached" that day? Information only, so it is added to the finished list, apart from everything that decides or counts. */
export async function withReached(db: Db, d: ClinicAdminVisitCases): Promise<ClinicAdminVisitCases> {
  const all = [...d.waiting, ...d.sentBack, ...d.accepted].filter((v) => v.noCase);
  if (!all.length || !d.cohortId) return d;
  const days = all.map((v) => v.date).sort();
  const taps = await tapsBetween(db, d.cohortId, days[0]!, days[days.length - 1]!);
  for (const v of all) v.noCase = { ...v.noCase!, reachedAt: taps.get(`${v.userId}|${v.date}`)?.reached?.at ?? null };
  return d;
}
