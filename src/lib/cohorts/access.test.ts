import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), cache: <T,>(fn: T) => fn }));

const h = vi.hoisted(() => ({
  members: [] as { cohort_id: string }[],
  grants: [] as { lesson_id: string }[],
  links: [] as { lesson_id: string; cohort_id: string }[],
  lessons: [] as { course_id: string }[],
  memberErr: null as null | { code?: string; message?: string },
  grantErr: null as null | { code?: string; message?: string },
  linkErr: null as null | { code?: string; message?: string },
}));

vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from: (t: string) => {
      const q: Record<string, unknown> = {
        select: () => q,
        eq: () => q,
        in: () => q,
        order: () => q,
      };
      if (t === "cohort_members") q.then = (ok: (v: unknown) => unknown) => Promise.resolve(h.memberErr ? { data: null, error: h.memberErr } : { data: h.members, error: null }).then(ok);
      else if (t === "lesson_grants") q.then = (ok: (v: unknown) => unknown) => Promise.resolve(h.grantErr ? { data: null, error: h.grantErr } : { data: h.grants, error: null }).then(ok);
      else if (t === "lessons") q.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: h.lessons, error: null }).then(ok);
      return q;
    },
  }),
}));

vi.mock("@/lib/db/all-rows", () => ({
  allRowsIn: async () => (h.linkErr ? { data: null, error: h.linkErr } : { data: h.links, error: null }),
}));

import { loadStudentAccess, visibleCourseIds } from "./access";

beforeEach(() => {
  h.members = [];
  h.grants = [];
  h.links = [];
  h.lessons = [];
  h.memberErr = null;
  h.grantErr = null;
  h.linkErr = null;
});

const MISSING = { code: "PGRST205", message: "Could not find the table in the schema cache" };
const TIMEOUT = { message: "fetch failed" };

describe("readStudentAccess status", () => {
  it("is ready on a successful read", async () => {
    expect((await loadStudentAccess("u1")).status).toBe("ready");
  });

  it("is missing (legacy rules keep working) when the cohort tables are not installed", async () => {
    h.memberErr = MISSING;
    h.grantErr = MISSING;
    expect((await loadStudentAccess("u1")).status).toBe("missing");
  });

  it("is unavailable on a transient read failure", async () => {
    h.memberErr = TIMEOUT;
    expect((await loadStudentAccess("u1")).status).toBe("unavailable");
  });

  it("is unavailable when the lesson_cohorts read fails for a passing reason", async () => {
    h.members = [{ cohort_id: "g1" }];
    h.linkErr = TIMEOUT;
    expect((await loadStudentAccess("u1")).status).toBe("unavailable");
  });
});

describe("visibleCourseIds", () => {
  it("fails closed (returns nothing) when the cohort read failed transiently", async () => {
    h.memberErr = TIMEOUT;
    expect(await visibleCourseIds("u1", false, ["c1", "c2"], ["c1", "c2"])).toEqual([]);
  });

  it("keeps the legacy rules when the cohort tables are missing", async () => {
    h.memberErr = MISSING;
    h.grantErr = MISSING;
    expect(await visibleCourseIds("u1", false, ["c1", "c2"], ["c1", "c2"])).toEqual(["c1", "c2"]);
  });

  it("keeps the legacy rules for a student genuinely in no cohort", async () => {
    expect(await visibleCourseIds("u1", false, ["c1"], ["c1"])).toEqual(["c1"]);
  });

  it("a cohort member sees only the courses that hold a watchable lesson", async () => {
    h.members = [{ cohort_id: "g1" }];
    h.links = [{ lesson_id: "L1", cohort_id: "g1" }];
    h.lessons = [{ course_id: "c1" }];
    expect(await visibleCourseIds("u1", false, ["c1", "c2"], ["c1", "c2"])).toEqual(["c1"]);
  });

  it("a lesson_cohorts failure never widens a cohort member's access", async () => {
    h.members = [{ cohort_id: "g1" }];
    h.linkErr = TIMEOUT;
    expect(await visibleCourseIds("u1", false, ["c1", "c2"], ["c1", "c2"])).toEqual([]);
  });

  it("admins see every published course", async () => {
    h.memberErr = TIMEOUT;
    expect(await visibleCourseIds("u1", true, ["c1", "c2"], [])).toEqual(["c1", "c2"]);
  });
});
