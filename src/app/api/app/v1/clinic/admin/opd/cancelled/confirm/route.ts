import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { confirmCancelled, confirmSchema } from "@/lib/clinic/free-seats";
import type { CancelledConfirmResult } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** POST { cohortId, sessionId, picks }: the new days, all of them or nothing. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, body, limitWrite }): Promise<CancelledConfirmResult> => {
  const b = await body(confirmSchema, 8192);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 60);
  return confirmCancelled(clinicDb(), b, user.profile.id, Date.now());
});
