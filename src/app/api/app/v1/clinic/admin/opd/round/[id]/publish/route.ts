import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { publishSchema } from "@/lib/clinic/round-schemas";
import { publishRound } from "@/lib/clinic/rounds";
import type { ClinicRoundPublishResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/opd/round/:id/publish { notify? }: write the teams and OPD days; each student is told once. A second press does nothing. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, params, body, limitWrite }): Promise<ClinicRoundPublishResult> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(publishSchema, 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return publishRound(clinicDb(), params.id, b, user.profile.id, Date.now());
});
