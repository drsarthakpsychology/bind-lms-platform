import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { extraDecideSchema } from "@/lib/clinic/extras-schemas";
import { decideExtra } from "@/lib/clinic/extras";
import type { ClinicOpdExtrasView } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/opd/extras/:id/decide { userId, decision: accept | decline }: accept or decline a student's interest. */
export const POST = appRoute<{ id: string }>({ auth: "admin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<ClinicOpdExtrasView> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(extraDecideSchema, 4096);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return decideExtra(clinicDb(), { id: user.profile.id, role: user.profile.role }, params.id, b, user.profile.id, Date.now());
});
