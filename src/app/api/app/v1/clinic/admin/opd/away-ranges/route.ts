import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { adminAwayRangeSchema } from "@/lib/clinic/engine/schemas";
import { addAwayRange } from "@/lib/clinic/engine/ops";
import type { ClinicOpdAdminAwayRangeResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST { cohortId, userId, from, to, status?, reason? }: add a stretch of days away for a student (any length, approved unless said). Also the Undo of a remove. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, body, limitWrite }): Promise<ClinicOpdAdminAwayRangeResult> => {
  const b = await body(adminAwayRangeSchema, 2 * 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return addAwayRange(clinicDb(), user.profile, b, Date.now());
});
