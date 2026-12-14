import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { myRound } from "@/lib/clinic/rounds";
import type { ClinicMyRound } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/opd/round?cohort=: the OPD preference round, my answer, and after publish my team, days and change request. `ready: false` before the database step. */
export const GET = appRoute({ auth: "bearer" }, async ({ user, query }): Promise<ClinicMyRound> => myRound(clinicDb(), user.profile.id, idOrNull(query.get("cohort")), Date.now()));
