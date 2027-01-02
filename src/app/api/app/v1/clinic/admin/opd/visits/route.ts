import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { withReached } from "@/lib/clinic/no-case-reached";
import { adminVisitCases } from "@/lib/clinic/visit-cases";
import type { ClinicAdminVisitCases } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/visits?cohort=: case PDFs, one per OPD day, waiting first. Staff permission "opd.papers.review". */
export const GET = appRoute({ auth: "admin" }, async ({ user, query }): Promise<ClinicAdminVisitCases> => withReached(clinicDb(), await adminVisitCases(clinicDb(), user.profile, idOrNull(query.get("cohort")), Date.now())));
