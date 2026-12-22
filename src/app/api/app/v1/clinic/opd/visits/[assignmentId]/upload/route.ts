import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { paperStore } from "@/lib/clinic/papers/storage";
import { startVisitUpload, visitUploadSchema } from "@/lib/clinic/visit-cases";
import type { ClinicOpdPaperUpload } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/opd/visits/:assignmentId/upload: a private place for the PDF; then PUT the file and call send. */
export const POST = appRoute<{ assignmentId: string }>({ auth: "bearer" }, async ({ user, params, body, limitWrite }): Promise<ClinicOpdPaperUpload> => {
  if (!isUuid(params.assignmentId)) throw new ApiFail("not_found", "That OPD day was not found.");
  const b = await body(visitUploadSchema, 4096);
  await limitWrite(`app:clinic-papers:${user.profile.id}`, 30);
  return startVisitUpload(clinicDb(), paperStore(), user.profile.id, params.assignmentId, b, Date.now());
});
