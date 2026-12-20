import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { bulkDecisionSchema } from "@/lib/clinic/schemas";
import { decideLeaves } from "@/lib/clinic/admin";
import type { ClinicLeaveBulkResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/leave/bulk { ids, decision: approve | reject | undo, note? }: several at once; each student is told. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<ClinicLeaveBulkResult> => {
  const b = await body(bulkDecisionSchema, 8192);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return decideLeaves(clinicDb(), b, user.profile.id, Date.now());
});
