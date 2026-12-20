import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { getToday } from "@/lib/clinic/student";
import { myOpdPlan, todayOpdPlan } from "@/lib/clinic/engine/students";
import type { ClinicToday, ClinicTodayOpdPlanFields } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/**
 * GET /api/app/v1/clinic/today: today's sessions, my OPD day, leaves left, logs due, plus `opdPlan`
 * (next planned day, cases, papers) once OPD planning is set up. Left out when it cannot be read.
 */
export const GET = appRoute({ auth: "bearer" }, async ({ user, query }): Promise<ClinicToday & ClinicTodayOpdPlanFields> => {
  const cohort = idOrNull(query.get("cohort"));
  const now = Date.now();
  const [today, plan] = await Promise.all([getToday(clinicDb(), user.profile.id, cohort, now), myOpdPlan(clinicDb(), user.profile.id, cohort, now).catch(() => null)]);
  const opdPlan = todayOpdPlan(plan);
  return opdPlan ? { ...today, opdPlan } : today;
});
