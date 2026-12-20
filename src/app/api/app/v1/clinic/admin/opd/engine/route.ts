import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { rulesSchema } from "@/lib/clinic/engine/schemas";
import { rules, setRules } from "@/lib/clinic/engine/ops";
import type { ClinicOpdRules } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/engine?cohort=: the planner mode and rules. */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<ClinicOpdRules> => rules(clinicDb(), idOrNull(query.get("cohort"))));

/** PATCH { cohortId, mode?, holdDays?, ... }: Super Admin only. */
export const PATCH = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<ClinicOpdRules> => {
  const b = await body(rulesSchema, 8 * 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return setRules(clinicDb(), user.profile, b, Date.now());
});
