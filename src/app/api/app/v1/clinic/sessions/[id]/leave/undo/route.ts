import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { undoLeave } from "@/lib/clinic/session-leave";
import type { ClinicLeaveUndoResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/sessions/:id/leave/undo: I pressed Leave by mistake. For 5 minutes after the press. */
export const POST = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, limitWrite }): Promise<ClinicLeaveUndoResult> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return undoLeave(clinicDb(), user.profile.id, params.id, Date.now());
});
