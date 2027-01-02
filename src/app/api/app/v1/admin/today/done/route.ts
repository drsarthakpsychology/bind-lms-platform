import type { TodayRecords } from "@/lib/app-api/contract-today";
import { appRoute } from "@/lib/app-api/route";
import { clinicDb } from "@/lib/clinic/db";
import { adminSight } from "@/lib/people/sight";
import { doneRecords } from "@/lib/today/done";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/today/done: what was decided in the last 30 days, by any admin, newest first. */
export const GET = appRoute({ auth: "admin" }, async ({ user }): Promise<TodayRecords> => {
  const sight = await adminSight();
  return { v: 1, records: await doneRecords(clinicDb(), user.profile, (u) => !sight.hiddenPeople.has(u)) };
});
