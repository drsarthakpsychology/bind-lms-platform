import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { caseCorrectSchema, correctCase, staffCan } from "@/lib/clinic/papers/records";
import { oneCase, withoutPaperDetails } from "@/lib/clinic/papers/docs";
import type { ClinicOpdCase } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** PATCH /api/app/v1/clinic/admin/opd/cases/:id { date?, label?, remarks?, verified?, void?, reason? }: correct one case (audited). Staff permission "opd.cases". */
export const PATCH = appRoute<{ id: string }>({ auth: "admin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<ClinicOpdCase> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found", "That case was not found.");
  const b = await body(caseCorrectSchema, 4096);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  const db = clinicDb();
  const rec = await correctCase(db, user.profile, params.id, b, Date.now());
  const c = await oneCase(db, rec, Date.now());
  return (await staffCan(db, user.profile, "opd.papers.review", rec.cohort_id)) ? c : withoutPaperDetails(c);
});
