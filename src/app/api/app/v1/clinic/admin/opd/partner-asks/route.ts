import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { adminPartnerAsks } from "@/lib/clinic/partner-asks";
import type { AdminPartnerAsks } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/partner-asks?cohort=: who was asked, and what they said. */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<AdminPartnerAsks> => adminPartnerAsks(clinicDb(), idOrNull(query.get("cohort")), Date.now()));
