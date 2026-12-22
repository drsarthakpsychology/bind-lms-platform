import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { removeExtra } from "@/lib/clinic/admin";
import type { ClinicQuotaRow } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** DELETE /api/app/v1/clinic/admin/opd/case-extras/:id: take extra cases away again (given with POST /clinic/admin/opd/extras). The base stays. */
export const DELETE = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, limitWrite }): Promise<ClinicQuotaRow> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found", "Those extra cases were not found.");
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return removeExtra(clinicDb(), params.id, Date.now());
});
