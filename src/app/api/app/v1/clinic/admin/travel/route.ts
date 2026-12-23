import { isSuperAdmin } from "@/lib/auth/guards";
import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { adminTravel } from "@/lib/clinic/travel";
import type { AdminTravel } from "@/lib/forms/travel";

export const runtime = "nodejs";

/** GET ?cohort=: who comes with whom, when they go back, guests, and who is held up today. */
export const GET = appRoute({ auth: "admin" }, async ({ user, query }): Promise<AdminTravel> => adminTravel(clinicDb(), idOrNull(query.get("cohort")), isSuperAdmin(user.profile), Date.now()));
