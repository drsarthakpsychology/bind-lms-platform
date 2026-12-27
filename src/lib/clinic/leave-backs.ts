import "server-only";
import type { ClinicLeaveBack } from "@/lib/app-api/contract";
import { tableMissing } from "@/lib/app-api/devices";
import type { Db } from "./data";

/**
 * Every Leave press that was taken back (undoLeave, ./session-leave.ts), kept
 * so that the admin reads it on the person's line. Nobody is notified.
 * Table clinic_leave_backs (2026_12_27_leave_backs.sql). Before that step
 * nothing is kept and nothing is shown; Leave and Undo work all the same.
 */
type Row = { session_id: string; user_id: string; left_at: string; back_at: string; attempt_id: string | null };
type Res<T> = { data: T | null; error: { code?: string; message?: string } | null };
const TABLE = "clinic_leave_backs";

const read = (r: Res<Row[]>): Row[] => {
  if (r.error && !tableMissing(r.error)) console.warn("leave backs not read:", r.error.code, r.error.message);
  return r.error ? [] : (r.data ?? []);
};

/** Never stops the Undo itself. */
export async function keepBack(db: Db, row: Row): Promise<void> {
  const { error } = (await db.from(TABLE).upsert(row, { onConflict: "session_id,user_id,left_at", ignoreDuplicates: true })) as Res<unknown>;
  if (error && !tableMissing(error)) console.warn("leave back not kept:", error.code, error.message);
}

/** This very press was taken back before, however often they pressed since. */
export async function wasTakenBack(db: Db, sessionId: string, userId: string, attemptId: string): Promise<boolean> {
  return read((await db.from(TABLE).select("*").eq("session_id", sessionId).eq("user_id", userId)) as Res<Row[]>).some((r) => r.attempt_id === attemptId);
}

/** Of one session, by person, the first one first. */
export async function backsOf(db: Db, sessionId: string): Promise<Map<string, ClinicLeaveBack[]>> {
  const out = new Map<string, ClinicLeaveBack[]>();
  for (const r of read((await db.from(TABLE).select("*").eq("session_id", sessionId).order("left_at")) as Res<Row[]>)) out.set(r.user_id, [...(out.get(r.user_id) ?? []), { left: new Date(r.left_at).toISOString(), back: new Date(r.back_at).toISOString() }]);
  return out;
}
