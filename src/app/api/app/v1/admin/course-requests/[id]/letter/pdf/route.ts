import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import type { CourseFile } from "@/lib/app-api/contract";
import { clinicDb } from "@/lib/clinic/db";
import { isUuid } from "@/lib/clinic/schemas";
import { letterFile } from "@/lib/course-end/store";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/course-requests/:id/letter/pdf: the saved letter with a blank line to sign. Admins only; never sent to the student. */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ user, params, limitFast }): Promise<CourseFile> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  limitFast(`app:letter-pdf:${user.profile.id}`, 60);
  return letterFile(clinicDb(), params.id);
});
