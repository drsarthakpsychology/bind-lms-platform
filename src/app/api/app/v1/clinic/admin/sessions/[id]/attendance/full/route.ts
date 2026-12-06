import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { onTimeAllSchema } from "@/lib/clinic/tracking-schemas";
import { giveFullAttendance } from "@/lib/clinic/tracking-admin";
import type { ClinicBulkMarkResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/sessions/:id/attendance/full { scope: checked_in | expected }: in, out and on time where missing. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<ClinicBulkMarkResult> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(onTimeAllSchema, 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return giveFullAttendance(clinicDb(), params.id, b, user.profile.id, Date.now());
});
