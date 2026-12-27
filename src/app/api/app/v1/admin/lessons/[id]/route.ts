import { createAdminClient } from "@/lib/supabase/server";
import { audit } from "@/lib/auth/audit";
import { editLesson, lessonEditSchema } from "@/lib/app-api/admin-ops";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";

export const runtime = "nodejs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * PATCH /api/app/v1/admin/lessons/:id: set a lesson Hidden, Yet to be live or
 * Unlocked, or change its title (the website's setLessonStatus and the title
 * part of updateLesson). No video changes here. Super Admin only.
 */
export const PATCH = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }) => {
  const id = String(params.id ?? "");
  if (!UUID.test(id)) throw new ApiFail("not_found");
  const b = await body(lessonEditSchema, 1024);
  await limitWrite(`app:lesson:${user.profile.id}`, 30);
  const admin = createAdminClient();
  const r = await editLesson(admin, id, b, user.profile.id);
  await audit(admin, { action: "lesson.update", targetType: "lesson", targetId: id, details: { ...b, via: "app" }, actor: { id: user.profile.id, email: user.profile.email ?? null } }).catch(() => undefined);
  return r;
});
