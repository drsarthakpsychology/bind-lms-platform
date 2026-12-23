import "server-only";
import { z } from "zod";
import { ApiFail } from "@/lib/app-api/respond";
import { assertSandbox, must, requireCohort, type Db } from "./data";

/**
 * How much attendance a certificate needs, in percent: a setting of each batch the admin changes
 * (owner, 23 Dec 2026). Kept in clinic_opd_settings.attendance_min
 * (supabase/migrations_pending/2026_12_23_attendance_min.sql); 80 before that is run, and for a
 * batch with nothing saved. Everything that warns about attendance reads it from here.
 */
export const DEFAULT_ATTENDANCE_MIN = 80;
export const ATTENDANCE_MIN_NOT_READY = "Changing this starts once the attendance database update is run. Until then it is 80%.";

export const attendanceMinSchema = z.object({ cohortId: z.string().uuid(), min: z.number().int().min(0).max(100) }).strict();

/** The number in a settings row, or 80. */
export function minOf(row: { attendance_min?: unknown } | null | undefined): number {
  const n = row?.attendance_min;
  return typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= 100 ? n : DEFAULT_ATTENDANCE_MIN;
}

/** Super Admin only (the caller checks). */
export async function setAttendanceMin(db: Db, body: z.infer<typeof attendanceMinSchema>, actor: string, now: number): Promise<{ min: number }> {
  const cohortId = await requireCohort(db, body.cohortId);
  await assertSandbox([cohortId]);
  const r = await db.from("clinic_opd_settings").upsert({ cohort_id: cohortId, attendance_min: body.min, updated_by: actor, updated_at: new Date(now).toISOString() }, { onConflict: "cohort_id" });
  if (r.error && (r.error.code === "42703" || r.error.code === "PGRST204" || /attendance_min/.test(r.error.message ?? ""))) throw new ApiFail("unavailable", ATTENDANCE_MIN_NOT_READY);
  must(r, null);
  return { min: body.min };
}
