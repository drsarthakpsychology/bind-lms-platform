import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid, manualMarkSchema } from "@/lib/clinic/schemas";
import { isOpdKind } from "@/lib/clinic/scannable";
import { mayApprove } from "@/lib/clinic/papers/records";
import { liveAttendance, manualMark } from "@/lib/clinic/admin";
import { withSteps } from "@/lib/clinic/session-steps";
import { liveDay } from "@/lib/clinic/session-leave";
import type { ClinicLiveAttendance } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/sessions/:id/attendance: who is in, out, late, missing, on leave. */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ user, params }): Promise<ClinicLiveAttendance> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const now = Date.now();
  const live = await withSteps(clinicDb(), await liveAttendance(clinicDb(), params.id, now), now);
  // What students tapped stands beside the marks, never inside them. The list never fails because of it.
  const life = await liveDay(clinicDb(), live, now).catch(() => undefined);
  const answer = life ? { ...live, life } : live;
  return isOpdKind(live.session.kind) ? { ...answer, canApprove: await mayApprove(clinicDb(), user.profile, live.session.cohortIds) } : answer;
});

/** POST /api/app/v1/clinic/admin/sessions/:id/attendance { userId, direction, at?, note? }: mark by hand. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<ClinicLiveAttendance> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(manualMarkSchema, 2048);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return manualMark(clinicDb(), params.id, b, user.profile.id, Date.now());
});
