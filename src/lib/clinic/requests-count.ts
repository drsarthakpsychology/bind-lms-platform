import "server-only";
import type { Db } from "./data";

/**
 * Requests waiting besides leave: days off OPD, older OPD change requests and online attendance.
 * With the waiting leave requests this is the ONE count of the Requests page (Clinic, Today).
 * Quiet: a part that is not in the database yet counts as none.
 */
export async function waitingElsewhere(db: Db, cohortId: string): Promise<number> {
  const one = async (table: string): Promise<number> => {
    try {
      const r = (await db.from(table).select("id").eq("cohort_id", cohortId).eq("status", "pending").limit(1000)) as { data: unknown[] | null; error: unknown };
      return r.error ? 0 : (r.data?.length ?? 0);
    } catch {
      return 0;
    }
  };
  const [ranges, changes, online] = await Promise.all([one("clinic_opd_away_ranges"), one("clinic_day_requests"), one("clinic_online_requests")]);
  return ranges + changes + online;
}

/** Everything waiting on the Requests page of one cohort. */
export async function waitingRequests(db: Db, cohortId: string): Promise<number> {
  const leave = (await db.from("clinic_leave_requests").select("id").eq("cohort_id", cohortId).eq("status", "pending").limit(1000)) as { data: unknown[] | null };
  return (leave.data?.length ?? 0) + (await waitingElsewhere(db, cohortId));
}
