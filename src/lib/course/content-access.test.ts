import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import type { StudentAccess } from "@/lib/cohorts/rules";

vi.mock("server-only", () => ({}));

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
vi.mock("@/lib/cohorts/access", () => ({ loadStudentAccess: async () => h.access }));
vi.mock("@/lib/media/deliver", () => ({ streamFile: vi.fn(), contentTypeForKind: () => "application/pdf" }));
vi.mock("@/lib/media/material-stream-cache", () => ({ getMaterialStreamVerdict: () => null, setMaterialStreamVerdict: () => undefined }));

import { mayOpenCourseContent } from "./content-access";
import { checkMaterial } from "@/lib/media/material-serve";

const student = { id: "s1", role: "student", scope: "full" } as never;

beforeEach(() => {
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test");
  // The student's own client: no enrolment row, and the materials table rule hides every handout.
  h.user = makeTestDb({ course_enrollments: [], materials: [] });
  h.admin = makeTestDb({
    lessons: [{ id: "L1", course_id: C }, { id: "L2", course_id: C }],
    materials: [
      { id: "m-course", title: "Reading list", kind: "doc", course_id: C, lesson_id: null, storage_path: "x.pdf", courses: { is_published: true } },
      { id: "m-l1", title: "Slides 1", kind: "doc", course_id: C, lesson_id: "L1", storage_path: "y.pdf", courses: { is_published: true } },
      { id: "m-l2", title: "Slides 2", kind: "doc", course_id: C, lesson_id: "L2", storage_path: "z.pdf", courses: { is_published: true } },
    ],
  });
  h.access = { cohortIds: ["co1"], cohortLessonIds: new Set(["L1"]), grantedLessonIds: new Set() };
});

describe("mayOpenCourseContent", () => {
  it("cohort member with no enrolment: course-wide content of a course with one of their lectures", async () => {
    expect(await mayOpenCourseContent(student, { courseId: C, coursePublished: true })).toBe(true);
    expect(await mayOpenCourseContent(student, { courseId: "other", coursePublished: true })).toBe(false);
  });
  it("lecture content follows the cohort", async () => {
    expect(await mayOpenCourseContent(student, { courseId: C, coursePublished: true, lessonId: "L1" })).toBe(true);
    expect(await mayOpenCourseContent(student, { courseId: C, coursePublished: true, lessonId: "L2" })).toBe(false);
  });
  it("unpublished: no", async () => {
    expect(await mayOpenCourseContent(student, { courseId: C, coursePublished: false, lessonId: "L1" })).toBe(false);
  });
});

describe("checkMaterial (handouts) for a cohort student with no enrolment row", () => {
  it("opens the course handout and the handout of their lecture", async () => {
    expect(await checkMaterial(student, "m-course")).toMatchObject({ ok: true, material: { id: "m-course" } });
    expect(await checkMaterial(student, "m-l1")).toMatchObject({ ok: true, material: { id: "m-l1" } });
  });
  it("not the handout of another cohort's lecture", async () => {
    expect(await checkMaterial(student, "m-l2")).toEqual({ ok: false, reason: "This material isn't part of your lectures." });
  });
  it("a student in no cohort still needs the enrolment row", async () => {
    h.access = { cohortIds: [], cohortLessonIds: new Set(), grantedLessonIds: new Set() };
    expect((await checkMaterial(student, "m-course")).ok).toBe(false);
    h.user.tables.course_enrollments.push({ user_id: "s1", course_id: C });
    expect((await checkMaterial(student, "m-course")).ok).toBe(true);
  });
});
