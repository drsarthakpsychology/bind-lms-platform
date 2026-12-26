import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { seenFirst } from "@/lib/clinic/opd-info";
import type { FirstSeen } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** POST: the first OPD text was shown. It never opens by itself again. */
export const POST = appRoute({ auth: "bearer" }, async ({ user, limitWrite }): Promise<FirstSeen> => {
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return seenFirst(clinicDb(), user.profile.id, Date.now());
});
