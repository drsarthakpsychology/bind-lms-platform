import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { awayRangeSchema } from "@/lib/clinic/engine/schemas";
import { addMyRange } from "@/lib/clinic/engine/away-ranges";
import type { ClinicOpdAwayRangeResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/**
 * POST { cohortId?, from, to, reason? }: a stretch of OPD days I cannot come (a week, a month).
 * Up to 31 days is used at once; longer is saved as waiting for the admin. Answers the stretch and my plan card.
 */
export const POST = appRoute({ auth: "bearer" }, async ({ user, body, limitWrite }): Promise<ClinicOpdAwayRangeResult> => {
  const b = await body(awayRangeSchema, 2 * 1024);
  await limitWrite(`app:clinic-opd:${user.profile.id}`, 30);
  return addMyRange(clinicDb(), user.profile.id, b, Date.now());
});
