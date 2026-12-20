import { z } from "zod";
import { isSuperAdmin } from "@/lib/auth/guards";
import { setPersonLessons } from "@/app/(dashboard)/admin/cohorts/actions";
import { personLectures } from "@/lib/app-api/admin-lectures";
import type { AdminPersonLectures } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/students/:id/lectures: exactly which lectures this person has right now, where each comes from, and the rest. */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ user, params }): Promise<AdminPersonLectures> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  return personLectures(params.id, isSuperAdmin(user.profile));
});

const schema = z.object({ lessonIds: z.array(z.string().uuid()).min(1).max(1000), give: z.boolean() });

/**
 * POST /api/app/v1/admin/students/:id/lectures { lessonIds, give }: give or
 * take back lectures for one person, saved at once (the website's
 * setPersonLessons). Taking back removes them everywhere, video included,
 * unless one of their cohorts also has them. Answers the list as saved.
 * Super Admin only.
 */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<AdminPersonLectures> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const b = await body(schema, 64 * 1024);
  await limitWrite(`app:person-lectures:${user.profile.id}`, 60);
  await personLectures(params.id, true);
  const r = await setPersonLessons(params.id, b.lessonIds, b.give);
  if (r.error) throw new ApiFail("server_error", `Not saved. ${r.error}`);
  return personLectures(params.id, true);
});
