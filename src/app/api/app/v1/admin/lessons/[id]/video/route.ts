import { z } from "zod";
import { attachVideoToLesson } from "@/app/(dashboard)/admin/courses/[courseId]/actions";
import { appRoute } from "@/lib/app-api/route";
import { courseOfLesson, failFrom, idOrNotFound } from "../../../courses/builder";

export const runtime = "nodejs";

const schema = z.object({ videoKey: z.string().min(1).max(400) });

/**
 * POST /api/app/v1/admin/lessons/:id/video: put a newly uploaded video on a
 * lecture (the website's Replace video: it checks the file arrived, and the
 * same job makes the quality copies). Super Admin only.
 */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }) => {
  const id = idOrNotFound(params.id);
  const b = await body(schema, 2048);
  await limitWrite(`app:lesson:${user.profile.id}`, 30);
  const courseId = await courseOfLesson(id);
  const r = await attachVideoToLesson(id, courseId, b.videoKey);
  if (r.error) failFrom(r.error);
  return { id, video: "getting-ready" as const, ...(r.notice ? { notice: r.notice } : {}) };
});
