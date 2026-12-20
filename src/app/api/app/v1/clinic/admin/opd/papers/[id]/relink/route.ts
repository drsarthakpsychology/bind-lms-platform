import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { relinkPaper, relinkSchema } from "@/lib/clinic/papers/review";
import type { ClinicOpdAdminPaper } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/opd/papers/:id/relink { caseId, reason? }: move a paper to another case of the same student. Staff permission "opd.papers.review". */
export const POST = appRoute<{ id: string }>({ auth: "admin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<ClinicOpdAdminPaper> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found", "That paper was not found.");
  const b = await body(relinkSchema, 2048);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return relinkPaper(clinicDb(), user.profile, params.id, b, Date.now());
});
