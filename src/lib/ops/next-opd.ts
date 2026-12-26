import "server-only";
import { clockWords } from "@/lib/calls/words";
import { clinicDb } from "@/lib/clinic/db";
import { hhmm, localDate } from "@/lib/clinic/time";

/** A student's next published OPD day, for the closed page. Never throws. */
export async function nextOpdOf(userId: string, now: number): Promise<{ date: string; time: string | null } | null> {
  try {
    const db = clinicDb();
    const { data } = (await db.from("clinic_opd_assignments").select("cohort_id, date, batch").eq("user_id", userId).eq("state", "published").gte("date", localDate(now)).order("date").limit(1)) as { data: { cohort_id: string; date: string; batch: string }[] | null };
    const a = data?.[0];
    if (!a) return null;
    const s = (await db.from("clinic_sessions").select("start_time").contains("cohort_ids", [a.cohort_id]).eq("date", a.date).eq("kind", `opd_${a.batch}`).eq("status", "scheduled").limit(1)) as { data: { start_time: string }[] | null };
    return { date: a.date, time: s.data?.[0] ? clockWords(hhmm(s.data[0].start_time)) : null };
  } catch {
    return null;
  }
}
