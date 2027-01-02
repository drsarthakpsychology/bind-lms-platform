import { z } from "zod";
import { createLessonWithVideo } from "@/app/(dashboard)/admin/courses/[courseId]/actions";
import type { LessonCreateResult } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { assertCourse, failFrom, idOrNotFound } from "../../builder";

export const runtime = "nodejs";

const schema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(5000).optional(),
  week: z.number().int().min(1).max(520),
  videoKey: z.string().min(1).max(400),
  shareWith: z.string().max(64).optional(),
  opens: z.enum(["now", "soon", "hidden", "at"]).optional(),
  opensAt: z.string().max(40).optional(),
});

/**
 * POST /api/app/v1/admin/courses/:id/lessons: a new lecture with a video the
 * phone already uploaded (the website's createLessonWithVideo, which checks
 * the video really arrived before saving, and puts it last in its week). The
 * quality copies are made by the same job as for a website upload.
 * No task is set here: the lecture's task is set on the website.
 */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", once: true }, async ({ user, params, body, limitWrite }): Promise<LessonCreateResult> => {
  const courseId = idOrNotFound(params.id);
  const b = await body(schema, 16 * 1024);
  await limitWrite(`app:course:${user.profile.id}`, 30);
  await assertCourse(courseId);
  const form = new FormData();
  form.set("title", b.title);
  form.set("description", b.description ?? "");
  form.set("week", String(b.week));
  form.set("videoPath", b.videoKey);
  if (b.shareWith) form.set("shareWith", b.shareWith);
  if (b.opens) form.set("opens", b.opens);
  if (b.opensAt) form.set("opensAt", b.opensAt);
  const r = await createLessonWithVideo(courseId, { error: null }, form);
  if (r.error) failFrom(r.error);
  if (!r.lessonId) throw new ApiFail("server_error");
  return { id: r.lessonId, notice: r.notice ?? null, status: r.lessonStatus ?? null, ...(r.opensAt ? { opensAt: r.opensAt } : {}) };
});
