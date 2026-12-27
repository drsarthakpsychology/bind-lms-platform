import "server-only";
import { clearOpening, mayOpenNow, openingTimes } from "@/lib/course/lecture-opening";
import { prepStates } from "@/lib/media/lecture-prep";
import { forgetStreamVerdicts } from "@/lib/media/stream-cache";
import { isEnded } from "@/lib/cohorts/ended";
import { allRows } from "@/lib/db/all-rows";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";
import { isTestCohort } from "@/lib/test-mode/rules";
import { ApiFail } from "./respond";
import { startTaskDueClock, DUE_NOT_SET } from "@/lib/course/task-default";
import { notifyTaskLive } from "@/lib/notify/tasks";
import { pickPending } from "@/lib/media/encode-queue";
import type { CourseVideoState } from "./contract";

/**
 * Round 12 admin pieces for the app (cohort make and edit, lessons status and
 * title, own devices). Each one follows the website's own rule for the same
 * job; the routes under src/app/api/app/v1/admin call these.
 */

type Db = ReturnType<typeof createAdminClient>;

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const day = z.string().regex(DAY).refine((s) => Number.isFinite(Date.parse(`${s}T00:00:00Z`)), "date");
export const COHORT_STATUSES = ["upcoming", "active", "ended"] as const;

/* ------------------------------------------------------------- cohorts */

export const cohortCreateSchema = z.object({
  name: z.string().trim().min(1).max(80),
  startsOn: day.nullable().optional(),
  status: z.enum(COHORT_STATUSES).optional(),
  courseId: z.string().uuid().nullable().optional(),
});

export const cohortEditSchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    status: z.enum(COHORT_STATUSES).optional(),
    startsOn: day.nullable().optional(),
    endsOn: day.nullable().optional(),
  })
  .refine((b) => Object.values(b).some((v) => v !== undefined), "empty");

/** The test cohort's name prefix is kept for test mode (the website's createCohort rule). */
export function cohortNameProblem(name: string): string | null {
  if (!name.trim()) return "Give the batch a name.";
  if (isTestCohort({ name: name.trim() })) return "That name is kept for test mode. Pick another.";
  return null;
}

export function datesProblem(startsOn: string | null | undefined, endsOn: string | null | undefined): string | null {
  if (startsOn && endsOn && endsOn < startsOn) return "The end date is before the start date.";
  return null;
}

function refreshCohorts(id?: string) {
  revalidatePath("/admin/cohorts");
  if (id) revalidatePath(`/admin/cohorts/${id}`);
  revalidatePath("/admin/students");
}

export async function createCohortRow(db: Db, b: z.infer<typeof cohortCreateSchema>): Promise<{ id: string }> {
  const p = cohortNameProblem(b.name);
  if (p) throw new ApiFail("bad_request", p);
  if (b.courseId) {
    const { data } = await db.from("courses").select("id").eq("id", b.courseId).maybeSingle();
    if (!data) throw new ApiFail("bad_request", "That course is not there any more.");
  }
  const { data, error } = await db
    .from("cohorts")
    .insert({ name: b.name.trim(), starts_on: b.startsOn || null, status: b.status ?? "upcoming", course_id: b.courseId || null })
    .select("id")
    .single();
  if (error || !data) {
    if (error && (error.code === "23505" || /duplicate|unique/i.test(error.message ?? ""))) throw new ApiFail("conflict", "A batch with that name already exists.");
    throw new ApiFail("server_error", "Could not make the batch. Try again.");
  }
  refreshCohorts();
  return { id: String((data as { id: string }).id) };
}

export async function editCohortRow(db: Db, id: string, b: z.infer<typeof cohortEditSchema>): Promise<{ id: string }> {
  const { data: cur, error: readErr } = await db.from("cohorts").select("*").eq("id", id).maybeSingle();
  if (readErr) throw new ApiFail("server_error", "Could not read the batch. Try again.");
  const row = cur as { id: string; name?: string | null; is_test?: boolean | null; status?: string | null; completed_at?: string | null; reopened_at?: string | null; starts_on?: string | null; ends_on?: string | null } | null;
  if (!row || isTestCohort(row)) throw new ApiFail("not_found", "That batch is not there any more.");
  const patch: Record<string, unknown> = {};
  if (b.name !== undefined) {
    const p = cohortNameProblem(b.name);
    if (p) throw new ApiFail("bad_request", p);
    patch.name = b.name.trim();
  }
  if (b.status !== undefined) {
    // Ending and reopening are never a quiet part of Save: each has its own question, as on the website.
    const was = isEnded(row);
    if (b.status === "ended" && !was) throw new ApiFail("bad_request", "Use End this batch, under the three dots: you choose what happens to the records.");
    if (b.status !== "ended" && was) throw new ApiFail("bad_request", "This batch has ended. Use Reopen this batch, under the three dots.");
    if (!was) patch.status = b.status;
  }
  if (b.startsOn !== undefined) patch.starts_on = b.startsOn || null;
  if (b.endsOn !== undefined) patch.ends_on = b.endsOn || null;
  const startsOn = b.startsOn !== undefined ? b.startsOn : (row.starts_on ?? null);
  const endsOn = b.endsOn !== undefined ? b.endsOn : (row.ends_on ?? null);
  const d = datesProblem(startsOn, endsOn);
  if (d) throw new ApiFail("bad_request", d);
  const { data, error } = await db.from("cohorts").update(patch).eq("id", id).select("id");
  if (error) {
    if (error.code === "23505" || /duplicate|unique/i.test(error.message ?? "")) throw new ApiFail("conflict", "A batch with that name already exists.");
    throw new ApiFail("server_error", "Could not save the batch. Try again.");
  }
  if (!((data ?? []) as unknown[]).length) throw new ApiFail("not_found", "That batch is not there any more.");
  refreshCohorts(id);
  return { id };
}

/* ------------------------------------------------------------- lessons */

export const LESSON_STATUSES = ["hidden", "live", "unlocked"] as const;
export type LessonStatus = (typeof LESSON_STATUSES)[number];

export const lessonEditSchema = z
  .object({
    status: z.enum(LESSON_STATUSES).optional(),
    title: z.string().trim().min(1).max(200).optional(),
  })
  .refine((b) => b.status !== undefined || b.title !== undefined, "empty");

/**
 * One lecture. The fields after `hasVideo` were added for the course builder
 * on the phone; older app builds ignore them.
 */
export type AdminLessonRow = {
  id: string;
  title: string;
  week: number | null;
  status: LessonStatus;
  hasVideo: boolean;
  /** Its number in the course (students play by this). */
  order?: number;
  description?: string;
  video?: CourseVideoState;
  /** The lecture's task, when it has one: shown to students or hidden. */
  task?: { live: boolean } | null;
  /** It opens by itself at this time (ISO). Left out when no time is set. */
  opensAt?: string;
  /** A video on its way to its qualities. `new`: the lecture's own. `next`: a new one while the old one plays. `late`: it failed or takes too long, so the admin may decide. */
  prep?: { kind: "new" | "next"; ready: boolean; late: boolean; failed: boolean };
};
export type AdminLessonCourse = { id: string; title: string; published: boolean; lessons: AdminLessonRow[] };
export type AdminLessons = { courses: AdminLessonCourse[]; statusReady: boolean; canWrite: boolean };

function columnMissing(e: { code?: string; message?: string } | null | undefined): boolean {
  return !!e && (e.code === "42703" || /column .* does not exist|schema cache/i.test(e.message ?? ""));
}

const asStatus = (v: unknown): LessonStatus => (LESSON_STATUSES.includes(v as LessonStatus) ? (v as LessonStatus) : "unlocked");

/**
 * The website editor's video words: no file, failed, or ready (a file with no
 * status is ready). Ready but still waiting for its quality copies reads
 * "getting-ready". Pure.
 */
export function videoState(path: unknown, status: unknown, waiting: boolean): CourseVideoState {
  if (!path) return "none";
  if (status === "failed") return "failed";
  if (status !== "ready" && status !== null && status !== undefined) return "getting-ready";
  return waiting ? "getting-ready" : "ready";
}

/**
 * What the course builder adds to each lecture: notes, video status, the
 * quality copies still waiting, and the task. Best effort: a read that fails
 * leaves those fields out instead of failing the list.
 */
async function lessonExtras(db: Db): Promise<{
  text: Map<string, string>;
  status: Map<string, string | null>;
  media: { lesson_id: string; provider: string | null; bucket: string | null; key_prefix: string | null; master_playlist: string | null }[];
  tasks: Map<string, boolean>;
}> {
  const out = { text: new Map<string, string>(), status: new Map<string, string | null>(), media: [] as { lesson_id: string; provider: string | null; bucket: string | null; key_prefix: string | null; master_playlist: string | null }[], tasks: new Map<string, boolean>() };
  try {
    const [l, m, a] = await Promise.all([
      allRows(() => db.from("lessons").select("id, description, video_status").order("id", { ascending: true })),
      allRows(() => db.from("media_assets").select("lesson_id, provider, bucket, key_prefix, master_playlist").is("master_playlist", null).order("lesson_id", { ascending: true })),
      allRows(() => db.from("assignments").select("lesson_id, is_published").order("lesson_id", { ascending: true })),
    ]);
    for (const r of (l.error ? [] : (l.data ?? [])) as { id: string; description?: string | null; video_status?: string | null }[]) {
      out.text.set(String(r.id), r.description ?? "");
      out.status.set(String(r.id), r.video_status ?? null);
    }
    if (!m.error) out.media = (m.data ?? []) as typeof out.media;
    for (const r of (a.error ? [] : (a.data ?? [])) as { lesson_id: string | null; is_published: boolean | null }[]) if (r.lesson_id) out.tasks.set(String(r.lesson_id), r.is_published === true);
  } catch {
    /* the list still shows without them */
  }
  return out;
}

/** Every course with its lessons in the website builder's order. */
export async function lessonsList(db: Db, canWrite: boolean): Promise<AdminLessons> {
  const [courses, first] = await Promise.all([
    db.from("courses").select("id, title, is_published").order("title", { ascending: true }),
    allRows(() => db.from("lessons").select("id, course_id, title, week, order_index, status, video_storage_path").order("order_index", { ascending: true }).order("id", { ascending: true })),
  ]);
  if (courses.error) throw new ApiFail("server_error");
  let rows = first.data as Record<string, unknown>[] | null;
  let statusReady = true;
  if (first.error) {
    // Before the go-live step the lessons have no status column: every lesson is open.
    if (!columnMissing(first.error)) throw new ApiFail("server_error");
    statusReady = false;
    const again = await allRows(() => db.from("lessons").select("id, course_id, title, week, order_index, video_storage_path").order("order_index", { ascending: true }).order("id", { ascending: true }));
    if (again.error) throw new ApiFail("server_error");
    rows = again.data as Record<string, unknown>[] | null;
  }
  const [extra, opens] = await Promise.all([lessonExtras(db), openingTimes(db)]);
  const waiting = new Set(pickPending(extra.media, (rows ?? []).map((r) => ({ id: String(r.id), video_storage_path: typeof r.video_storage_path === "string" ? r.video_storage_path : null }))).map((j) => j.lessonId));
  const prep = await prepStates(db, waiting);
  const by = new Map<string, AdminLessonRow[]>();
  for (const r of rows ?? []) {
    const list = by.get(String(r.course_id)) ?? [];
    const id = String(r.id);
    list.push({
      id,
      title: String(r.title ?? "Lesson"),
      week: typeof r.week === "number" ? r.week : null,
      status: statusReady ? asStatus(r.status) : "unlocked",
      hasVideo: Boolean(r.video_storage_path),
      order: typeof r.order_index === "number" ? r.order_index : undefined,
      description: typeof extra.text.get(id) === "string" ? extra.text.get(id) : "",
      video: videoState(r.video_storage_path, extra.status.get(id), waiting.has(id)),
      task: extra.tasks.has(id) ? { live: extra.tasks.get(id) === true } : null,
      ...(opens.has(id) ? { opensAt: opens.get(id)! } : {}),
      ...(prep.has(id) ? { prep: prep.get(id)! } : {}),
    });
    by.set(String(r.course_id), list);
  }
  return {
    courses: ((courses.data ?? []) as { id: string; title: string | null; is_published: boolean | null }[]).map((c) => ({ id: c.id, title: c.title ?? "Course", published: c.is_published !== false, lessons: by.get(c.id) ?? [] })),
    statusReady,
    canWrite,
  };
}

/**
 * The website's updateLesson gives the lesson's one task the lesson's title,
 * and only while the lesson requires a task (it reads that task with
 * maybeSingle and updates it by its id). The same here: exactly one task row,
 * by its id. With none, or more than one, nothing is renamed. Best effort.
 */
export async function renameLessonTask(db: Db, lessonId: string, title: string): Promise<boolean> {
  try {
    const { data, error } = await db.from("assignments").select("id").eq("lesson_id", lessonId).limit(2);
    const rows = (data ?? []) as { id: string }[];
    if (error || rows.length !== 1) return false;
    const { error: upErr } = await db.from("assignments").update({ title }).eq("id", rows[0]!.id);
    return !upErr;
  } catch {
    return false;
  }
}

export async function editLesson(db: Db, id: string, b: z.infer<typeof lessonEditSchema>, by: string | null = null): Promise<{ id: string; status?: LessonStatus; title?: string; notice?: string }> {
  const { data: cur, error: readErr } = await db.from("lessons").select("id, course_id, requires_assignment").eq("id", id).maybeSingle();
  if (readErr) throw new ApiFail("server_error");
  const row = cur as { id: string; course_id: string; requires_assignment?: boolean | null } | null;
  if (!row) throw new ApiFail("not_found", "That lesson is not there any more.");
  // A video still being prepared does not open yet: the wish is kept and it opens by itself (as setLessonStatus).
  let waits: string | undefined;
  if (b.status === "unlocked") {
    const answer = await mayOpenNow(db, id, by);
    if (!answer.open) {
      if (!answer.at) throw new ApiFail("conflict", answer.words);
      waits = answer.words;
      if (b.title === undefined) {
        const { data: is } = await db.from("lessons").select("status").eq("id", id).maybeSingle();
        return { id, status: asStatus((is as { status?: unknown } | null)?.status), notice: waits };
      }
    }
  }
  const patch: Record<string, unknown> = {};
  if (b.status !== undefined && !waits) patch.status = b.status;
  if (b.title !== undefined) patch.title = b.title.trim();
  // The service role, and a check that a row really changed (the website's deleteLesson lesson: a filtered update says nothing).
  const { data, error } = await db.from("lessons").update(patch).eq("id", id).select("id");
  if (error) {
    if (b.status !== undefined && columnMissing(error)) throw new ApiFail("unavailable", "Lesson status needs a database step first.");
    throw new ApiFail("server_error", "Could not update the lesson. Try again.");
  }
  if (!((data ?? []) as unknown[]).length) throw new ApiFail("not_found", "That lesson is not there any more.");
  if (b.status !== undefined && !waits) await clearOpening(db, id);
  if (b.status !== undefined && b.status !== "unlocked") forgetStreamVerdicts([id]);
  if (b.title !== undefined && row.requires_assignment === true) await renameLessonTask(db, id, b.title.trim());
  // The website's setLessonStatus rule: an unlock starts the task's waiting due
  // clock (students get the full time from when they can watch), then tells
  // its students about a live task (once per task). The unlock itself stands
  // even if the due time could not be written; the admin is told in `notice`.
  let notice: string | undefined = waits;
  if (b.status === "unlocked" && !waits) {
    const clock = await startTaskDueClock(db, id);
    // The notice waits until the due time is set (saving the task again sends it).
    if (clock.task?.published && !clock.error) await notifyTaskLive(clock.task.id).catch(() => undefined);
    if (clock.error) notice = DUE_NOT_SET;
  }
  revalidatePath(`/admin/courses/${row.course_id}`);
  revalidatePath(`/courses/${row.course_id}`);
  return { id, ...(b.status !== undefined && !waits ? { status: b.status } : {}), ...(b.title !== undefined ? { title: b.title.trim() } : {}), ...(notice ? { notice } : {}) };
}
