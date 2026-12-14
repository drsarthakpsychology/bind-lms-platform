import { canWatch, usesCohorts, type StudentAccess } from "@/lib/cohorts/rules";

/**
 * The plain rule behind mayOpenCourseContent (src/lib/course/content-access.ts).
 * Pure, tested in content-rules.test.ts.
 *
 * `lessonId` set: content of one lecture, the same rule as canAccessLesson.
 * `lessonId` null: course-wide content; `courseLessonIds` are the lectures of
 * this course my cohorts or grants reach.
 */
export function decideContentAccess(input: {
  isAdmin: boolean;
  published: boolean;
  lecturesOnly: boolean;
  enrolled: boolean;
  access: StudentAccess;
  lessonId: string | null;
  courseLessonIds?: Set<string>;
}): boolean {
  const { isAdmin, published, lecturesOnly, enrolled, access, lessonId, courseLessonIds } = input;
  if (isAdmin) return true;
  if (!published) return false;
  const legacy = lecturesOnly || enrolled;
  if (lessonId) {
    // Same order as canAccessLesson: a grant, then cohorts, then the old rules.
    if (access.grantedLessonIds.has(lessonId)) return true;
    if (usesCohorts(access)) return canWatch(access, lessonId, false);
    return legacy;
  }
  if (legacy) return true;
  return Boolean(courseLessonIds && courseLessonIds.size > 0);
}
