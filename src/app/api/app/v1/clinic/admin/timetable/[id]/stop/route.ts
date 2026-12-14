import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid, stopRepeatSchema } from "@/lib/clinic/schemas";
import { stopRepeating } from "@/lib/clinic/admin";
import type { ClinicStopRepeatResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/timetable/:id/stop { dryRun? }: end a weekly slot, remove its future sessions nobody has a mark on. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<ClinicStopRepeatResult> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(stopRepeatSchema, 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return stopRepeating(clinicDb(), params.id, b, user.profile.id, Date.now());
});
