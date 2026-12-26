import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { leaveInfo, leaveSession, leaveSessionSchema } from "@/lib/clinic/session-leave";
import type { ClinicLeaveInfo, ClinicLeaveSessionResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/sessions/:id/leave: may I leave now, and do I need a reason? */
export const GET = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params }): Promise<ClinicLeaveInfo> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  return leaveInfo(clinicDb(), user.profile.id, params.id, Date.now());
});

/** POST { attemptId, reason?, tappedAt? }: leave a class I am IN, without a code. */
export const POST = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, body, limitWrite }): Promise<ClinicLeaveSessionResult> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(leaveSessionSchema, 2048);
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return leaveSession(clinicDb(), user.profile.id, params.id, b, Date.now());
});
