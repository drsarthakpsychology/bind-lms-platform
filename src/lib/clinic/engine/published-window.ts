import "server-only";
import type { Db } from "../data";

/**
 * Before a schedule exists, a student's days away are their own answers: used at once, no leave.
 * Once their OPD schedule is published, a day they cannot come is an OPD leave: it uses one leave
 * and always waits for the admin (owner, 23 Dec 2026). This answers the dates that rule covers for
 * one student, or null when they have no published OPD days (or before the rounds step).
 */
export const ASK_OPD_LEAVE = "Your OPD schedule is out. For a day you cannot come, ask for OPD leave in Leave.";

export async function publishedWindow(db: Db, cohortId: string, userId: string, today: string): Promise<{ from: string; to: string; publishedAt: string | null } | null> {
  try {
    const r = (await db.from("clinic_opd_rounds").select("start_date, end_date, status, created_at, published_at").eq("cohort_id", cohortId).eq("status", "published").order("created_at", { ascending: false }).limit(1)) as { data: { start_date: string; end_date: string; published_at?: string | null }[] | null; error: unknown };
    const cur = r.error ? null : r.data?.[0];
    if (!cur) return null;
    const mine = (await db.from("clinic_opd_assignments").select("id").eq("cohort_id", cohortId).eq("user_id", userId).eq("state", "published").gte("date", today).limit(1)) as { data: unknown[] | null; error: unknown };
    return mine.error || !mine.data?.length ? null : { from: cur.start_date > today ? cur.start_date : today, to: cur.end_date, publishedAt: cur.published_at ?? null };
  } catch {
    return null;
  }
}
