import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { roundMakeSchema } from "@/lib/clinic/round-schemas";
import { makeRound } from "@/lib/clinic/rounds";
import type { ClinicRoundPreview } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/opd/round/:id/make { ...ClinicRoundMakeBody }: make (or shuffle again) the draft schedule. Nothing live changes. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<ClinicRoundPreview> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(roundMakeSchema, 8192);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return makeRound(clinicDb(), params.id, b, user.profile.id, Date.now());
});
