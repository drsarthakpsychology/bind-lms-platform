import { appRoute } from "@/lib/app-api/route";
import type { CourseFile } from "@/lib/app-api/contract";
import { clinicDb } from "@/lib/clinic/db";
import { recordFile } from "@/lib/course-end/store";

export const runtime = "nodejs";

/** GET /api/app/v1/me/record/pdf: the caller's own record as a PDF, inside the answer (no address that could be passed on). */
export const GET = appRoute({ auth: "bearer" }, async ({ user, limitFast }): Promise<CourseFile> => {
  limitFast(`app:record-pdf:${user.profile.id}`, 10);
  return recordFile(clinicDb(), user.profile.id, Date.now());
});
