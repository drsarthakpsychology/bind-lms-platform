import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { liveEditSchema } from "@/lib/clinic/round-schemas";
import { liveEdit } from "@/lib/clinic/rounds";
import type { ClinicRoundPreview } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** PATCH /api/app/v1/clinic/admin/opd/round/:id/live { action: move | lead | visit | add | remove | chatLink, ..., notify? }: a change to the published schedule. */
export const PATCH = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, params, body, limitWrite }): Promise<ClinicRoundPreview> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(liveEditSchema, 2048);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return liveEdit(clinicDb(), params.id, b, user.profile.id, Date.now());
});
