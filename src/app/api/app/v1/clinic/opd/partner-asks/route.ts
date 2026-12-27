import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { myPartnerAsks } from "@/lib/clinic/partner-asks";
import type { PartnerAsks } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/opd/partner-asks: my travel partner does not come. Come alone, or move too? */
export const GET = appRoute({ auth: "bearer" }, async ({ user }): Promise<PartnerAsks> => myPartnerAsks(clinicDb(), user.profile.id, Date.now()));
