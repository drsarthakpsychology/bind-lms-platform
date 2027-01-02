import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { noCaseSchema, sendNoCase, takeBackNoCase } from "@/lib/clinic/no-case";
import { isUuid } from "@/lib/clinic/schemas";
import type { ClinicVisitCase } from "@/lib/app-api/contract";

export const runtime = "nodejs";

const dayOf = (id: string) => {
  if (!isUuid(id)) throw new ApiFail("not_found", "That OPD day was not found.");
  return id;
};

/** POST /api/app/v1/clinic/opd/visits/:assignmentId/no-case { note? }: I went and saw no patient. Sending it again is safe. */
export const POST = appRoute<{ assignmentId: string }>({ auth: "bearer" }, async ({ user, params, body, limitWrite }): Promise<ClinicVisitCase> => {
  const day = dayOf(params.assignmentId);
  const b = await body(noCaseSchema, 2048);
  await limitWrite(`app:clinic-papers:${user.profile.id}`, 30);
  return sendNoCase(clinicDb(), user.profile.id, day, b, Date.now());
});

/** DELETE the same: taken back while it waits. */
export const DELETE = appRoute<{ assignmentId: string }>({ auth: "bearer" }, async ({ user, params, limitWrite }): Promise<ClinicVisitCase> => {
  const day = dayOf(params.assignmentId);
  await limitWrite(`app:clinic-papers:${user.profile.id}`, 30);
  return takeBackNoCase(clinicDb(), user.profile.id, day, Date.now());
});
