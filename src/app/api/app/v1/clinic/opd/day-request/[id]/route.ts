import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { withdrawDay } from "@/lib/clinic/day-requests";
import type { ClinicMyTeam } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** DELETE /api/app/v1/clinic/opd/day-request/:id: withdraw my waiting or approved request. */
export const DELETE = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, limitWrite }): Promise<ClinicMyTeam> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return withdrawDay(clinicDb(), user.profile.id, params.id, Date.now());
});
