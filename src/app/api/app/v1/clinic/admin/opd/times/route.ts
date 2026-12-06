import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { timesSchema } from "@/lib/clinic/team-schemas";
import { saveTimes } from "@/lib/clinic/teams";
import type { ClinicBatchTimes } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** PUT /api/app/v1/clinic/admin/opd/times { cohortId, times }: the clock times of morning and evening. */
export const PUT = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<ClinicBatchTimes> => {
  const b = await body(timesSchema, 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return saveTimes(clinicDb(), b, user.profile.id, Date.now());
});
