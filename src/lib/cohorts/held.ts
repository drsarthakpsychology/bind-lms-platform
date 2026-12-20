/**
 * Which lectures one person can watch right now, and why, as plain rules (no
 * database here, so it can be tested). The admin screens (website and app)
 * and the roster counts all read this, so "4 lectures" on one screen is the
 * same 4 on every other.
 *
 * A lecture counts as open when it is unlocked (or has no status), has a
 * video or text, and its course is published: the same lectures the student's
 * own Lectures page lets them open (src/components/course/course-overview.tsx).
 */

export type HeldLesson = {
  id: string;
  title: string;
  course_id: string;
  course_title: string;
  week: number | null;
  status: string | null;
  /** Has a video or text. Missing = treated as yes (older callers). */
  playable?: boolean;
  /** The course is published. Missing = treated as yes (older callers). */
  coursePublished?: boolean;
};

/** Why a lecture someone holds cannot be opened yet. */
export type ClosedWhy = "locked" | "hidden" | "empty" | "course_hidden";

export type HeldLecture = {
  id: string;
  title: string;
  courseId: string;
  courseTitle: string;
  week: number | null;
  /** The person's own cohorts this lecture is shared with. */
  fromCohorts: { id: string; name: string }[];
  /** Given to this one person (a grant). */
  given: boolean;
  /** They can open it right now. */
  open: boolean;
  /** Set when not open. */
  closed?: ClosedWhy;
};

/** Why this lecture cannot be opened, or null when it can. */
export function closedWhy(l: HeldLesson): ClosedWhy | null {
  if (l.status === "hidden") return "hidden";
  if (l.status === "live") return "locked";
  if (l.coursePublished === false) return "course_hidden";
  if (l.playable === false) return "empty";
  return null;
}

export function isOpenLesson(l: HeldLesson): boolean {
  return closedWhy(l) === null;
}

/**
 * Every lecture this person holds, in teaching order (the order of `lessons`).
 * `links` maps a cohort id to the lecture ids shared with it; only the
 * person's own cohorts are read from it. Grants or links to a lecture that no
 * longer exists are left out (they can never be watched).
 */
export function heldLectures(input: {
  lessons: HeldLesson[];
  myCohorts: { id: string; name: string }[];
  links: Map<string, Iterable<string>>;
  grants: Iterable<string>;
}): HeldLecture[] {
  const given = new Set(input.grants);
  const via = new Map<string, { id: string; name: string }[]>();
  for (const c of input.myCohorts) {
    for (const lessonId of input.links.get(c.id) ?? []) {
      const list = via.get(lessonId);
      if (list) {
        if (!list.some((x) => x.id === c.id)) list.push(c);
      } else via.set(lessonId, [c]);
    }
  }
  const out: HeldLecture[] = [];
  for (const l of input.lessons) {
    const from = via.get(l.id) ?? [];
    const isGiven = given.has(l.id);
    if (!from.length && !isGiven) continue;
    const why = closedWhy(l);
    out.push({
      id: l.id,
      title: l.title,
      courseId: l.course_id,
      courseTitle: l.course_title,
      week: l.week,
      fromCohorts: from,
      given: isGiven,
      open: why === null,
      ...(why ? { closed: why } : {}),
    });
  }
  return out;
}

/** How many held lectures are open, and how many of those they have finished. */
export function heldCounts(held: HeldLecture[], completed: Set<string> | undefined): { open: number; done: number } {
  let open = 0;
  let done = 0;
  for (const h of held) {
    if (!h.open) continue;
    open++;
    if (completed?.has(h.id)) done++;
  }
  return { open, done };
}

/** One short line for where a lecture comes from: "Cohort 2", "Given to them", "Cohort 1 and given to them". */
export function heldSource(h: Pick<HeldLecture, "fromCohorts" | "given">): string {
  const names = h.fromCohorts.map((c) => c.name);
  const cohorts = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : (names[0] ?? "");
  if (cohorts && h.given) return `${cohorts}, and given to them`;
  if (cohorts) return cohorts;
  return h.given ? "Given to them" : "";
}

/** Plain words for a lecture that is held but cannot be opened. */
export const CLOSED_LABEL: Record<ClosedWhy, string> = {
  locked: "Locked for now",
  hidden: "Hidden",
  empty: "No video yet",
  course_hidden: "Course not published",
};
