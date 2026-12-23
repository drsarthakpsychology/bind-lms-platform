import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { refusedInApp } from "@/lib/app-api/patient";
import { isUuid } from "@/lib/clinic/schemas";
import { paperStore } from "@/lib/clinic/papers/storage";
import { sendVisit, visitSendSchema } from "@/lib/clinic/visit-cases";
import type { ClinicVisitCase } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/opd/visits/:assignmentId/send: the number of cases and the PDF, together. Sending it again is safe. */
export const POST = appRoute<{ assignmentId: string }>({ auth: "bearer" }, async ({ user, params, body, limitWrite }): Promise<ClinicVisitCase> => {
  if (!isUuid(params.assignmentId)) throw new ApiFail("not_found", "That OPD day was not found.");
  const b = await body(visitSendSchema, 4096);
  await limitWrite(`app:clinic-papers:${user.profile.id}`, 30);
  return sendVisit(clinicDb(), paperStore(), user.profile.id, params.assignmentId, b, Date.now()).catch(refusedInApp);
});
