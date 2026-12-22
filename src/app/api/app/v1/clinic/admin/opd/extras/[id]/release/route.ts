import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { extraReleaseSchema } from "@/lib/clinic/extras-schemas";
import { releaseExtra } from "@/lib/clinic/extras";
import type { ClinicOpdExtrasView } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/opd/extras/:id/release { assignmentId }: take an extra day back. */
export const POST = appRoute<{ id: string }>({ auth: "admin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<ClinicOpdExtrasView> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(extraReleaseSchema, 4096);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return releaseExtra(clinicDb(), { id: user.profile.id, role: user.profile.role }, params.id, b, user.profile.id);
});
