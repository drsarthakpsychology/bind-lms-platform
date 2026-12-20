import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { idOrNull, isUuid } from "@/lib/clinic/schemas";
import { adminAwayRangePatchSchema } from "@/lib/clinic/engine/schemas";
import { patchAwayRange, removeAwayRange } from "@/lib/clinic/engine/ops";
import type { ClinicOpdAdminAwayRangeResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

const NOT_FOUND = "That stretch of days away was not found. Reload and try again.";

/** PATCH { cohortId, from?, to?, status?, reason? }: change the dates, approve or decline (an admin override). */
export const PATCH = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<ClinicOpdAdminAwayRangeResult> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found", NOT_FOUND);
  const b = await body(adminAwayRangePatchSchema, 2 * 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return patchAwayRange(clinicDb(), user.profile, params.id, b, Date.now());
});

/** DELETE ?cohort=: remove a stretch. Answers it, so POST /clinic/admin/opd/away-ranges can put it back (Undo). */
export const DELETE = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, query, limitWrite }): Promise<ClinicOpdAdminAwayRangeResult> => {
  const cohort = idOrNull(query.get("cohort"));
  if (!isUuid(params.id) || !cohort) throw new ApiFail("not_found", NOT_FOUND);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return removeAwayRange(clinicDb(), user.profile, params.id, cohort, Date.now());
});
