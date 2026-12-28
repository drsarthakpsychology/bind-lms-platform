import "server-only";
import type { ClinicBatch, ClinicBatchTimes, ClinicKind } from "@/lib/app-api/contract";
import { must, type Db } from "./data";
import { fixedId } from "./schedule-lock";
import type { SessionRow } from "./types";

/** The OPD session of a batch, date and time of day. */
const KIND: Record<ClinicBatch, ClinicKind> = { morning: "opd_morning", evening: "opd_evening" };
const TITLE: Record<ClinicBatch, string> = { morning: "OPD Morning", evening: "OPD Evening" };

/**
 * Finds the session, or makes it when the timetable has none. Its id follows from the batch, date
 * and time of day, so two makers at the same moment make ONE. `made` says this call made it.
 */
export async function ensureOpdSession(db: Db, cohortId: string, date: string, batch: ClinicBatch, times: ClinicBatchTimes, actor: string | null): Promise<{ row: SessionRow | null; made: boolean }> {
  const read = async () => must(await db.from("clinic_sessions").select("*").eq("date", date).eq("kind", KIND[batch]).contains("cohort_ids", [cohortId]), [] as SessionRow[]);
  const pick = (rows: SessionRow[]) => ({ row: rows.find((s) => s.status === "scheduled") ?? null, made: false });
  const rows = await read();
  if (rows.length) return pick(rows);
  const make = async (id: string) =>
    db
      .from("clinic_sessions")
      .insert({ id, cohort_ids: [cohortId], slot_id: null, date, start_time: times[batch].start, end_time: times[batch].end, kind: KIND[batch], title: TITLE[batch], place: null, online_link: null, compulsory: false, status: "scheduled", origin: "one_off", note: null, moved_from: null, created_by: actor })
      .select("*")
      .single();
  let r = await make(fixedId("opd-session", cohortId, date, batch));
  if (r.error?.code === "23505") {
    const now = await read();
    if (now.length) return pick(now);
    // That id is a session an admin moved to another date: this day gets its own.
    r = await make(crypto.randomUUID());
  }
  return { row: must(r, null as SessionRow | null), made: true };
}

/** A session for every one of these days, each day and time of day once. Answers how many this call made. */
export async function ensureOpdSessions(db: Db, cohortId: string, days: readonly { date: string; batch: ClinicBatch }[], times: ClinicBatchTimes, actor: string | null): Promise<number> {
  let made = 0;
  for (const k of [...new Set(days.map((d) => `${d.date}|${d.batch}`))].sort()) {
    const [date, batch] = k.split("|") as [string, ClinicBatch];
    if ((await ensureOpdSession(db, cohortId, date, batch, times, actor)).made) made++;
  }
  return made;
}

/** Takes away a session `ensureOpdSession` made, only while nobody is marked on it and nothing asks about it. */
export async function dropUnusedSession(db: Db, id: string): Promise<boolean> {
  const some = async (table: string, find: (q: ReturnType<ReturnType<Db["from"]>["select"]>) => PromiseLike<{ data: unknown; error: { code?: string; message?: string } | null }>) => {
    const r = await find(db.from(table).select("id"));
    // Unreadable: kept, to be safe (a table that does not exist yet holds nothing).
    if (r.error) return !/PGRST205|42P01/.test(r.error.code ?? "");
    return ((r.data as unknown[] | null) ?? []).length > 0;
  };
  if (await some("clinic_attendance", (q) => q.eq("session_id", id).limit(1))) return false;
  if (await some("clinic_leave_requests", (q) => q.contains("session_ids", [id]).limit(1))) return false;
  if (await some("clinic_online_requests", (q) => q.eq("session_id", id).limit(1))) return false;
  must(await db.from("clinic_sessions").delete().eq("id", id), null);
  return true;
}
