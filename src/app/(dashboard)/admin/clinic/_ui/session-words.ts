import type { ClinicSession } from "@/lib/clinic/types";

/**
 * "One day" or "Repeats weekly". A plain file on purpose: the Clinic overview
 * (a server page part) and the session screens (browser components) both call
 * it, and a server page cannot call a function that lives in a "use client" file.
 */
export const repeatTag = (s: Pick<ClinicSession, "slotId" | "origin">): string =>
  (s.slotId === undefined ? s.origin === "timetable" : Boolean(s.slotId)) ? "Repeats weekly" : "One day";

/** Who really got a notice, from the server's own count. Never says more than was sent. */
export function noticeLine(told: number | undefined): string {
  if (!told) return " No notice went out.";
  return ` ${told} ${told === 1 ? "student" : "students"} got a notice.`;
}
