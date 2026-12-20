import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { discardRun } from "@/lib/clinic/engine/ops";
import type { ClinicOpdRun } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST: Discard a waiting proposal. Nothing is written. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, limitWrite }): Promise<ClinicOpdRun> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return discardRun(clinicDb(), user.profile, params.id, Date.now());
});
