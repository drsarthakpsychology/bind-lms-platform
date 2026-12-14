import { isSuperAdmin } from "@/lib/auth/guards";
import { loadCourseTaskStats } from "@/lib/admin/submissions-review";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import type { AdminCourseTasks } from "@/lib/app-api/contract-practise-admin";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/submissions/courses/:courseId : the task statistics per lecture and for the whole course. */
export const GET = appRoute<{ courseId: string }>({ auth: "admin" }, async ({ user, params }): Promise<AdminCourseTasks> => {
  if (!uuid.safeParse(params.courseId).success) throw new ApiFail("not_found");
  const r = await loadCourseTaskStats(params.courseId);
  if (!r) throw new ApiFail("not_found");
  return { v: 1, course: r.course, totals: r.totals, lectures: r.lectures, canWrite: isSuperAdmin(user.profile) };
});
