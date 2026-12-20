import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { loadBundle, myVisits } from "@/lib/clinic/data";
import { localDate } from "@/lib/clinic/time";
import { caseLogCorrectSchema, correctCaseLog } from "@/lib/clinic/papers/records";
import type { ClinicVisit } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** PATCH /api/app/v1/clinic/admin/opd/case-logs/:assignmentId { cases, absent?, reason }: correct a visit's stated count (audited). Staff permission "opd.cases". */
export const PATCH = appRoute<{ assignmentId: string }>({ auth: "admin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<ClinicVisit> => {
  if (!isUuid(params.assignmentId)) throw new ApiFail("not_found", "That OPD day was not found.");
  const b = await body(caseLogCorrectSchema, 2048);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  const db = clinicDb();
  const now = Date.now();
  const r = await correctCaseLog(db, user.profile, params.assignmentId, b, now);
  const visit = myVisits(await loadBundle(db, r.cohortId, r.userId), r.userId, localDate(now)).find((v) => v.assignmentId === params.assignmentId);
  if (!visit) throw new ApiFail("not_found", "That OPD day was not found.");
  return visit;
});
