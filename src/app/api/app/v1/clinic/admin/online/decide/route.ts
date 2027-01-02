import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { onlineDecideSchema } from "@/lib/clinic/online-schemas";
import { decideOnline } from "@/lib/clinic/online-store";
import type { ClinicOnlineDecideResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/online/decide { ids, decision, note? } (Super Admin): approve or decline one or many. Undo with the batchId. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, body, limitWrite }): Promise<ClinicOnlineDecideResult> => {
  const b = await body(onlineDecideSchema, 32768);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return decideOnline(clinicDb(), b, user.profile.id, Date.now());
});
