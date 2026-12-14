import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import { NO_ACCESS_DATA, type StudentAccess } from "@/lib/cohorts/rules";

vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({ db: null as unknown as TestDb, fail: false }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: (t: string) => {
      if (h.fail) {
        const q: Record<string, unknown> = {};
        for (const m of ["select", "eq", "maybeSingle"]) q[m] = () => q;
        q.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: null, error: { code: "08006", message: "connection" } }).then(ok);
        return q;
      }
      return h.db.from(t);
    },
  }),
}));

import { handoutOpen, lecturePageView, oldLectureRule } from "./lecture-access";

const C = "course-1";
const lessons = [{ id: "L1" }, { id: "L2" }, { id: "L3" }];
const handouts = [
  { id: "m0", lesson_id: null, course_id: C, url: null, storage_path: "course.pdf" },
  { id: "m1", lesson_id: "L1", course_id: C, url: null, storage_path: "one.pdf" },
  { id: "m2", lesson_id: "L2", course_id: C, url: "https://x.org/two", storage_path: null },
  { id: "m3", lesson_id: "L3", course_id: C, url: null, storage_path: "three.pdf" },
  { id: "other", lesson_id: null, course_id: "course-2", url: null, storage_path: "other.pdf" },
];
const grantOnly: StudentAccess = { cohortIds: [], cohortLessonIds: new Set(), grantedLessonIds: new Set(["L2"]) };
const cohort: StudentAccess = { cohortIds: ["co1"], cohortLessonIds: new Set(["L1", "L3"]), grantedLessonIds: new Set() };
const view = (access: StudentAccess, oldRule: boolean, lessonId: string, isAdmin = false) => lecturePageView({ access, oldRule, isAdmin, courseId: C, lessonId, lessons, handouts });
const ids = (xs: { id: string }[]) => xs.map((x) => x.id);

describe("lecturePageView: the lecture page, per kind of account", () => {
  it("grant-only student (not enrolled): only the granted lecture, its handouts and course-wide ones", () => {
    const v = view(grantOnly, false, "L2");
    expect(v.allowed).toBe(true);
    expect(ids(v.lessons)).toEqual(["L2"]);
    expect(ids(v.handouts)).toEqual(["m0", "m2"]);
    // No url or storage path of another lecture's handout is passed on.
    expect(JSON.stringify(v.handouts)).not.toMatch(/one\.pdf|three\.pdf|other\.pdf/);
  });
  it("grant-only student: another lecture's page is refused, with nothing passed on", () => {
    const v = view(grantOnly, false, "L1");
    expect(v.allowed).toBe(false);
    expect(v.handouts).toEqual([]);
  });
  it("cohort student: their cohort's lectures, as before", () => {
    const v = view(cohort, false, "L1");
    expect(v.allowed).toBe(true);
    expect(ids(v.lessons)).toEqual(["L1", "L3"]);
    expect(ids(v.handouts)).toEqual(["m0", "m1", "m3"]);
    expect(view(cohort, true, "L2").allowed).toBe(false); // enrolment does not widen a cohort
  });
  it("enrolled student in no cohort: every lecture, as before", () => {
    const v = view(NO_ACCESS_DATA, true, "L3");
    expect(v.allowed).toBe(true);
    expect(ids(v.lessons)).toEqual(["L1", "L2", "L3"]);
    expect(ids(v.handouts)).toEqual(["m0", "m1", "m2", "m3"]);
  });
  it("lectures-only account (old rule true): every lecture, as before", () => {
    expect(ids(view(NO_ACCESS_DATA, true, "L1").lessons)).toEqual(["L1", "L2", "L3"]);
  });
  it("admin: everything, as before", () => {
    const v = view(NO_ACCESS_DATA, false, "L2", true);
    expect(v.allowed).toBe(true);
    expect(ids(v.lessons)).toEqual(["L1", "L2", "L3"]);
    expect(ids(v.handouts)).toEqual(["m0", "m1", "m2", "m3"]);
  });
  it("no cohort, no grant, not enrolled: refused", () => {
    expect(view(NO_ACCESS_DATA, false, "L1")).toEqual({ allowed: false, lessons: [], handouts: [] });
  });
});

describe("handoutOpen: the handout page and its Previous / Next", () => {
  it("grant-only: course-wide and the granted lecture's handouts only", () => {
    expect(handouts.filter((m) => handoutOpen(grantOnly, false, false, m.lesson_id)).map((m) => m.id)).toEqual(["m0", "m2", "other"]);
    expect(handoutOpen(grantOnly, false, false, "L1")).toBe(false);
  });
  it("enrolled, cohort and admin as before", () => {
    expect(handoutOpen(NO_ACCESS_DATA, true, false, "L1")).toBe(true);
    expect(handoutOpen(cohort, false, false, "L2")).toBe(false);
    expect(handoutOpen(NO_ACCESS_DATA, false, true, "L2")).toBe(true);
  });
});

describe("oldLectureRule", () => {
  beforeEach(() => {
    h.fail = false;
    h.db = makeTestDb({ course_enrollments: [] });
  });
  const student = { id: "s1", role: "student", scope: "full" } as never;
  it("enrolment decides for a full student", async () => {
    expect(await oldLectureRule(student, C)).toBe(false);
    h.db.tables.course_enrollments.push({ user_id: "s1", course_id: C });
    expect(await oldLectureRule(student, C)).toBe(true);
  });
  it("lectures-only accounts and admins: true without a read", async () => {
    h.fail = true;
    expect(await oldLectureRule({ id: "s1", role: "student", scope: "lectures_only" } as never, C)).toBe(true);
    expect(await oldLectureRule({ id: "a1", role: "admin", scope: "full" } as never, C)).toBe(true);
  });
  it("a failed read fails closed", async () => {
    h.fail = true;
    expect(await oldLectureRule(student, C)).toBe(false);
  });
});
