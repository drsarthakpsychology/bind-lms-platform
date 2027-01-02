import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { undoCancelled, cancelUndoSchema } from "@/lib/clinic/free-seats";
import type { CancelledUndoResult } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** POST { cohortId, undoId }: the days as they were before Confirm. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, body, limitWrite }): Promise<CancelledUndoResult> => {
  const b = await body(cancelUndoSchema, 4096);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 60);
  return undoCancelled(clinicDb(), b, user.profile.id, Date.now());
});
