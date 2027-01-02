import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { decideRequest, requestDecideSchema } from "@/lib/clinic/requests";
import type { ClinicRequestDecideResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";
// Taking back an OPD leave puts the student's OPD days back (reads the whole schedule).
export const maxDuration = 60;

/** POST /api/app/v1/clinic/admin/requests/decide { source, id, decision: approve | decline | take_back, note? } */
export const POST = appRoute({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, body, limitWrite }): Promise<ClinicRequestDecideResult> => {
  const b = await body(requestDecideSchema, 4096);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return decideRequest(clinicDb(), b, user.profile.id, Date.now());
});
