import { z } from "zod";
import { setAssignmentPublished } from "@/app/(dashboard)/admin/courses/[courseId]/actions";
import { appRoute } from "@/lib/app-api/route";
import { courseOfLesson, failFrom, idOrNotFound } from "../../../courses/builder";

export const runtime = "nodejs";

const schema = z.object({ live: z.boolean() });

/**
 * POST /api/app/v1/admin/lessons/:id/task: show or hide the lecture's task
 * (the website's setAssignmentPublished: hiding keeps every hand-in, showing
 * tells the students once). The task itself is not changed. Super Admin only.
 */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }) => {
  const id = idOrNotFound(params.id);
  const b = await body(schema, 1024);
  await limitWrite(`app:lesson:${user.profile.id}`, 30);
  const courseId = await courseOfLesson(id);
  const r = await setAssignmentPublished(id, courseId, b.live);
  if (r.error) failFrom(r.error);
  return { id, live: b.live };
});
