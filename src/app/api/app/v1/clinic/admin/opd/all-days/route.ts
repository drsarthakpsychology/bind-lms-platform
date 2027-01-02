import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { opdDays } from "@/lib/clinic/opd-days";
import type { ClinicOpdDays } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/all-days?cohort=: every OPD day of a batch with who was on it. Reading only, also for an ended or hidden batch. */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<ClinicOpdDays> => opdDays(clinicDb(), idOrNull(query.get("cohort")), Date.now()));
