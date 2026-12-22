import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { extraAllocateSchema } from "@/lib/clinic/extras-schemas";
import { allocateExtra } from "@/lib/clinic/extras";
import type { ClinicOpdExtrasView } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/opd/extras/:id/allocate { userId, date, batch }: write one extra day. */
export const POST = appRoute<{ id: string }>({ auth: "admin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<ClinicOpdExtrasView> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(extraAllocateSchema, 4096);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return allocateExtra(clinicDb(), { id: user.profile.id, role: user.profile.role }, params.id, b, user.profile.id);
});
