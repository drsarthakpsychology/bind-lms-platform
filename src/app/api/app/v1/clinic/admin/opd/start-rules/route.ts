import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { startRulesSchema } from "@/lib/clinic/engine/schemas";
import { setStartRules } from "@/lib/clinic/engine/ops";
import type { ClinicOpdRules } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** PUT { cohortId, rules: [{ durationKey, startDate | null }] }: the OPD start date per internship length. */
export const PUT = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<ClinicOpdRules> => {
  const b = await body(startRulesSchema, 4 * 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return setStartRules(clinicDb(), user.profile, b, Date.now());
});
