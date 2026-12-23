import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { bulkMarkSchema } from "@/lib/clinic/tracking-schemas";
import { bulkMark, undoOpdMarks } from "@/lib/clinic/tracking-admin";
import type { ClinicBulkMarkResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/sessions/:id/attendance/bulk { userIds, action, at?, note?, onTime? }: one mark for many students. { action: "undo", undoId }: takes one OPD action back. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<ClinicBulkMarkResult> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(bulkMarkSchema, 128 * 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  if (b.action === "undo") return undoOpdMarks(clinicDb(), params.id, b.undoId, user.profile.id, Date.now());
  return bulkMark(clinicDb(), params.id, b, user.profile.id, Date.now());
});
