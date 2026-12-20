/**
 * "Set up" on a cohort's Overview: what is done and what is left before the
 * cohort can run, each line a link to the screen that finishes it with this
 * cohort already picked. Plain rules, no database: the page reads the numbers
 * and passes them in. A part the page could not read (the clinic is not
 * switched on, a read failed) is left out instead of shown as not done.
 */

export type CohortSetupInput = {
  cohortId: string;
  members: number;
  /** Lectures shared with the cohort, and how many lectures its course has (null: no course linked). */
  lecturesShared: number;
  lecturesInCourse: number | null;
  startsOn: string | null;
  /** Null when the clinic numbers could not be read. */
  clinic: {
    students: number;
    withBatch: number;
    withLeaves: number;
    withCases: number;
    seatsSet: boolean | null;
    teams: number | null;
    timetableSlots: number | null;
  } | null;
};

export type SetupLine = { id: string; label: string; done: boolean; detail: string; href: string };

const of = (n: number, total: number) => (total > 0 && n >= total ? `All ${total}` : `${n} of ${total}`);

export function cohortSetup(i: CohortSetupInput): SetupLine[] {
  const base = `/admin/cohorts/${i.cohortId}`;
  const q = `?cohort=${i.cohortId}`;
  const lines: SetupLine[] = [
    { id: "members", label: "Add students", done: i.members > 0, detail: i.members > 0 ? `${i.members} added` : "Nobody yet", href: `${base}?tab=members` },
    {
      id: "lectures",
      label: "Share lectures",
      done: i.lecturesShared > 0,
      detail: i.lecturesInCourse ? `${i.lecturesShared} of ${i.lecturesInCourse} shared` : i.lecturesShared > 0 ? `${i.lecturesShared} shared` : "None shared yet",
      href: `${base}?tab=lectures`,
    },
    { id: "dates", label: "Set the start date", done: Boolean(i.startsOn), detail: i.startsOn ? `Starts ${i.startsOn}` : "No start date", href: `${base}?tab=settings` },
  ];
  const c = i.clinic;
  if (!c) return lines;
  const n = c.students;
  if (c.timetableSlots !== null) lines.push({ id: "timetable", label: "Make the clinic timetable", done: c.timetableSlots > 0, detail: c.timetableSlots > 0 ? `${c.timetableSlots} weekly ${c.timetableSlots === 1 ? "session" : "sessions"}` : "No sessions yet", href: `/admin/clinic/timetable${q}` });
  if (n > 0) {
    lines.push({ id: "leaves", label: "Set leaves allowed", done: c.withLeaves >= n, detail: `${of(c.withLeaves, n)} students have leaves set`, href: `/admin/clinic/allowances${q}` });
    lines.push({ id: "batch", label: "Set morning or evening", done: c.withBatch >= n, detail: `${of(c.withBatch, n)} students have a time of day`, href: `/admin/clinic/teams${q}${c.withBatch < n ? "&show=nobatch" : ""}` });
    lines.push({ id: "cases", label: "Set OPD cases to do", done: c.withCases >= n, detail: `${of(c.withCases, n)} students have a case count`, href: `/admin/clinic/opd${q}` });
  }
  if (c.seatsSet !== null) lines.push({ id: "seats", label: "Set OPD seats", done: c.seatsSet, detail: c.seatsSet ? "Seats are set" : "No seats on any day", href: `/admin/clinic/opd${q}` });
  if (c.teams !== null) lines.push({ id: "teams", label: "Make OPD teams", done: c.teams > 0, detail: c.teams > 0 ? `${c.teams} ${c.teams === 1 ? "team" : "teams"}` : "No teams yet", href: `/admin/clinic/teams${q}` });
  return lines;
}

/** "5 of 8 done", and the first line still open (the one to do next). */
export function setupSummary(lines: readonly SetupLine[]): { done: number; total: number; next: SetupLine | null } {
  return { done: lines.filter((l) => l.done).length, total: lines.length, next: lines.find((l) => !l.done) ?? null };
}
