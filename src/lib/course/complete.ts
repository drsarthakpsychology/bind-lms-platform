import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isTransient } from "@/lib/save/retry";
import { taskDb } from "@/lib/course/assignment";

/**
 * May this student mark the lecture complete with the "Complete and continue"
 * button? Shared by the website (completeAndAdvance) and the mobile app
 * (POST /api/app/v1/lectures/:id/complete).
 *
 * A lecture that requires its assignment needs a submission first (any
 * status: grading is a separate admin step that must not stall the course).
 * A lecture the student cannot see (row level security) answers "not_found".
 * A read that failed for a passing reason (connection, timeout) answers
 * "retry": nothing is decided, the caller tries again later.
 *
 * The lecture itself is read with the person's own client (its rule is the
 * check). The task and the hand-in are read with the server key after that:
 * the task table's rule still asks for an enrolment row that students in a
 * cohort often lack, which used to let them skip the lock. A draft task
 * (not published) never blocks.
 */
export async function completionBlock(lessonId: string, userId: string): Promise<"ok" | "not_found" | "needs_submission" | "retry"> {
  const supabase = await createClient();
  const { data: lesson, error: lessonErr } = await supabase.from("lessons").select("requires_assignment").eq("id", lessonId).single();
  if (!lesson) return isTransient(lessonErr) ? "retry" : "not_found";
  if (!lesson.requires_assignment) return "ok";

  const db = await taskDb();
  const { data: assignment, error: assignmentErr } = await db.from("assignments").select("id, is_published").eq("lesson_id", lessonId).maybeSingle();
  if (assignmentErr && isTransient(assignmentErr)) return "retry";
  if (!assignment || !(assignment as { is_published?: boolean }).is_published) return "ok";

  const { data: submission, error: submissionErr } = await db
    .from("submissions")
    .select("id")
    .eq("assignment_id", assignment.id)
    .eq("user_id", userId)
    .maybeSingle();
  if (!submission && submissionErr && isTransient(submissionErr)) return "retry";
  return submission ? "ok" : "needs_submission";
}
