import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { heldSchema, saveHeldUp } from "@/lib/clinic/travel";
import type { MyTravel } from "@/lib/forms/travel";

export const runtime = "nodejs";

/** POST { date, reason, newTime, note }: I am held up today, and when I will reach. */
export const POST = appRoute({ auth: "bearer" }, async ({ user, body, limitWrite }): Promise<MyTravel> => {
  const b = await body(heldSchema, 4096);
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return saveHeldUp(clinicDb(), user.profile.id, b, Date.now());
});
