import { z } from "zod";
import { setAssignmentPublished } from "@/app/(dashboard)/admin/courses/[courseId]/actions";
import { loadLessonTask, saveLessonTask, type LessonTaskLoaded } from "@/app/(dashboard)/admin/courses/[courseId]/assignment-actions";
import type { LessonTaskEditor, LessonTaskSaveResult, LessonTaskSetup } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { assertSeen, revOf } from "@/lib/ops/seen";
import type { TaskSetup } from "@/lib/course/task-default";
import { courseOfLesson, failFrom, idOrNotFound } from "../../../courses/builder";

export const runtime = "nodejs";

// The app's copy of the block and the website's are one shape: a change to either fails here.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;
const sameShape: Same<LessonTaskSetup, TaskSetup> = true;
void sameShape;

const schema = z.object({ live: z.boolean() });

/** Numbers pass as sent (within sane bounds): the website's own check words a bad one. */
const n = z.number().finite().min(-1e9).max(1e9).nullable();
const text = (max: number) => z.string().max(max);

/**
 * The block as the app sends it. The caps match what the website's check
 * keeps (src/lib/course/task-default.ts cleanTaskSetup, src/lib/course/quiz.ts
 * parseQuiz); the check itself then runs inside the website's action. No
 * course id is taken: the lecture's own course is looked up.
 */
const setupSchema = z
  .object({
    on: z.boolean(),
    kind: z.enum(["linkedin", "link", "text", "file", "quiz", "custom"]),
    parts: z.array(z.enum(["text", "link", "file"])).max(3),
    instructions: text(4000),
    dueHours: n,
    dueMoved: z.boolean(),
    dueAt: z.string().max(64).nullable(),
    allowLate: z.boolean(),
    required: z.boolean(),
    lockWatched: z.boolean(),
    objectives: text(4000),
    prompts: z.array(text(500)).max(20),
    guidelines: text(4000),
    minWords: n,
    maxWords: n,
    rubric: text(4000),
    maxMarks: n,
    resubmit: z.enum(["until_accepted", "once", "never"]),
    quiz: z
      .array(
        z
          .object({
            id: z.string().max(64),
            q: text(1000),
            options: z.array(text(500)).max(5),
            answer: z.number().int().min(0).max(4).nullable(),
            why: text(2000),
          })
          .strict(),
      )
      .max(50),
  })
  .strict();
const saveSchema = z.object({ setup: setupSchema, rev: z.string().max(64).optional() }).strict();

/** The website's loader answer in the app's shape. */
function editorFrom(id: string, r: LessonTaskLoaded): LessonTaskEditor {
  if (r.error || !r.setup) {
    if (r.error && /not authori[sz]ed/i.test(r.error)) throw new ApiFail("forbidden", r.error);
    throw new ApiFail("server_error", r.error ?? "Could not open the task. Try again.");
  }
  return {
    id,
    setup: r.setup,
    rev: revOf(r.setup),
    exists: Boolean(r.exists),
    live: Boolean(r.live),
    hasHandIns: Boolean(r.hasHandIns),
    needsDbStep: Boolean(r.needsDbStep),
    lectureOpen: Boolean(r.lectureOpen),
  };
}

/**
 * GET /api/app/v1/admin/lessons/:id/task: the lecture's task as the
 * website's editor opens it (loadLessonTask), quiz answers included, so
 * Super Admin only.
 */
export const GET = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ params }): Promise<LessonTaskEditor> => {
  const id = idOrNotFound(params.id);
  await courseOfLesson(id);
  return editorFrom(id, await loadLessonTask(id));
});

/**
 * PUT /api/app/v1/admin/lessons/:id/task: save the task block (the
 * website's saveLessonTask, the same check, the same rows, the same notice
 * to students when it goes live). Answers the task as it now stands.
 */
export const PUT = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<LessonTaskSaveResult> => {
  const id = idOrNotFound(params.id);
  const b = await body(saveSchema, 400 * 1024);
  await limitWrite(`app:lesson:${user.profile.id}`, 30);
  const courseId = await courseOfLesson(id);
  if (b.rev) assertSeen(b.rev, editorFrom(id, await loadLessonTask(id)).setup);
  const r = await saveLessonTask(courseId, id, "", b.setup);
  if (r.error) failFrom(r.error);
  let task: LessonTaskEditor | null = null;
  try {
    task = editorFrom(id, await loadLessonTask(id));
  } catch {
    task = null;
  }
  return { id, notice: r.notice ?? null, needsDbStep: Boolean(r.needsDbStep), wentLive: Boolean(r.wentLive), task };
});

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
