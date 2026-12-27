import { z } from "zod";
import { setLessonOpening } from "@/app/(dashboard)/admin/courses/[courseId]/actions";
import { appRoute } from "@/lib/app-api/route";
import { courseOfLesson, failFrom, idOrNotFound } from "../../../courses/builder";

export const runtime = "nodejs";

const schema = z.object({ at: z.string().min(10).max(40) });

/**
 * POST /api/app/v1/admin/lessons/:id/opens: the lecture opens by itself at
 * this time (the website's setLessonOpening). Opening or hiding it by hand
 * takes the time away. Super Admin only.
 */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }) => {
  const id = idOrNotFound(params.id);
  const b = await body(schema, 1024);
  await limitWrite(`app:lesson:${user.profile.id}`, 30);
  const courseId = await courseOfLesson(id);
  const r = await setLessonOpening(id, courseId, b.at);
  if (r.error) failFrom(r.error);
  return { id, opensAt: new Date(b.at).toISOString() };
});
