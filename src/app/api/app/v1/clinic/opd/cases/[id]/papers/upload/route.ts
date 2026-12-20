import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { startUpload, uploadSchema } from "@/lib/clinic/papers/docs";
import { paperStore } from "@/lib/clinic/papers/storage";
import type { ClinicOpdPaperUpload } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/**
 * POST /api/app/v1/clinic/opd/cases/:id/papers/upload { kind, clientId, bytes, name? }:
 * a short-lived private place to send one PDF (PUT with the headers given). The same clientId
 * on a retry gives the same paper. Then POST /clinic/opd/papers/:paperId/done.
 */
export const POST = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, body, limitWrite }): Promise<ClinicOpdPaperUpload> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found", "That case was not found.");
  const b = await body(uploadSchema, 2048);
  await limitWrite(`app:clinic-papers:${user.profile.id}`, 30);
  return startUpload(clinicDb(), paperStore(), user.profile.id, params.id, b, Date.now());
});
