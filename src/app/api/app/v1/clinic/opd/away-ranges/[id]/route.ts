import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { removeMyRange } from "@/lib/clinic/engine/away-ranges";
import type { ClinicOpdAwayRangeResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** DELETE: take back my stretch while it waits for the admin or before it starts. Answers my plan card. */
export const DELETE = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, limitWrite }): Promise<ClinicOpdAwayRangeResult> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found", "That stretch of days away was not found. Reload and try again.");
  await limitWrite(`app:clinic-opd:${user.profile.id}`, 30);
  return removeMyRange(clinicDb(), user.profile.id, params.id, Date.now());
});
