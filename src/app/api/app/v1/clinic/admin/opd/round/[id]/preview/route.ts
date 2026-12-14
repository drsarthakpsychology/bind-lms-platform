import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { previewEditSchema } from "@/lib/clinic/round-schemas";
import { editPreview, previewOf } from "@/lib/clinic/rounds";
import type { ClinicRoundPreview } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/round/:id/preview: the draft (or published) schedule with its fairness numbers and problems. */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ params }): Promise<ClinicRoundPreview> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  return previewOf(clinicDb(), params.id, Date.now());
});

/** PATCH { action: move | lead | swapLead | visit | discard, ... }: one change by hand to the draft. */
export const PATCH = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<ClinicRoundPreview> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(previewEditSchema, 2048);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return editPreview(clinicDb(), params.id, b, user.profile.id, Date.now());
});
