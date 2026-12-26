import type { AdminTodayData } from "@/lib/app-api/contract-today";
import { appRoute } from "@/lib/app-api/route";
import { clinicDb } from "@/lib/clinic/db";
import { idOrNull } from "@/lib/clinic/schemas";
import { sendDueHeldSoon } from "@/lib/notify/hold";
import { loadToday } from "@/lib/today/load";

export const runtime = "nodejs";
export const maxDuration = 60;

/** GET /api/app/v1/admin/today?cohort=: everything that waits, in one ordered list, with today's OPD and sessions, what was put off and what is done. */
export const GET = appRoute({ auth: "admin" }, async ({ user, query }): Promise<AdminTodayData> => {
  const db = clinicDb();
  const now = Date.now();
  // A notice whose server stopped during the ten seconds goes out now.
  sendDueHeldSoon(db, now);
  return loadToday(user.profile, idOrNull(query.get("cohort")), now, { db });
});
