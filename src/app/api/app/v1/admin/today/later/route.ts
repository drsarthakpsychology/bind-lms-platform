import type { TodayLaterResult } from "@/lib/app-api/contract-today";
import { appRoute } from "@/lib/app-api/route";
import { clinicDb } from "@/lib/clinic/db";
import { laterSchema, putOff } from "@/lib/today/later";

export const runtime = "nodejs";

/** POST /api/app/v1/admin/today/later { key, choice: hour | evening | tomorrow | null }: this admin's card comes back then; null puts it back now. The student sees no change. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<TodayLaterResult> => {
  const b = await body(laterSchema, 512);
  await limitWrite(`app:today-later:${user.profile.id}`, 240);
  return putOff(clinicDb(), user.profile.id, b, Date.now());
});
