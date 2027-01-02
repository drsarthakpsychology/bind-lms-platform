import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid, sessionPatchSchema } from "@/lib/clinic/schemas";
import { patchSession, removeSession } from "@/lib/clinic/admin";
import type { ClinicRemoveSessionResult, ClinicSessionSaved } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** PATCH /api/app/v1/clinic/admin/sessions/:id: move, edit, cancel or restore, note. */
export const PATCH = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, params, body, limitWrite }): Promise<ClinicSessionSaved> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(sessionPatchSchema, 8192);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return patchSession(clinicDb(), params.id, b, user.profile.id, Date.now());
});

/** DELETE /api/app/v1/clinic/admin/sessions/:id: remove a mistaken session nobody has a mark on (409 has_marks otherwise). */
export const DELETE = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, limitWrite }): Promise<ClinicRemoveSessionResult> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return removeSession(clinicDb(), params.id, user.profile.id, Date.now());
});
