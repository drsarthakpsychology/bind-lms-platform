import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { dayRequestQueue } from "@/lib/clinic/day-requests";
import type { ClinicDayRequestQueue } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/day-requests?cohort=&status=&kinds=: fixed weekday requests (waiting first, oldest first); `kinds=all` adds change requests. */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<ClinicDayRequestQueue> =>
  dayRequestQueue(clinicDb(), idOrNull(query.get("cohort")), query.get("status"), Date.now(), query.get("kinds")),
);
