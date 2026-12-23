import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { isSuperAdmin } from "@/lib/auth/guards";
import { idOrNull } from "@/lib/clinic/schemas";
import { adminRequests } from "@/lib/clinic/requests";
import type { ClinicRequests } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/requests?cohort=: leave, OPD leave and online requests, waiting first. */
export const GET = appRoute({ auth: "admin" }, async ({ user, query }): Promise<ClinicRequests> => adminRequests(clinicDb(), idOrNull(query.get("cohort")), isSuperAdmin(user.profile), Date.now()));
