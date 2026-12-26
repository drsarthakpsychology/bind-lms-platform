import "server-only";
import { ApiFail } from "@/lib/app-api/respond";
import type { Db } from "./data";
import type { AttendanceRow } from "./types";

export type Mark = AttendanceRow & { on_time?: boolean | null; on_time_by?: string | null; on_time_at?: string | null; updated_at?: string | null };
type Write = { error: { code?: string; message?: string } | null };

/**
 * Copies of OPD marks about to be replaced or taken back (table clinic_attendance_removed), saved
 * FIRST: when a copy cannot be saved nothing is replaced and the admin is told. `stamp` is the
 * action's own moment; Undo finds what the action replaced by it.
 */
export async function keepOldMarks(db: Db, rows: readonly Mark[], why: string, stamp: string): Promise<void> {
  if (!rows.length) return;
  const copies = rows.map((e) => ({
    id: e.id, session_id: e.session_id, user_id: e.user_id, in_at: e.in_at, out_at: e.out_at, in_method: e.in_method, out_method: e.out_method, note: e.note, marked_by: e.marked_by,
    updated_at: e.updated_at ?? stamp, in_attempt: e.in_attempt ?? null, out_attempt: e.out_attempt ?? null, on_time: e.on_time ?? false, on_time_by: e.on_time_by ?? null, on_time_at: e.on_time_at ?? null,
    removed_at: stamp, why,
  }));
  const r = await Promise.resolve(db.from("clinic_attendance_removed").insert(copies) as PromiseLike<Write>).catch((e: unknown) => ({ error: { message: e instanceof Error ? e.message : String(e) } }) as Write);
  if (!r.error) return;
  console.error("opd mark history not saved:", r.error.code, r.error.message);
  throw new ApiFail("server_error", "The earlier mark could not be kept, so nothing was changed. Try again.");
}

/** The patch that gives row `e` back exactly what copy `o` held (only the columns this database has). */
export const backTo = (o: Mark, e: Mark): Record<string, unknown> => ({
  in_at: o.in_at, out_at: o.out_at, in_method: o.in_method, out_method: o.out_method, note: o.note, marked_by: o.marked_by, updated_at: o.updated_at,
  ...("in_attempt" in e ? { in_attempt: o.in_attempt ?? null, out_attempt: o.out_attempt ?? null } : {}),
  ...("on_time" in e ? { on_time: o.on_time ?? false, on_time_by: o.on_time_by ?? null, on_time_at: o.on_time_at ?? null } : {}),
});
