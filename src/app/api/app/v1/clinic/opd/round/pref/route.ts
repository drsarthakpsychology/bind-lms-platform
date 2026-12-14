import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { roundPrefSchema } from "@/lib/clinic/round-schemas";
import { savePref } from "@/lib/clinic/rounds";
import type { ClinicMyRound } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** PUT /api/app/v1/clinic/opd/round/pref { roundId, timePref, weekdays, unavailable }: save my OPD preference while the round is open. */
export const PUT = appRoute({ auth: "bearer" }, async ({ user, body, limitWrite }): Promise<ClinicMyRound> => {
  const b = await body(roundPrefSchema, 4096);
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return savePref(clinicDb(), user.profile.id, b, Date.now());
});
