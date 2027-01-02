import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { adminDayReachedSchema, adminReached } from "@/lib/clinic/day-life";
import type { ClinicAdminDayUndoResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST { cohortId, userId, date }: an admin says that a student is at the OPD, today only. Information, never attendance. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<ClinicAdminDayUndoResult> => {
  const b = await body(adminDayReachedSchema, 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return adminReached(clinicDb(), b, user.profile.id, Date.now());
});
