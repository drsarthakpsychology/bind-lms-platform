import "server-only";
import type { Profile } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { lessonClosed } from "@/lib/course/lesson-open";
import { canWatch, filterLessons, type StudentAccess } from "@/lib/cohorts/rules";

/**
 * The old lecture rule for people in no cohort: an enrolment in the course,
 * or a lectures-only account (admins: always). It must be worked out, never
 * assumed true: a student with only a single-lecture grant reaches the course
 * pages too (the course layout lets them in for that one lecture), and with
 * the rule forced to true they would get every lecture of the course.
 *
 * A failed enrolment read answers false here (the page then refuses, and a
 * reload tries again): these pages hand out handout links, so they fail closed.
 */
export async function oldLectureRule(profile: NonNullable<Profile>, courseId: string): Promise<boolean> {
  if (profile.role === "admin" || profile.scope === "lectures_only") return true;
  const supabase = await createClient();
  const { data, error } = await supabase.from("course_enrollments").select("course_id").eq("user_id", profile.id).eq("course_id", courseId).maybeSingle();
  if (error) return false;
  return Boolean(data);
}

type HandoutRow = { lesson_id: string | null; course_id: string | null };

/**
 * What one lecture page may show this person. Pure (tested in
 * lecture-access.test.ts).
 *  - `allowed`: may they open this lecture at all (same rule as canAccessLesson);
 *  - `lessons`: the picker and Previous / Next (only lectures they may open);
 *  - `handouts`: this course's handouts that are course-wide, or tied to a
 *    lecture they may open and that is open now. Nothing else is passed on (no url or storage path
 *    of a handout they may not open).
 */
export function lecturePageView<L extends { id: string; status?: string | null }, M extends HandoutRow>(input: {
  access: StudentAccess;
  oldRule: boolean;
  isAdmin: boolean;
  courseId: string;
  lessonId: string;
  lessons: L[];
  handouts: M[];
}): { allowed: boolean; lessons: L[]; handouts: M[] } {
  const { access, oldRule, isAdmin, courseId, lessonId } = input;
  const allowed = canWatch(access, lessonId, oldRule, isAdmin);
  const lessons = filterLessons(access, input.lessons, oldRule, isAdmin);
  const open = new Set(lessons.filter((l) => isAdmin || !lessonClosed(l.status)).map((l) => l.id));
  const handouts = input.handouts.filter((m) => m.course_id === courseId && (!m.lesson_id || open.has(m.lesson_id)));
  return { allowed, lessons, handouts: allowed ? handouts : [] };
}

/** May this person open a handout tied to this lecture (or a course-wide one)? For the handout page's own list. */
export function handoutOpen(access: StudentAccess, oldRule: boolean, isAdmin: boolean, lessonId: string | null, status?: string | null): boolean {
  if (lessonId && !isAdmin && lessonClosed(status)) return false;
  return !lessonId || canWatch(access, lessonId, oldRule, isAdmin);
}
