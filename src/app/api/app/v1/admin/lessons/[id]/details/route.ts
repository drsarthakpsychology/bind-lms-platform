import { z } from "zod";
import { updateLesson } from "@/app/(dashboard)/admin/courses/[courseId]/actions";
import type { LessonDetailsResult } from "@/lib/app-api/contract";
import { appRoute } from "@/lib/app-api/route";
import { courseOfLesson, failFrom, idOrNotFound } from "../../../courses/builder";

export const runtime = "nodejs";

const schema = z.object({ title: z.string().trim().min(1).max(200), description: z.string().max(5000), week: z.number().int().min(1).max(520) });

/**
 * PUT /api/app/v1/admin/lessons/:id/details: a lecture's title, notes and
 * week (the website's updateLesson, which moves it last in a new week). The
 * task and the video are left as they are. Super Admin only.
 */
export const PUT = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<LessonDetailsResult> => {
  const id = idOrNotFound(params.id);
  const b = await body(schema, 16 * 1024);
  await limitWrite(`app:lesson:${user.profile.id}`, 30);
  const courseId = await courseOfLesson(id);
  const r = await updateLesson(id, courseId, { title: b.title, description: b.description, week: b.week });
  if (r.error) failFrom(r.error);
  return { id, notice: r.notice ?? null };
});
