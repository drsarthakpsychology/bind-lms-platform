import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import type { CourseFile } from "@/lib/app-api/contract";
import { clinicDb } from "@/lib/clinic/db";
import { isUuid } from "@/lib/clinic/schemas";
import { recordFile } from "@/lib/course-end/store";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/students/:id/record/pdf: one student's record as a PDF to print and sign. */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ user, params, limitFast }): Promise<CourseFile> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  limitFast(`app:record-pdf:${user.profile.id}`, 60);
  return recordFile(clinicDb(), params.id, Date.now());
});
