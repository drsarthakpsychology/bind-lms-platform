import "server-only";
import { after } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { allRows, allRowsIn, IN_CHUNK } from "@/lib/db/all-rows";
import { auditQuietly } from "@/lib/auth/audit";
import { filesOfLectures, removeFiles, type StoredVideo } from "@/lib/media/lecture-files";
import { studentsHave } from "./watched-line";

/**
 * Deleting a course, a lecture or a task used to take every hand-in under it
 * with it (the database cascades from course to lectures to tasks to
 * hand-ins). This guard counts the hand-ins first; the three delete actions
 * refuse while any exist and point the admin at the safe choice instead
 * (draft course, hidden lecture, No task).
 *
 * It works on its own, before the database rule in
 * supabase/migrations_pending/2026_12_15_keep_student_work.sql is pasted.
 * After that file is pasted the database refuses such a delete too (a
 * foreign key error, code 23503), which `isKeptByDatabase` recognises so the
 * admin sees the same plain line.
 */

export type DeleteKind = "course" | "lecture" | "task";

export type StudentWork =
  | { ok: true; handIns: number; tasks: number; lectures: number }
  | { ok: false };

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the untyped Supabase client, or a fake in tests
type Db = SupabaseClient<any, any, any> | { from: (t: string) => any };

/** How many hand-ins hang under a course, lecture or task. `{ ok: false }` when any read failed. */
export async function countStudentWork(db: Db, kind: DeleteKind, id: string): Promise<StudentWork> {
  let lectureIds: string[] = [];
  let taskIds: string[] = [];

  if (kind === "task") {
    taskIds = [id];
  } else {
    if (kind === "lecture") {
      lectureIds = [id];
    } else {
      const lessons = await allRows<{ id: string }>(() => db.from("lessons").select("id").eq("course_id", id).order("id"));
      if (lessons.error || !lessons.data) return { ok: false };
      lectureIds = lessons.data.map((r) => r.id);
    }
    const tasks = await allRowsIn<{ id: string }>(lectureIds, (chunk) => db.from("assignments").select("id").in("lesson_id", chunk).order("id"));
    if (tasks.error || !tasks.data) return { ok: false };
    taskIds = tasks.data.map((r) => r.id);
  }

  let handIns = 0;
  for (let i = 0; i < taskIds.length; i += IN_CHUNK) {
    const chunk = taskIds.slice(i, i + IN_CHUNK);
    const r = (await db.from("submissions").select("id", { count: "exact", head: true }).in("assignment_id", chunk)) as {
      count: number | null;
      error: unknown;
    };
    if (r.error || typeof r.count !== "number") return { ok: false };
    handIns += r.count;
  }
  return { ok: true, handIns, tasks: taskIds.length, lectures: lectureIds.length };
}

/** How many students have watched this lecture (admins and test accounts are not counted). Null when it could not be read. */
export async function countWatched(db: Db, lessonId: string): Promise<number | null> {
  const seen = await allRows<{ user_id: string; watched_seconds: number | null; is_completed: boolean | null }>(() => db.from("progress").select("user_id, watched_seconds, is_completed").eq("lesson_id", lessonId).order("user_id"));
  if (seen.error || !seen.data) return null;
  const ids = seen.data.filter((p) => Number(p.watched_seconds) > 0 || p.is_completed).map((p) => p.user_id);
  if (!ids.length) return 0;
  const people = await allRowsIn<{ id: string; role: string | null; is_test?: boolean | null }>(ids, (chunk) => db.from("profiles").select("id, role, is_test").in("id", chunk).order("id"));
  if (people.error || !people.data) return null;
  return people.data.filter((p) => p.role !== "admin" && p.role !== "view_admin" && !p.is_test).length;
}

const NOUN: Record<DeleteKind, string> = { course: "course", lecture: "lecture", task: "task" };
const INSTEAD: Record<DeleteKind, string> = {
  course: "To keep their work, set the course to draft instead.",
  lecture: "To keep their work, set the lecture to Hidden instead.",
  task: "To keep their work, choose No task instead.",
};

/** The one line an admin sees when a delete is refused because students sent work. */
export function keptWorkLine(kind: DeleteKind, handIns: number | null): string {
  const what = handIns === null ? "work" : handIns === 1 ? "1 hand-in" : `${handIns} hand-ins`;
  return `Students have sent ${what} in this ${NOUN[kind]}, so it was not deleted. ${INSTEAD[kind]}`;
}

/** The line when the count itself could not be read: nothing is deleted. */
export function couldNotCheckLine(kind: DeleteKind): string {
  return `Could not check this ${NOUN[kind]} for student work, so nothing was deleted. Press Try again.`;
}

/** The database refused the delete because rows still point at it (after keep_student_work.sql). */
export function isKeptByDatabase(error: unknown): boolean {
  return Boolean(error && typeof error === "object" && (error as { code?: string }).code === "23503");
}

const TABLE: Record<DeleteKind, string> = { course: "courses", lecture: "lessons", task: "assignments" };

/**
 * The whole safe delete: count, refuse when students sent work (or when the admin
 * was not told how many watched a lecture), delete, and
 * leave a history row (admin_audit_log) naming what was deleted. `failed` is
 * the caller's own plain line for any other failure.
 */
export async function guardedDelete(
  db: Db,
  kind: DeleteKind,
  id: string,
  opts: { failed: string; actor: { id: string; email: string | null } | null; details?: Record<string, unknown>; /** A lecture: how many students the warning said have watched it. */ toldWatched?: number },
): Promise<{ error: string | null; /** Refused only because the admin was not told this number yet. */ watched?: number }> {
  const work = await countStudentWork(db, kind, id);
  if (!work.ok) return { error: couldNotCheckLine(kind) };
  if (work.handIns > 0) return { error: keptWorkLine(kind, work.handIns) };

  // The watch record goes with a lecture (the database cascades), so never without the admin having read how many it is.
  const watched = kind === "lecture" ? await countWatched(db, id) : 0;
  if (watched === null) return { error: couldNotCheckLine(kind) };
  if (watched > (opts.toldWatched ?? 0)) return { error: `${studentsHave(watched)} watched this lecture. Their watch record is deleted too. Nothing was deleted yet.`, watched };

  // Which video files go with it: read before the rows are gone.
  const files = kind === "task" ? [] : await filesUnder(db, kind, id);

  const table = TABLE[kind];
  const before = (await db.from(table).select("title").eq("id", id).maybeSingle()) as { data: { title?: string | null } | null };
  const { data, error } = (await db.from(table).delete().eq("id", id).select("id")) as { data: unknown[] | null; error: unknown };
  if (isKeptByDatabase(error)) return { error: keptWorkLine(kind, null) };
  if (error || !data?.length) return { error: opts.failed };

  await auditQuietly(db as SupabaseClient, {
    action: `${kind}.deleted`,
    targetType: table,
    targetId: id,
    details: { title: before?.data?.title ?? null, lectures: work.lectures, tasks: work.tasks, handIns: 0, ...(kind === "lecture" ? { watched } : {}), ...(opts.details ?? {}) },
    actor: opts.actor,
  });
  if (files.length) await inTheBackground(() => removeFiles(db, files));
  return { error: null };
}

/** The video files of a lecture, or of every lecture in a course. Empty when they could not be read: the delete goes on. */
async function filesUnder(db: Db, kind: DeleteKind, id: string): Promise<StoredVideo[]> {
  try {
    if (kind === "lecture") return await filesOfLectures(db, [id]);
    const lessons = await allRows<{ id: string }>(() => db.from("lessons").select("id").eq("course_id", id).order("id"));
    return await filesOfLectures(db, (lessons.data ?? []).map((l) => l.id));
  } catch {
    return [];
  }
}

/** After the answer is sent when there is a request (a long lecture has thousands of pieces), else at once. */
async function inTheBackground(run: () => Promise<unknown>): Promise<void> {
  try {
    after(run);
  } catch {
    await run();
  }
}
