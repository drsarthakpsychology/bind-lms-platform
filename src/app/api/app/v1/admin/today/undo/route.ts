import type { TodayUndoResult } from "@/lib/app-api/contract-today";
import { appRoute } from "@/lib/app-api/route";
import { clinicDb } from "@/lib/clinic/db";
import { todayUndoSchema, undoToday } from "@/lib/today/decide";

export const runtime = "nodejs";
export const maxDuration = 60;

/** POST /api/app/v1/admin/today/undo { id }: takes a decision back before the student is told. Only by the admin who made it. 409 once they were told. */
export const POST = appRoute({ auth: "admin", sandbox: true }, async ({ user, body, limitWrite }): Promise<TodayUndoResult> => {
  const b = await body(todayUndoSchema, 512);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 240);
  return undoToday(clinicDb(), user.profile, b.id, Date.now());
});
