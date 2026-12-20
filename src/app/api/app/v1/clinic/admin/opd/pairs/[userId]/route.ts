import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { idOrNull, isUuid } from "@/lib/clinic/schemas";
import { removePair } from "@/lib/clinic/engine/ops";
import type { ClinicOpdPairResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** DELETE ?cohort=: unlink this student from their travel group. Answers the group as it was, so POST /clinic/admin/opd/pairs with its members is the Undo. */
export const DELETE = appRoute<{ userId: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, query, limitWrite }): Promise<ClinicOpdPairResult> => {
  const cohort = idOrNull(query.get("cohort"));
  if (!isUuid(params.userId) || !cohort) throw new ApiFail("not_found", "This student is not linked to anyone. Reload and try again.");
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return removePair(clinicDb(), user.profile, cohort, params.userId, Date.now());
});
