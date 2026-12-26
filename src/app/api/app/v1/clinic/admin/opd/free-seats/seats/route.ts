import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { setSessionSeats, sessionSeatsSchema } from "@/lib/clinic/free-seats";
import type { FreeSeats } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** PUT { cohortId, date, batch, seats }: seats of one session. Null: the number of the batch again. */
export const PUT = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<FreeSeats> => {
  const b = await body(sessionSeatsSchema, 4096);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 60);
  return setSessionSeats(clinicDb(), b, user.profile.id, Date.now());
});
