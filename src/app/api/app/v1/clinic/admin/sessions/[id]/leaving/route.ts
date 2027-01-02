import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { decideLeaving, leavingDecisionSchema } from "@/lib/clinic/session-leave";
import type { ClinicLeavingDecisionResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST { userId, decision: fine | left_early | absent, note? }: what a student's leaving counts as. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, params, body, limitWrite }): Promise<ClinicLeavingDecisionResult> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(leavingDecisionSchema, 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return decideLeaving(clinicDb(), params.id, b, user.profile.id, Date.now());
});
