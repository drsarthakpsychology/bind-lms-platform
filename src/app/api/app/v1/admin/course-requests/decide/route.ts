import { appRoute } from "@/lib/app-api/route";
import type { CourseRequestDecideResult } from "@/lib/app-api/contract";
import { clinicDb } from "@/lib/clinic/db";
import { decideRequest, decideSchema } from "@/lib/course-end/store";

export const runtime = "nodejs";

/** POST /api/app/v1/admin/course-requests/decide { id, decision, note? } */
export const POST = appRoute({ auth: "superAdmin", once: true }, async ({ user, body, limitWrite }): Promise<CourseRequestDecideResult> => {
  const b = await body(decideSchema, 4096);
  await limitWrite(`course-requests-admin:${user.profile.id}`, 120);
  return decideRequest(clinicDb(), b, { id: user.profile.id, email: user.profile.email }, Date.now());
});
