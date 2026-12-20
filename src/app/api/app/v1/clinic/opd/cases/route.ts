import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { listMyCases } from "@/lib/clinic/papers/docs";
import type { ClinicMyOpdCases } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/opd/cases?cohort= : my cases (OPD and offline) and the state of each paper. Empty before the database update. */
export const GET = appRoute({ auth: "bearer" }, async ({ user, query }): Promise<ClinicMyOpdCases> => listMyCases(clinicDb(), user.profile.id, idOrNull(query.get("cohort")), Date.now()));
