import { z } from "zod";
import { decideLectureVideo } from "@/app/(dashboard)/admin/courses/[courseId]/actions";
import { appRoute } from "@/lib/app-api/route";
import { courseOfLesson, failFrom, idOrNotFound } from "../../../courses/builder";

export const runtime = "nodejs";

const schema = z.object({ what: z.enum(["open", "use", "retry", "keep"]) });

/**
 * POST /api/app/v1/admin/lessons/:id/prepare: what the admin decides about a
 * video that failed, takes too long or is ready (the website's
 * decideLectureVideo). Super Admin only.
 */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }) => {
  const id = idOrNotFound(params.id);
  const b = await body(schema, 256);
  await limitWrite(`app:lesson:${user.profile.id}`, 30);
  const r = await decideLectureVideo(id, await courseOfLesson(id), b.what);
  if (r.error) failFrom(r.error);
  return { id };
});
