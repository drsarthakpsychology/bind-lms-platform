import "server-only";
import type { Profile } from "@/lib/auth/session";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { loadStudentAccess } from "@/lib/cohorts/access";
import { isTransient } from "@/lib/save/retry";
import { lessonClosed } from "@/lib/course/lesson-open";
import { decideContentAccess } from "@/lib/course/content-rules";

export { decideContentAccess } from "@/lib/course/content-rules";

/**
 * May this person open content of this course: a handout, a task, a hand-in?
 * One answer for every such door (handouts in src/lib/media/material-serve.ts,
 * tasks and hand-ins in src/lib/course/assignment.ts and the lecture actions).
 *
 * Lecture access moved to cohorts, but a course enrolment row is still what
 * the old table rules ask for, and students placed in a cohort often have
 * none. So the answer is decided here, from the same rules as
 * canAccessLesson (src/lib/enrollment.ts) and src/lib/cohorts/rules.ts:
 *  - admin: yes;
 *  - the course must be published;
 *  - content of one lecture (`lessonId`): the lecture must be open now
 *    (src/lib/course/lesson-open.ts), and a grant, else the cohort rule for
 *    people in a cohort, else enrolment or a lectures-only account;
 *  - course-wide content: enrolment, a lectures-only account, or at least one
 *    lecture of this course shared with my cohort or given to me.
 *
 * Answers "retry" when a read failed for a passing reason (nothing decided).
 */
export async function mayOpenCourseContent(
  profile: NonNullable<Profile>,
  target: { courseId: string; coursePublished: boolean; lessonId?: string | null; /** The lecture's status, when the caller has read it already. Left out: read here. */ lessonStatus?: string | null },
): Promise<boolean | "retry"> {
  if (profile.role === "admin") return true;
  if (!target.coursePublished || !target.courseId) return false;
  if (target.lessonId) {
    let status: unknown = target.lessonStatus;
    if (status === undefined) {
      try {
        const db = process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : await createClient();
        const { data, error } = await db.from("lessons").select("status").eq("id", target.lessonId).maybeSingle();
        if (error) return "retry";
        if (!data) return false;
        status = (data as { status?: unknown }).status;
      } catch {
        return "retry";
      }
    }
    if (lessonClosed(status)) return false;
  }
  const access = await loadStudentAccess(profile.id);

  // Lecture ids of this course that my cohorts or grants reach (course-wide content only).
  let courseLessonIds: Set<string> | undefined;
  if (!target.lessonId) {
    const mine = [...new Set([...access.cohortLessonIds, ...access.grantedLessonIds])];
    courseLessonIds = new Set();
    if (mine.length) {
      try {
        const db = process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : await createClient();
        const { data, error } = await db.from("lessons").select("id").eq("course_id", target.courseId).in("id", mine.slice(0, 500));
        if (error && isTransient(error)) return "retry";
        for (const r of (data ?? []) as { id: string }[]) courseLessonIds.add(r.id);
      } catch {
        return "retry";
      }
    }
  }

  const needsEnrolment =
    profile.scope !== "lectures_only" &&
    decideContentAccess({ isAdmin: false, published: true, lecturesOnly: false, enrolled: false, access, lessonId: target.lessonId ?? null, courseLessonIds }) === false;
  let enrolled = false;
  if (needsEnrolment) {
    const supabase = await createClient();
    const { data, error } = await supabase.from("course_enrollments").select("course_id").eq("user_id", profile.id).eq("course_id", target.courseId).maybeSingle();
    if (!data && error && isTransient(error)) return "retry";
    enrolled = Boolean(data);
  }
  return decideContentAccess({
    isAdmin: false,
    published: true,
    lecturesOnly: profile.scope === "lectures_only",
    enrolled,
    access,
    lessonId: target.lessonId ?? null,
    courseLessonIds,
  });
}
