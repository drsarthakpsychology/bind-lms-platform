import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { onlineUndoSchema } from "@/lib/clinic/online-schemas";
import { undoOnline } from "@/lib/clinic/online-store";
import type { ClinicOnlineUndoResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/online/undo { batchId } (Super Admin): reverses one approve, decline or assign exactly. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<ClinicOnlineUndoResult> => {
  const b = await body(onlineUndoSchema, 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return undoOnline(clinicDb(), b.batchId, user.profile.id, Date.now());
});
