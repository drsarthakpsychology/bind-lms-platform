import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { reviewPaper, reviewSchema } from "@/lib/clinic/papers/review";
import type { ClinicOpdAdminPaper } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/opd/papers/:id/review { decision: approve | changes | reject, note? }: the student is told in the app. Staff permission "opd.papers.review". */
export const POST = appRoute<{ id: string }>({ auth: "admin", sandbox: true, once: true }, async ({ user, params, body, limitWrite }): Promise<ClinicOpdAdminPaper> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found", "That paper was not found.");
  const b = await body(reviewSchema, 4096);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 240);
  return reviewPaper(clinicDb(), user.profile, params.id, b, Date.now());
});
