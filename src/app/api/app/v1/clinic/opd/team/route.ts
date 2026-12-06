import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { myTeam } from "@/lib/clinic/teams";
import type { ClinicMyTeam } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/opd/team: my time of day (with times), my team and my fixed weekday request. `ready: false` before the teams step. */
export const GET = appRoute({ auth: "bearer" }, async ({ user, query }): Promise<ClinicMyTeam> => myTeam(clinicDb(), user.profile.id, idOrNull(query.get("cohort"))));
