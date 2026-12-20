import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { withdrawOnline } from "@/lib/clinic/online-store";
import type { ClinicOnlineWithdrawResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** DELETE /api/app/v1/clinic/online/:id: withdraw my request while it is still waiting. */
export const DELETE = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, limitWrite }): Promise<ClinicOnlineWithdrawResult> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return withdrawOnline(clinicDb(), user.profile.id, params.id);
});
