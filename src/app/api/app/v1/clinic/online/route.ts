import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { onlineRequestSchema } from "@/lib/clinic/online-schemas";
import { getMyOnline, requestOnline } from "@/lib/clinic/online-store";
import type { ClinicMyOnline, ClinicOnlineRequestResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/online?cohort=: in-person classes I may ask online attendance for, and my requests. */
export const GET = appRoute({ auth: "bearer" }, async ({ user, query }): Promise<ClinicMyOnline> => getMyOnline(clinicDb(), user.profile.id, idOrNull(query.get("cohort")), Date.now()));

/** POST /api/app/v1/clinic/online { sessionIds, reason?, clientId? }: "I will watch the recording" for one or more classes. */
export const POST = appRoute({ auth: "bearer" }, async ({ user, body, limitWrite }): Promise<ClinicOnlineRequestResult> => {
  const b = await body(onlineRequestSchema, 8192);
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return requestOnline(clinicDb(), user.profile.id, b, Date.now());
});
