import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { isSuperAdmin } from "@/lib/auth/guards";
import { idOrNull } from "@/lib/clinic/schemas";
import { listFreeSeats } from "@/lib/clinic/free-seats";
import type { FreeSeats } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/free-seats?cohort=&days=: free seats with suggested students, freed ones first. */
export const GET = appRoute({ auth: "admin" }, async ({ user, query }): Promise<FreeSeats> => {
  const days = Math.min(60, Math.max(1, Math.floor(Number(query.get("days"))) || 14));
  return listFreeSeats(clinicDb(), idOrNull(query.get("cohort")), isSuperAdmin(user.profile), days, Date.now());
});
