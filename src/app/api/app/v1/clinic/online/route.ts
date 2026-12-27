import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { onlineRequestSchema } from "@/lib/clinic/online-schemas";
import { getMyOnline, requestOnline } from "@/lib/clinic/online-store";
import type { ClinicMyOnline, ClinicOnlineRequestResult } from "@/lib/app-api/contract";
import { once } from "@/lib/idempotency";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/online?cohort=: in-person classes I may ask online attendance for, and my requests. */
export const GET = appRoute({ auth: "bearer" }, async ({ user, query }): Promise<ClinicMyOnline> => getMyOnline(clinicDb(), user.profile.id, idOrNull(query.get("cohort")), Date.now()));

/** POST /api/app/v1/clinic/online { sessionIds, reason?, clientId? }: "I will watch the recording" for one or more classes. */
export const POST = appRoute({ auth: "bearer" }, async ({ req, user, body, limitWrite }): Promise<ClinicOnlineRequestResult> => {
  const b = await body(onlineRequestSchema, 8192);
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  // The form's own name first: Try again keeps it, and a request withdrawn meanwhile is not asked for again.
  return once({ req: b.clientId ? null : req, key: b.clientId, userId: user.profile.id, scope: "clinic-online", input: b }, () => requestOnline(clinicDb(), user.profile.id, b, Date.now()));
});
