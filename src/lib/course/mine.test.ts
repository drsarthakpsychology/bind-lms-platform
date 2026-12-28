import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ answers: {} as Record<string, { data: unknown; error: unknown }> }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/db/keep-for-page", () => ({ keepForPage: (_k: string, load: () => unknown) => load() }));
vi.mock("@/lib/cohorts/access", () => ({ loadStudentAccess: async () => ({}), visibleCourseIds: async (_u: string, _a: boolean, _all: string[], legacy: string[]) => legacy }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: (t: string) => {
      const q = { select: () => q, eq: () => q, order: () => q, then: (ok: (v: unknown) => unknown) => Promise.resolve(h.answers[t]).then(ok) };
      return q;
    },
  }),
}));

import { loadMyCourses } from "./mine";

const me = { id: "s1", role: "student" as const };
const course = { id: "c1", title: "Course", is_published: true };
beforeEach(() => {
  h.answers = { courses: { data: [course], error: null }, course_enrollments: { data: [{ course_id: "c1" }], error: null } };
});

describe("loadMyCourses", () => {
  it("lists the student's courses, and an empty list only when there are none", async () => {
    expect(await loadMyCourses(me, "full")).toEqual([course]);
    h.answers.course_enrollments = { data: [], error: null };
    expect(await loadMyCourses(me, "full")).toEqual([]);
  });
  it.each(["courses", "course_enrollments"])("throws when %s cannot be read, never an empty list", async (table) => {
    h.answers[table] = { data: null, error: { code: "42501", message: "permission denied" } };
    await expect(loadMyCourses(me, "full")).rejects.toThrow("could not read the courses");
  });
});
