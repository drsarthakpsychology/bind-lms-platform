import { appRoute } from "@/lib/app-api/route";
import type { CourseRequest, MyCourseRequests } from "@/lib/app-api/contract";
import { clinicDb } from "@/lib/clinic/db";
import { askRequest, askSchema, myRequests } from "@/lib/course-end/store";

export const runtime = "nodejs";

/** GET /api/app/v1/me/requests: the caller's own letter, certificate and data requests. */
export const GET = appRoute({ auth: "bearer" }, async ({ user }): Promise<MyCourseRequests> => myRequests(clinicDb(), user.profile, Date.now()));

/** POST /api/app/v1/me/requests: ask for a letter, a printed certificate or a data copy. */
export const POST = appRoute({ auth: "bearer" }, async ({ user, body, limitWrite }): Promise<CourseRequest> => {
  const b = await body(askSchema, 8192);
  await limitWrite(`course-requests:${user.profile.id}`, 10);
  return askRequest(clinicDb(), user.profile, b, Date.now());
});
