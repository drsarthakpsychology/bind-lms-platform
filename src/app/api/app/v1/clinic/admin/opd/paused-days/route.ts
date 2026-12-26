import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { pausedDays } from "@/lib/clinic/student-left";
import type { PausedDays } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/paused-days?cohort=: OPD days of paused students in the next 3 days. */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<PausedDays> => pausedDays(clinicDb(), idOrNull(query.get("cohort")), Date.now()));
