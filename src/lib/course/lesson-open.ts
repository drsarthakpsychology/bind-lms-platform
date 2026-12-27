/**
 * Is a lecture open for students right now? The one rule for every door that
 * hands out a lecture or what belongs to it: the play permission, the video
 * stream, the app, the handouts. Pure.
 *
 *  - `hidden` (also a lecture that opens later by itself): it does not exist for a student;
 *  - `live`: "coming soon", they see its name with a lock;
 *  - anything else, also no value at all (rows older than the column): open.
 *
 * Whether it is THIS person's lecture (batch, single lecture, enrolment) is
 * decided apart from this, and both must say yes. Admins are not asked.
 */
export type LessonClosed = "hidden" | "live";

export function lessonClosed(status: unknown): LessonClosed | null {
  return status === "hidden" || status === "live" ? status : null;
}

/** Accounts that may look at a lecture before students can. */
export const seesClosedLessons = (role: string | null | undefined): boolean => role === "admin" || role === "view_admin";
