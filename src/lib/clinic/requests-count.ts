import "server-only";
import { namesOf, type Db } from "./data";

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

/**
 * Who those requests are from, one entry for each request, oldest first. Only the first few get a name
 * (admin Today shows three). Quiet: anything that cannot be read is left out, the count above still stands.
 */
export async function waitingRequestPeople(db: Db, cohortId: string): Promise<{ userId: string; name: string | null }[]> {
  type Row = { user_id: string; created_at: string | null };
  const one = async (table: string): Promise<Row[]> => {
    try {
      const r = (await db.from(table).select("user_id, created_at").eq("cohort_id", cohortId).eq("status", "pending").order("created_at").limit(200)) as { data: Row[] | null; error: unknown };
      return r.error ? [] : (r.data ?? []);
    } catch {
      return [];
    }
  };
  const rows = (await Promise.all(["clinic_leave_requests", "clinic_opd_away_ranges", "clinic_day_requests", "clinic_online_requests"].map(one))).flat();
  rows.sort((a, b) => (a.created_at ?? "").localeCompare(b.created_at ?? ""));
  const first = [...new Set(rows.map((r) => r.user_id))].slice(0, 6);
  const names = first.length ? await namesOf(db, first).catch(() => new Map<string, { name: string | null }>()) : new Map<string, { name: string | null }>();
  return rows.map((r) => ({ userId: r.user_id, name: names.get(r.user_id)?.name ?? null }));
}
