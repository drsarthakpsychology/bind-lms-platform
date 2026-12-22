import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { getMyOpd } from "@/lib/clinic/student";
import { myOpdPlan } from "@/lib/clinic/engine/students";
import type { ClinicMyOpd, ClinicMyOpdExtraFields, ClinicMyOpdPlanFields } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/**
 * GET /api/app/v1/clinic/opd: my batch, case quota and OPD days, plus `plan` (my planned days,
 * availability, cases and papers) once OPD planning is set up. `plan` is left out when it cannot
 * be read, so older answers stay exactly as they were.
 */
export const GET = appRoute({ auth: "bearer" }, async ({ user, query }): Promise<ClinicMyOpd & ClinicMyOpdPlanFields & ClinicMyOpdExtraFields> => {
  const cohort = idOrNull(query.get("cohort"));
  const now = Date.now();
  const [opd, plan] = await Promise.all([getMyOpd(clinicDb(), user.profile.id, cohort, now), myOpdPlan(clinicDb(), user.profile.id, cohort, now).catch(() => null)]);
  return plan ? { ...opd, plan } : opd;
});
