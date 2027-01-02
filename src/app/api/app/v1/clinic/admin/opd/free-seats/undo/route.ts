import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { undoFreeSeat, seatUndoSchema } from "@/lib/clinic/free-seats";
import type { FreeSeats } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** POST { cohortId, undo }: takes a given seat back. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, body, limitWrite }): Promise<FreeSeats> => {
  const b = await body(seatUndoSchema, 8192);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 60);
  return undoFreeSeat(clinicDb(), b, user.profile.id, Date.now());
});
