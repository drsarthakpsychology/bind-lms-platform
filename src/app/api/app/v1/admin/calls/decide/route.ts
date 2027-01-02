import type { CallResult } from "@/lib/app-api/contract";
import { appRoute } from "@/lib/app-api/route";
import { decideCall, decideSchema } from "@/lib/calls/store";
import { clinicDb } from "@/lib/clinic/db";

export const runtime = "nodejs";

/** POST /api/app/v1/admin/calls/decide: done, not picked up, cancel with a reason, or a private note (Super Admin). */
export const POST = appRoute({ auth: "superAdmin", once: true }, async ({ user, body, limitWrite }): Promise<CallResult> => {
  const b = await body(decideSchema, 8192);
  await limitWrite(`calls:${user.profile.id}`, 60);
  return decideCall(clinicDb(), user.profile.id, b, Date.now());
});
