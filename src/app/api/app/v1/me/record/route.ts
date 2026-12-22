import { appRoute } from "@/lib/app-api/route";
import type { CourseRecord } from "@/lib/app-api/contract";
import { clinicDb } from "@/lib/clinic/db";
import { loadCourseRecord } from "@/lib/course-end/record";

export const runtime = "nodejs";

/** GET /api/app/v1/me/record: the caller's own one page record. */
export const GET = appRoute({ auth: "bearer" }, async ({ user, limitFast }): Promise<CourseRecord> => {
  limitFast(`app:record:${user.profile.id}`, 30);
  return loadCourseRecord(clinicDb(), user.profile.id, Date.now());
});
