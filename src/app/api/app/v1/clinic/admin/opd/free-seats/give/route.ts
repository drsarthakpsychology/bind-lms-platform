import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { giveFreeSeat, giveSchema } from "@/lib/clinic/free-seats";
import type { FreeSeatGiveResult } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** POST { cohortId, date, batch, userIds, instead? }: give a free seat. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, body, limitWrite }): Promise<FreeSeatGiveResult> => {
  const b = await body(giveSchema, 4096);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 60);
  return giveFreeSeat(clinicDb(), b, user.profile.id, Date.now());
});
