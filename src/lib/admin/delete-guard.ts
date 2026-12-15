import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { allRows, allRowsIn, IN_CHUNK } from "@/lib/db/all-rows";
import { auditQuietly } from "@/lib/auth/audit";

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
 * The whole safe delete: count, refuse when students sent work, delete, and
 * leave a history row (admin_audit_log) naming what was deleted. `failed` is
 * the caller's own plain line for any other failure.
 */
export async function guardedDelete(
  db: Db,
  kind: DeleteKind,
  id: string,
  opts: { failed: string; actor: { id: string; email: string | null } | null; details?: Record<string, unknown> },
): Promise<{ error: string | null }> {
  const work = await countStudentWork(db, kind, id);
  if (!work.ok) return { error: couldNotCheckLine(kind) };
  if (work.handIns > 0) return { error: keptWorkLine(kind, work.handIns) };

  const table = TABLE[kind];
  const before = (await db.from(table).select("title").eq("id", id).maybeSingle()) as { data: { title?: string | null } | null };
  const { data, error } = (await db.from(table).delete().eq("id", id).select("id")) as { data: unknown[] | null; error: unknown };
  if (isKeptByDatabase(error)) return { error: keptWorkLine(kind, null) };
  if (error || !data?.length) return { error: opts.failed };

  await auditQuietly(db as SupabaseClient, {
    action: `${kind}.deleted`,
    targetType: table,
    targetId: id,
    details: { title: before?.data?.title ?? null, lectures: work.lectures, tasks: work.tasks, handIns: 0, ...(opts.details ?? {}) },
    actor: opts.actor,
  });
  return { error: null };
}
