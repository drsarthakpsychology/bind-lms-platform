import { beforeEach, describe, expect, it, vi } from "vitest";

const ID = "11111111-2222-3333-4444-555555555555";

const state = {
  profile: { id: "u1", role: "student", scope: "full" } as { id: string; role: string; scope: string },
  course: { id: ID, title: "C", is_published: true } as null | { id: string; title: string; is_published: boolean },
  enrolled: true,
  visible: [ID] as string[],
  order: [] as string[],
};

class NotFound extends Error {}
vi.mock("next/navigation", () => ({ usePathname: () => "/",
  notFound: () => {
    throw new NotFound("not found");
  },
}));
vi.mock("@/lib/auth/session", () => ({ getSession: async () => ({ status: "ok", profile: state.profile }) }));
vi.mock("@/lib/auth/session-redirect", () => ({ leaveWithoutSession: () => null }));
vi.mock("@/lib/cohorts/access", () => ({
  loadStudentAccess: async () => {
    state.order.push("access");
    return {};
  },
  visibleCourseIds: async (_u: string, isAdmin: boolean, ids: string[], legacy: string[]) => (isAdmin ? ids : state.visible.filter((x) => legacy.includes(x))),
}));

function query(table: string) {
  const q = {
    select: () => q,
    eq: () => q,
    single: async () => {
      state.order.push(`${table}:start`);
      await new Promise((r) => setTimeout(r, 5));
      state.order.push(`${table}:end`);
      return { data: state.course };
    },
    maybeSingle: async () => {
      state.order.push(`${table}:start`);
      await new Promise((r) => setTimeout(r, 5));
      state.order.push(`${table}:end`);
      return { data: state.enrolled ? { course_id: ID } : null };
    },
  };
  return q;
}
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ from: (t: string) => query(t) }) }));

import CourseLayout from "./layout";

const open = (id = ID) => CourseLayout({ params: Promise.resolve({ courseId: id }), children: "page" });

beforeEach(() => {
  state.profile = { id: "u1", role: "student", scope: "full" };
  state.course = { id: ID, title: "C", is_published: true };
  state.enrolled = true;
  state.visible = [ID];
  state.order = [];
});

describe("course layout access (same rules, reads run together)", () => {
  it("an enrolled student opens a published course", async () => {
    await expect(open()).resolves.toBeTruthy();
  });

  it("a malformed id is not found before any read", async () => {
    await expect(open("nope")).rejects.toBeInstanceOf(NotFound);
    expect(state.order).toEqual([]);
  });

  it("a student who is not enrolled gets not found", async () => {
    state.enrolled = false;
    await expect(open()).rejects.toBeInstanceOf(NotFound);
  });

  it("an unpublished course is not found for a student, but opens for an admin", async () => {
    state.course = { id: ID, title: "C", is_published: false };
    await expect(open()).rejects.toBeInstanceOf(NotFound);
    state.profile = { id: "a1", role: "admin", scope: "full" };
    await expect(open()).resolves.toBeTruthy();
  });

  it("a missing course is not found", async () => {
    state.course = null;
    await expect(open()).rejects.toBeInstanceOf(NotFound);
  });

  it("the course, the enrolment and the cohort access start together, not one after another", async () => {
    await open();
    const firstEnd = state.order.findIndex((x) => x.endsWith(":end"));
    const before = state.order.slice(0, firstEnd);
    expect(before).toEqual(expect.arrayContaining(["courses:start", "course_enrollments:start", "access"]));
  });
});
