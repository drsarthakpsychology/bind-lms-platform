import type { CallResult } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { cancelMyCall } from "@/lib/calls/store";
import { clinicDb } from "@/lib/clinic/db";
import { isUuid } from "@/lib/clinic/schemas";

export const runtime = "nodejs";

/** DELETE /api/app/v1/me/calls/:id: cancel my call, until it starts. */
export const DELETE = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, limitWrite }): Promise<CallResult> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  await limitWrite(`calls:${user.profile.id}`, 20);
  return cancelMyCall(clinicDb(), user.profile.id, params.id, Date.now());
});
