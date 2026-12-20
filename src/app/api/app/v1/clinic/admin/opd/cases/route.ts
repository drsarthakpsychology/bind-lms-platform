import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { once } from "@/lib/idempotency";
import { idOrNull } from "@/lib/clinic/schemas";
import { requireCohort } from "@/lib/clinic/data";
import { addOfflineCases, assertMember, offlineCasesSchema, requireStaff, staffCan } from "@/lib/clinic/papers/records";
import { studentCases, withoutPaperDetails } from "@/lib/clinic/papers/docs";
import type { ClinicMyOpdCases, ClinicOpdCase } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/cases?cohort=&student= : one student's cases and papers. Super Admin, or staff permission "opd.papers.review" for the cohort. */
export const GET = appRoute({ auth: "admin" }, async ({ user, query }): Promise<ClinicMyOpdCases> => {
  const db = clinicDb();
  const student = idOrNull(query.get("student"));
  if (!student) throw new ApiFail("bad_request", "Choose a student.");
  const cohortId = await requireCohort(db, idOrNull(query.get("cohort")));
  await requireStaff(db, user.profile, "opd.papers.review", cohortId);
  await assertMember(db, cohortId, student);
  return studentCases(db, cohortId, student, Date.now());
});

/**
 * POST /api/app/v1/clinic/admin/opd/cases { cohortId, userId, count | cases[], verified?, remarks?, reason?, clientId? }:
 * cases done offline. Staff permission "opd.cases" (the Super Admin always). Answers the new cases.
 */
export const POST = appRoute({ auth: "admin", sandbox: true }, async ({ req, user, body, limitWrite }): Promise<ClinicOpdCase[]> => {
  const b = await body(offlineCasesSchema, 32_768);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  const db = clinicDb();
  return once({ req, key: b.clientId, userId: user.profile.id, scope: "clinic-offline-cases", input: b }, async () => {
    const r = await addOfflineCases(db, user.profile, b, Date.now());
    const ids = new Set(r.ids);
    const cases = (await studentCases(db, r.cohortId, r.userId, Date.now())).cases.filter((c) => ids.has(c.id));
    // Paper details only for staff who may review papers.
    return (await staffCan(db, user.profile, "opd.papers.review", r.cohortId)) ? cases : cases.map(withoutPaperDetails);
  });
});
