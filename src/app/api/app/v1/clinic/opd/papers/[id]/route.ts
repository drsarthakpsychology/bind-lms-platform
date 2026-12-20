import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { removeMyPaper } from "@/lib/clinic/papers/docs";
import { paperStore } from "@/lib/clinic/papers/storage";
import type { ClinicOpdCase } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** DELETE /api/app/v1/clinic/opd/papers/:id : take back my own paper before anyone opens it (a wrong file). Answers the case. */
export const DELETE = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, limitWrite }): Promise<ClinicOpdCase> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found", "That paper was not found.");
  await limitWrite(`app:clinic-papers:${user.profile.id}`, 30);
  return removeMyPaper(clinicDb(), paperStore(), user.profile.id, params.id, Date.now());
});
