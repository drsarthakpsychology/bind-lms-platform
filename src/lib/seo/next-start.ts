/**
 * The one place for the next start date shown on the public website: the
 * homepage, /psychology-internship and /waitlist all read it.
 *
 * TO ANNOUNCE A NEW DATE: change NEXT_START. Nothing else needs editing.
 * After `lastDay` (India time) the pages stop showing the date by themselves
 * and say the date is given on the call, so an old date can never stay up.
 */
export type AnnouncedStart = {
  /** "Cohort Two" */
  cohort: string;
  /** "First week of December 2026" */
  long: string;
  /** "Dec 2026" */
  short: string;
  /** "December", for "See you in December!" */
  month: string;
  /** The last day this date is still ahead or under way, YYYY-MM-DD. */
  lastDay: string;
};

export const NEXT_START: AnnouncedStart | null = {
  cohort: "Cohort Two",
  long: "First week of December 2026",
  short: "Dec 2026",
  month: "December",
  lastDay: "2026-12-07",
};

/** The announced start, or null when there is none or it has passed. */
export function upcomingStart(now: Date = new Date(), start: AnnouncedStart | null = NEXT_START): AnnouncedStart | null {
  if (!start) return null;
  return now.getTime() <= new Date(`${start.lastDay}T23:59:59+05:30`).getTime() ? start : null;
}

/** Every start-date phrase the pages use, true on the day they are read. */
export function startFacts(now: Date = new Date(), start: AnnouncedStart | null = NEXT_START) {
  const next = upcomingStart(now, start);
  if (!next) {
    return {
      label: "By invitation",
      byInvitation: "By invitation",
      starts: "You get the next date on the call",
      statusLong: "By invitation",
      statusShort: "By invitation",
      sentence: "We tell you the next start date on the call.",
      goodbye: "See you soon!",
    };
  }
  return {
    label: next.cohort,
    byInvitation: `${next.cohort} \u00b7 by invitation`,
    starts: next.long,
    statusLong: `${next.cohort}\u00a0\u00b7 by invitation\u00a0\u00b7 starts ${next.long.charAt(0).toLowerCase()}${next.long.slice(1)}`,
    statusShort: `${next.cohort}\u00a0\u00b7 starts ${next.short}`,
    sentence: `Starts: ${next.long}.`,
    goodbye: `See you in ${next.month}!`,
  };
}
