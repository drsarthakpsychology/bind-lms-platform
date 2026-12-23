import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { myVisitCases } from "@/lib/clinic/visit-cases";
import type { ClinicMyVisitCases } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/opd/visits: my OPD days up to today and the cases and PDF I sent for each. */
export const GET = appRoute({ auth: "bearer" }, async ({ user, query }): Promise<ClinicMyVisitCases> => myVisitCases(clinicDb(), user.profile.id, idOrNull(query.get("cohort")), Date.now()));
