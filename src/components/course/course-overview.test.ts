import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import type { StudentAccess } from "@/lib/cohorts/rules";

vi.mock("server-only", () => ({}));
vi.mock("@/components/course/course-library", () => ({ CourseLibrary: () => null }));

const C = "22222222-2222-4222-8222-222222222222";
const h = vi.hoisted(() => ({
  user: null as unknown as TestDb,
  admin: null as unknown as TestDb,
  access: null as unknown as StudentAccess,
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ from: (t: string) => h.user.from(t) }),
  createAdminClient: () => ({ from: (t: string) => h.admin.from(t) }),
}));
vi.mock("@/lib/cohorts/access", () => ({ loadStudentAccess: async () => h.access, loadMyCohorts: async () => [] }));

import { loadCourseOverview } from "./course-overview";

const student = { id: "s1", role: "student", scope: "full" } as never;
const lessons = [
  { id: "L1", title: "One", order_index: 1, video_storage_path: "v1", description: null, week: 1, status: "unlocked", course_id: C },
  { id: "L2", title: "Two", order_index: 2, video_storage_path: "v2", description: null, week: 1, status: "unlocked", course_id: C },
  { id: "L3", title: "Three", order_index: 3, video_storage_path: "v3", description: null, week: 1, status: "live", course_id: C },
];

beforeEach(() => {
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test");
  // The student's own client: lectures and progress, but no enrolment row and
  // the enrolment-only table rules hide every task and handout.
  h.user = makeTestDb({ courses: [{ id: C, title: "Course", is_published: true, weeks: 1 }], lessons, progress: [], submissions: [], course_enrollments: [], materials: [], assignments: [] });
  h.admin = makeTestDb({
    assignments: [
      { id: "a1", lesson_id: "L1", title: "Task one", submission_type: "linkedin", due_at: null, is_published: true },
      { id: "a2", lesson_id: "L2", title: "Task two", submission_type: "text", due_at: null, is_published: true },
      { id: "a3", lesson_id: "L3", title: "Locked task", submission_type: "text", due_at: null, is_published: true },
    ],
    submissions: [],
    materials: [
      { id: "m0", title: "Reading list", kind: "doc", format: "pdf", size_bytes: 1, lesson_id: null, week: 1, course_id: C },
      { id: "m1", title: "Slides one", kind: "doc", format: "pdf", size_bytes: 1, lesson_id: "L1", week: 1, course_id: C },
      { id: "m2", title: "Slides two", kind: "doc", format: "pdf", size_bytes: 1, lesson_id: "L2", week: 1, course_id: C },
    ],
  });
});

const taskIds = (m: Awaited<ReturnType<typeof loadCourseOverview>>) => (m?.weeks ?? []).flatMap((w) => w.assignments.map((a) => a.id));
const materialIds = (m: Awaited<ReturnType<typeof loadCourseOverview>>) => (m?.weeks ?? []).flatMap((w) => w.materials.map((x) => x.id));

describe("loadCourseOverview: tasks and handouts", () => {
  it("P0: a cohort student with no enrolment row sees the tasks and handouts of their lectures only", async () => {
    h.access = { cohortIds: ["co1"], cohortLessonIds: new Set(["L1", "L3"]), grantedLessonIds: new Set() };
    const m = await loadCourseOverview(C, student);
    expect(taskIds(m)).toEqual(["a1"]); // not L2 (another cohort), not L3 (locked)
    expect(materialIds(m).sort()).toEqual(["m0", "m1"]);
  });
  it("a student with only a single-lecture grant sees only that lecture and its task", async () => {
    h.access = { cohortIds: [], cohortLessonIds: new Set(), grantedLessonIds: new Set(["L2"]) };
    const m = await loadCourseOverview(C, student);
    expect((m?.weeks ?? []).flatMap((w) => w.lessons.map((l) => l.id))).toEqual(["L2"]);
    expect(taskIds(m)).toEqual(["a2"]);
  });
  it("an enrolled student in no cohort keeps every open lecture's task", async () => {
    h.access = { cohortIds: [], cohortLessonIds: new Set(), grantedLessonIds: new Set() };
    h.user.tables.course_enrollments.push({ user_id: "s1", course_id: C });
    const m = await loadCourseOverview(C, student);
    expect(taskIds(m).sort()).toEqual(["a1", "a2"]);
  });
});
