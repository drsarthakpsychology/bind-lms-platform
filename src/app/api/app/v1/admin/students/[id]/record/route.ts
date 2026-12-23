import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import type { CourseRecord } from "@/lib/app-api/contract";
import { clinicDb } from "@/lib/clinic/db";
import { isUuid } from "@/lib/clinic/schemas";
import { loadCourseRecord } from "@/lib/course-end/record";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/students/:id/record: one student's one page record. */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ params }): Promise<CourseRecord> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  return loadCourseRecord(clinicDb(), params.id, Date.now());
});
