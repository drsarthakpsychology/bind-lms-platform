import type { AdminCalls, CallResult } from "@/lib/app-api/contract";
import { appRoute } from "@/lib/app-api/route";
import { isSuperAdmin } from "@/lib/auth/guards";
import { adminCalls, saveSetup, setupSchema } from "@/lib/calls/store";
import { clinicDb } from "@/lib/clinic/db";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/calls: calls coming up, not written down yet, and the record. */
export const GET = appRoute({ auth: "admin" }, async ({ user }): Promise<AdminCalls> => adminCalls(clinicDb(), isSuperAdmin(user.profile), Date.now()));

/** PUT /api/app/v1/admin/calls: the hours, days off and rules (Super Admin). */
export const PUT = appRoute({ auth: "superAdmin" }, async ({ user, body, limitWrite }): Promise<CallResult> => {
  const b = await body(setupSchema, 16_384);
  await limitWrite(`calls:${user.profile.id}`, 20);
  return saveSetup(clinicDb(), user.profile.id, b, Date.now());
});
