import { z } from "zod";
import { updateLesson } from "@/app/(dashboard)/admin/courses/[courseId]/actions";
import type { LessonDetailsResult } from "@/lib/app-api/contract";
import { appRoute } from "@/lib/app-api/route";
import { lessonWordsNow, sameWords, type LessonWords } from "@/lib/course/lesson-words";
import { changedElsewhere } from "@/lib/ops/seen";
import { createAdminClient } from "@/lib/supabase/server";
import { courseOfLesson, failFrom, idOrNotFound } from "../../../courses/builder";

export const runtime = "nodejs";

const words = { title: z.string().max(400), description: z.string().max(10_000).nullable(), week: z.number().int().nullable() };
const schema = z.object({ title: z.string().trim().min(1).max(200), description: z.string().max(5000), week: z.number().int().min(1).max(520), /** What the page showed before the change. Older apps leave it out. */ seen: z.object(words).optional() });

/** Somebody else changed the words since the page was opened: nothing is written over. */
async function sameAsSeen(id: string, seen: LessonWords): Promise<boolean> {
  const now = await lessonWordsNow(createAdminClient(), id);
  return !now || sameWords(seen, now);
}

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
  if (b.seen && !(await sameAsSeen(id, b.seen))) throw changedElsewhere();
  const r = await updateLesson(id, courseId, { title: b.title, description: b.description, week: b.week });
  if (r.error) failFrom(r.error);
  return { id, notice: r.notice ?? null };
});
