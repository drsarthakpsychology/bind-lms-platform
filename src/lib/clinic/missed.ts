import type { ClinicMySession } from "./types";
import { isOpdKind } from "./scannable";
import { daysBetween } from "./time";

/**
 * A class the student missed, and what the website offers then: its recording
 * when one is linked and they can open it, else all lectures, and a way to say
 * "I was there". The same words and rules as the phone app
 * (apps/mobile/src/next/day). No server-only imports.
 */

/** They had to come, it is over for them, and there is no mark, leave or online place. Never an OPD day: only the admin marks those. */
export function isMissed(s: ClinicMySession): boolean {
  if (isOpdKind(s.kind) || s.status === "cancelled" || !s.required || s.my.inAt || s.my.onlineHeld) return false;
  // Check-in closed before the end: they can not come in any more.
  return s.my.status === "absent" || (s.my.status === "upcoming" && Boolean(s.checkIn) && !s.open);
}

/** How long Today keeps naming it. */
const DAYS = 7;

/** The newest class they missed in the last week, or null. */
export function latestMiss(sessions: readonly ClinicMySession[], today: string): ClinicMySession | null {
  return (
    sessions
      .filter((s) => isMissed(s) && s.date <= today && daysBetween(s.date, today) <= DAYS)
      .sort((a, b) => (b.date + b.start).localeCompare(a.date + a.start))[0] ?? null
  );
}

/** Where a missed class is caught up. Without the lecture's course there is no page to open, so that is all lectures too. */
export function catchUp(s: Pick<ClinicMySession, "recordingLessonId" | "recordingCourseId">): { word: string; href: string } {
  return s.recordingLessonId && s.recordingCourseId
    ? { word: "Watch the recording", href: `/courses/${encodeURIComponent(s.recordingCourseId)}/lessons/${encodeURIComponent(s.recordingLessonId)}` }
    : { word: "All lectures", href: "/courses" };
}
