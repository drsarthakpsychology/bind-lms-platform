import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { isSuperAdmin } from "@/lib/auth/guards";
import { idOrNull } from "@/lib/clinic/schemas";
import { listCancelled } from "@/lib/clinic/free-seats";
import type { CancelledOpds } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/cancelled?cohort=: cancelled OPDs that still hold students, with a new day for each. */
export const GET = appRoute({ auth: "admin" }, async ({ user, query }): Promise<CancelledOpds> => listCancelled(clinicDb(), idOrNull(query.get("cohort")), isSuperAdmin(user.profile), Date.now()));
