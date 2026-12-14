import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { roundPatchSchema } from "@/lib/clinic/round-schemas";
import { patchRound } from "@/lib/clinic/rounds";
import type { ClinicRoundAdmin } from "@/lib/app-api/contract";

// 128 KB: room for a pasted list of a thousand emails or more.
export const runtime = "nodejs";

/** PATCH /api/app/v1/clinic/admin/opd/round/:id { action: close | reopen | extend | cancel | leads | pref, ... } */
export const PATCH = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<ClinicRoundAdmin> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(roundPatchSchema, 128 * 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return patchRound(clinicDb(), params.id, b, user.profile.id, Date.now());
});
