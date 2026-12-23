import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { fakeDb, type FakeDb } from "@/lib/certificates/fake-db";
let db: FakeDb;
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => db }));
const ids = vi.hoisted(() => ({ hidden: new Set<string>(), removed: new Set<string>() }));
vi.mock("@/lib/people/sight", () => ({ adminSight: async () => ({ batches: [], hiddenCohorts: new Set(), hiddenPeople: ids.hidden, hiddenEmails: new Set() }) }));
vi.mock("@/lib/people/hidden-ids", () => ({ loadHiddenIds: async () => new Set<string>(), loadRemovedIds: async () => ids.removed }));

import { loadTaskRoster, loadTaskRosterAll } from "./task-roster";

const L = "lesson-1";
const C = "course-1";
const stu = (id: string, extra: Record<string, unknown> = {}) => ({ id, name: id.toUpperCase(), email: `${id}@x.co`, role: "student", scope: "full", status: "active", is_test: false, roll_number: null, ...extra });

beforeEach(() => {
  ids.hidden = new Set();
  ids.removed = new Set();
  db = fakeDb({
    lessons: [{ id: L, course_id: C, title: "Memory" }],
    courses: [{ id: C, is_published: true }],
    cohorts: [{ id: "co1", name: "Cohort 1" }, { id: "co2", name: "Cohort 2" }],
    lesson_cohorts: [{ lesson_id: L, cohort_id: "co1" }],
    cohort_members: [
      { user_id: "inCohort", cohort_id: "co1" },
      { user_id: "otherCohort", cohort_id: "co2" },
      { user_id: "enrolledOtherCohort", cohort_id: "co2" },
      { user_id: "blockedOne", cohort_id: "co1" },
      { user_id: "testOne", cohort_id: "co1" },
      { user_id: "adminOne", cohort_id: "co1" },
    ],
    lesson_grants: [{ lesson_id: L, user_id: "granted" }],
    course_enrollments: [{ course_id: C, user_id: "enrolledNoCohort" }, { course_id: C, user_id: "enrolledOtherCohort" }, { course_id: "other", user_id: "enrolledElsewhere" }],
    profiles: [
      stu("inCohort"),
      stu("otherCohort"),
      stu("enrolledOtherCohort"),
      stu("granted"),
      stu("enrolledNoCohort"),
      stu("enrolledElsewhere"),
      stu("lecturesOnly", { scope: "lectures_only" }),
      stu("nobody"),
      stu("blockedOne", { status: "blocked" }),
      stu("testOne", { is_test: true }),
      stu("adminOne", { role: "admin" }),
    ],
  });
});

describe("task roster: who can watch the lecture now", () => {
  it("is cohort members, grants, enrolled students with no cohort and lectures-only accounts", async () => {
    const all = await loadTaskRosterAll(L);
    expect(all.map((s) => s.id).sort()).toEqual(["enrolledNoCohort", "granted", "inCohort", "lecturesOnly"]);
  });

  it("leaves out a student in another cohort even when enrolled (cohort rule decides)", async () => {
    const all = await loadTaskRosterAll(L);
    expect(all.map((s) => s.id)).not.toContain("enrolledOtherCohort");
    expect(all.map((s) => s.id)).not.toContain("otherCohort");
  });

  it("leaves out blocked, test, removed, hidden and non-student accounts", async () => {
    ids.removed = new Set(["granted"]);
    ids.hidden = new Set(["lecturesOnly"]);
    const all = (await loadTaskRosterAll(L, { seenOnly: true })).map((s) => s.id).sort();
    expect(all).toEqual(["enrolledNoCohort", "inCohort"]);
  });

  it("Batches I see never changes who gets the task: only the screen list is shorter", async () => {
    ids.hidden = new Set(["inCohort"]);
    expect((await loadTaskRosterAll(L)).map((s) => s.id)).toContain("inCohort");
    expect((await loadTaskRoster(L)).students.map((s) => s.id)).not.toContain("inCohort");
  });

  it("is empty when the course is not published", async () => {
    db.tables.courses = [{ id: C, is_published: false }];
    expect(await loadTaskRosterAll(L)).toEqual([]);
  });

  it("carries name, email, roll number and cohort names", async () => {
    db.tables.profiles = db.tables.profiles.map((p) => (p.id === "inCohort" ? { ...p, roll_number: "R7" } : p));
    const s = (await loadTaskRosterAll(L)).find((x) => x.id === "inCohort")!;
    expect(s).toEqual({ id: "inCohort", name: "INCOHORT", email: "inCohort@x.co", rollNumber: "R7", cohorts: ["Cohort 1"] });
  });

  it("pages the roster: total is everyone, a page is a slice, page numbers are clamped", async () => {
    const p1 = await loadTaskRoster(L, { page: 1, pageSize: 3 });
    expect(p1).toMatchObject({ total: 4, page: 1, pageSize: 3 });
    expect(p1.students).toHaveLength(3);
    const p2 = await loadTaskRoster(L, { page: 2, pageSize: 3 });
    expect(p2.students).toHaveLength(1);
    expect(new Set([...p1.students, ...p2.students].map((s) => s.id)).size).toBe(4);
    expect((await loadTaskRoster(L, { page: 99, pageSize: 3 })).page).toBe(2);
  });
});
