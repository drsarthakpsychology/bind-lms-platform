import type { ClinicSession } from "@/lib/clinic/types";

/**
 * "One day" or "Repeats weekly". A plain file on purpose: the Clinic overview
 * (a server page part) and the session screens (browser components) both call
 * it, and a server page cannot call a function that lives in a "use client" file.
 */
export const repeatTag = (s: Pick<ClinicSession, "slotId" | "origin">): string =>
  (s.slotId === undefined ? s.origin === "timetable" : Boolean(s.slotId)) ? "Repeats weekly" : "One day";
