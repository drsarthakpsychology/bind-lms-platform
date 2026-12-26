import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { batchEndCheck } from "@/lib/clinic/batch-end";
import type { BatchEndCheck } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/cohorts/:id/end-check: may this batch end now? Not while case papers wait. */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ params }): Promise<BatchEndCheck> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  return batchEndCheck(clinicDb(), params.id, Date.now());
});
