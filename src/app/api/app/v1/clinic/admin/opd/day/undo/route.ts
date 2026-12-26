import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { adminDayUndoSchema, adminUndoTap } from "@/lib/clinic/day-life";
import type { ClinicAdminDayUndoResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST { cohortId, userId, date, what: reached | left | late }: take a student's tap back, also after their 30 minutes. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<ClinicAdminDayUndoResult> => {
  const b = await body(adminDayUndoSchema, 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return adminUndoTap(clinicDb(), b, Date.now());
});
