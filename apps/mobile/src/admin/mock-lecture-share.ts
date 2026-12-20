/**
 * Demo answers for lecture sharing (screens/lecture-share.tsx), in the
 * server's shapes: Cohort One's four lectures, Cohort Two's own one, and the
 * lectures given to single students. Saves change this state, as the server would.
 */
import type { RawResponse } from "@/api/client";
import type {
  AdminCohortLectures,
  AdminHeldLecture,
  AdminLectureItem,
  AdminPersonLectures,
} from "@/api/contract";

type Ok = <T>(data: T, status?: number) => RawResponse;
type Fail = (
  status: number,
  code: "not_found" | "conflict" | "bad_request" | "forbidden",
  message: string,
) => RawResponse;

const LESSONS: AdminLectureItem[] = [
  {
    id: "l1",
    title: "History taking",
    courseId: "k",
    courseTitle: "Clinical Psychology",
    week: 1,
    state: "open",
  },
  {
    id: "l2",
    title: "The mental state examination",
    courseId: "k",
    courseTitle: "Clinical Psychology",
    week: 1,
    state: "open",
  },
  {
    id: "l3",
    title: "Mood disorders",
    courseId: "k",
    courseTitle: "Clinical Psychology",
    week: 2,
    state: "open",
  },
  {
    id: "l4",
    title: "Psychotic disorders",
    courseId: "k",
    courseTitle: "Clinical Psychology",
    week: 2,
    state: "open",
  },
  {
    id: "l5",
    title: "Case formulation",
    courseId: "k",
    courseTitle: "Clinical Psychology",
    week: 3,
    state: "locked",
  },
];
const NAMES: Record<string, string> = { c1: "Cohort One", c2: "Cohort Two" };

export const lectureShareState = {
  links: new Map<string, Set<string>>([
    ["c1", new Set(["l1", "l2", "l3", "l4"])],
    ["c2", new Set(["l1"])],
  ]),
  grants: new Map<string, Set<string>>(),
  completed: new Map<string, string | null>(),
  reset() {
    this.links = new Map([
      ["c1", new Set(["l1", "l2", "l3", "l4"])],
      ["c2", new Set(["l1"])],
    ]);
    this.grants = new Map();
    this.completed = new Map();
  },
};

function cohortList(id: string, canWrite: boolean): AdminCohortLectures {
  const shared = lectureShareState.links.get(id) ?? new Set<string>();
  const items = LESSONS.map((l) => ({ ...l, shared: shared.has(l.id) }));
  return {
    v: 1,
    cohortId: id,
    cohortName: NAMES[id] ?? "Cohort",
    canWrite,
    sharedCount: items.filter((i) => i.shared).length,
    items,
  };
}

function personList(
  id: string,
  cohorts: { id: string; name: string }[],
  canWrite: boolean,
): AdminPersonLectures {
  const given = lectureShareState.grants.get(id) ?? new Set<string>();
  const held: AdminHeldLecture[] = [];
  const others: AdminLectureItem[] = [];
  for (const l of LESSONS) {
    const from = cohorts.filter((c) => lectureShareState.links.get(c.id)?.has(l.id));
    if (from.length || given.has(l.id))
      held.push({ ...l, fromCohorts: from, given: given.has(l.id) });
    else others.push(l);
  }
  return {
    v: 1,
    userId: id,
    canWrite,
    cohorts,
    openCount: held.filter((h) => h.state === "open").length,
    held,
    others,
  };
}

const ids = (v: unknown) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

export function lectureShareRoute(
  is: (method: string, pattern: string) => string[] | null,
  body: Record<string, unknown>,
  students: { id: string; cohorts: { id: string; name: string }[] }[],
  role: string,
  ok: Ok,
  fail: Fail,
): RawResponse | null {
  let m: string[] | null;
  const canWrite = role === "admin";
  if ((m = is("GET", "/admin/cohorts/:id/lectures")))
    return NAMES[m[0]!]
      ? ok(cohortList(m[0]!, canWrite))
      : fail(404, "not_found", "That cohort is not there any more.");
  if ((m = is("POST", "/admin/cohorts/:id/lectures"))) {
    if (!canWrite) return fail(403, "forbidden", "Only a Super Admin can share lectures.");
    const set = lectureShareState.links.get(m[0]!) ?? new Set<string>();
    for (const l of ids(body.lessonIds)) {
      if (body.shared === true) set.add(l);
      else set.delete(l);
    }
    lectureShareState.links.set(m[0]!, set);
    return ok(cohortList(m[0]!, true));
  }
  if ((m = is("PATCH", "/admin/cohorts/:id"))) {
    if (!canWrite)
      return fail(403, "forbidden", "Only the Super Admin can complete or reopen a cohort.");
    const done = Boolean(lectureShareState.completed.get(m[0]!));
    if (body.complete === true && done)
      return fail(409, "conflict", "This cohort is already completed.");
    if (body.reopen === true && !done)
      return fail(409, "conflict", "This cohort is not completed, so there is nothing to reopen.");
    lectureShareState.completed.set(
      m[0]!,
      body.complete === true ? new Date().toISOString() : null,
    );
    return ok({ id: m[0]! });
  }
  const person = (id: string) => students.find((s) => s.id === id);
  if ((m = is("GET", "/admin/students/:id/lectures"))) {
    const p = person(m[0]!);
    return p
      ? ok(personList(p.id, p.cohorts, canWrite))
      : fail(404, "not_found", "That student is not there any more.");
  }
  if ((m = is("POST", "/admin/students/:id/lectures"))) {
    if (!canWrite) return fail(403, "forbidden", "Only a Super Admin can give lectures.");
    const p = person(m[0]!);
    if (!p) return fail(404, "not_found", "That student is not there any more.");
    const set = lectureShareState.grants.get(p.id) ?? new Set<string>();
    for (const l of ids(body.lessonIds)) {
      if (body.give === true) set.add(l);
      else set.delete(l);
    }
    lectureShareState.grants.set(p.id, set);
    return ok(personList(p.id, p.cohorts, true));
  }
  return null;
}
