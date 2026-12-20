import { z } from "zod";
import { isSuperAdmin } from "@/lib/auth/guards";
import { setCohortLessons } from "@/app/(dashboard)/admin/cohorts/actions";
import { cohortLectures } from "@/lib/app-api/admin-lectures";
import type { AdminCohortLectures } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/cohorts/:id/lectures: every lecture, ticked when shared with this cohort (the website's cohort page). */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ user, params }): Promise<AdminCohortLectures> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  return cohortLectures(params.id, isSuperAdmin(user.profile));
});

const schema = z.object({ lessonIds: z.array(z.string().uuid()).min(1).max(1000), shared: z.boolean() });

/**
 * POST /api/app/v1/admin/cohorts/:id/lectures { lessonIds, shared }: share or
 * stop sharing, saved at once (the website's setCohortLessons). Stopping takes
 * the lectures away from the cohort everywhere, video included. Answers the
 * list as saved. Super Admin only.
 */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<AdminCohortLectures> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const b = await body(schema, 64 * 1024);
  await limitWrite(`app:cohort-lectures:${user.profile.id}`, 60);
  await cohortLectures(params.id, true);
  const r = await setCohortLessons(params.id, b.lessonIds, b.shared);
  if (r.error) throw new ApiFail("server_error", `Not saved. ${r.error}`);
  return cohortLectures(params.id, true);
});
