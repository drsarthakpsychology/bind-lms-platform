import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { opdPrefsCheck } from "@/lib/clinic/engine/prefs-refill";
import type { ClinicOpdPrefsCheck } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/opd/prefs-check: must I fill my OPD preferences now (the pop-up that cannot be closed)? Students only; anyone else gets mustFill false. */
export const GET = appRoute({ auth: "bearer" }, async ({ user }): Promise<ClinicOpdPrefsCheck> => opdPrefsCheck(clinicDb(), { id: user.profile.id, role: user.profile.role }));
