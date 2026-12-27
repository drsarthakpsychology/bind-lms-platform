import type { ClinicSeriesResult } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { changeSeries } from "@/lib/clinic/admin";
import { clinicDb } from "@/lib/clinic/db";
import { isUuid, sessionPatchSchema } from "@/lib/clinic/schemas";

export const runtime = "nodejs";
// A year of weeks is changed in one press.
export const maxDuration = 60;

/** POST /api/app/v1/clinic/admin/sessions/:id/series: this and all coming ones, with one notice. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<ClinicSeriesResult> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(sessionPatchSchema, 8192);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return changeSeries(clinicDb(), params.id, b, user.profile.id, Date.now());
});
