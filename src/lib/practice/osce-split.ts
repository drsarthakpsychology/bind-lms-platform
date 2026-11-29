import type { OsceStation } from "./osce";

/**
 * An OSCE station in two parts for the website: what the student needs
 * while the clock runs, and what is shown only after it (the role player's
 * brief, the cues said only when asked, a strong performance step by step).
 * Pure. The app API still sends whole stations (older app builds read the
 * debrief from the start payload).
 */
export type OsceStart = Omit<OsceStation, "role_brief" | "cues" | "walk">;
export type OsceDebrief = Pick<OsceStation, "id" | "role_brief" | "cues" | "walk">;

export function osceStartOf(s: OsceStation): OsceStart {
  const start: OsceStation = { ...s };
  delete start.role_brief;
  delete start.cues;
  delete start.walk;
  return start;
}

export function osceDebriefOf(s: OsceStation): OsceDebrief {
  return { id: s.id, ...(s.role_brief ? { role_brief: s.role_brief } : {}), ...(s.cues?.length ? { cues: s.cues } : {}), ...(s.walk?.length ? { walk: s.walk } : {}) };
}
