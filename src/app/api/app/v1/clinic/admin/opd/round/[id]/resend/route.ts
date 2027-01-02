import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { resendSchedule } from "@/lib/clinic/rounds";
import type { ClinicRemindResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/opd/round/:id/resend: the published schedule notice again, on demand. No schedule change. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, params, limitWrite }): Promise<ClinicRemindResult> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  await limitWrite(`app:clinic-remind:${user.profile.id}`, 6);
  return resendSchedule(clinicDb(), params.id, user.profile.id, Date.now());
});
