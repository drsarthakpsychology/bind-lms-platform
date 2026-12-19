import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { caseLogSchema } from "@/lib/clinic/schemas";
import { submitCaseLog } from "@/lib/clinic/student";
import type { ClinicVisit } from "@/lib/app-api/contract";
import { once } from "@/lib/idempotency";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/opd/logs { assignmentId, cases, absent?, note? }: the day's case log. */
export const POST = appRoute({ auth: "bearer" }, async ({ req, user, body, limitWrite }): Promise<ClinicVisit> => {
  const b = await body(caseLogSchema, 2048);
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  // Header only: `Idempotency-Key`. A repeat of the same send answers the first saved visit.
  return once({ req, userId: user.profile.id, scope: "clinic-case-log", input: b }, () => submitCaseLog(clinicDb(), user.profile.id, b, Date.now()));
});
