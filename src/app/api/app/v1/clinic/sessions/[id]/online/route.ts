import type { ClinicOnlineInfo } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { clinicDb } from "@/lib/clinic/db";
import { isUuid } from "@/lib/clinic/schemas";
import { onlineBodySchema, onlineInfo, onlineTap } from "@/lib/clinic/session-online";

export const runtime = "nodejs";

/** GET: the link of this class, and whether I am in. */
export const GET = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params }): Promise<ClinicOnlineInfo> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  return onlineInfo(clinicDb(), user.profile.id, params.id, Date.now());
});

/** POST { action: join | leave, attemptId, code? | token? }: only the code marks IN or OUT; opening the link is just written down. */
export const POST = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, body, limitWrite }): Promise<ClinicOnlineInfo> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(onlineBodySchema, 1024);
  // The same limit as scanning: a code cannot be guessed by trying.
  await limitWrite(`app:clinic-scan:${user.profile.id}`, 12);
  return onlineTap(clinicDb(), user.profile.id, params.id, b, Date.now());
});
