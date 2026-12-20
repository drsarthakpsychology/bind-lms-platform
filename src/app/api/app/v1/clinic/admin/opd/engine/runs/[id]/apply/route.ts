import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { applyRun } from "@/lib/clinic/engine/ops";
import type { ClinicOpdRun } from "@/lib/app-api/contract";

export const runtime = "nodejs";
export const maxDuration = 60;

/** POST: Apply a waiting proposal (Show me first). Refused when the days changed since it was made. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, limitWrite }): Promise<ClinicOpdRun> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  await limitWrite(`app:clinic-opd-run:${user.profile.id}`, 10);
  return applyRun(clinicDb(), user.profile, params.id, Date.now());
});
