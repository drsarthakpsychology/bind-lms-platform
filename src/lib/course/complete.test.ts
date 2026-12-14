import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));

const h = vi.hoisted(() => ({ user: null as unknown as TestDb, admin: null as unknown as TestDb }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ from: (t: string) => h.user.from(t) }),
  createAdminClient: () => ({ from: (t: string) => h.admin.from(t) }),
}));

import { completionBlock } from "./complete";

const L = "11111111-1111-4111-8111-111111111111";

beforeEach(() => {
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test");
  // The student's own client sees the lecture but not the task (enrolment-only table rule).
  h.user = makeTestDb({ lessons: [{ id: L, requires_assignment: true }], assignments: [], submissions: [] });
  h.admin = makeTestDb({ assignments: [{ id: "a1", lesson_id: L, is_published: true }], submissions: [] });
});

describe("completionBlock (P0: cohort students with no enrolment row)", () => {
  it("a required task the table rule hides still has to be handed in", async () => {
    expect(await completionBlock(L, "s1")).toBe("needs_submission");
  });
  it("any hand-in, of any status, lets the lecture be finished", async () => {
    h.admin.tables.submissions.push({ id: "x", assignment_id: "a1", user_id: "s1", status: "redo" });
    expect(await completionBlock(L, "s1")).toBe("ok");
  });
  it("another student's hand-in does not count", async () => {
    h.admin.tables.submissions.push({ id: "x", assignment_id: "a1", user_id: "s2", status: "pending_review" });
    expect(await completionBlock(L, "s1")).toBe("needs_submission");
  });
  it("a draft task never blocks", async () => {
    h.admin.tables.assignments[0].is_published = false;
    expect(await completionBlock(L, "s1")).toBe("ok");
  });
  it("no lock on the lecture: ok", async () => {
    h.user.tables.lessons[0].requires_assignment = false;
    expect(await completionBlock(L, "s1")).toBe("ok");
  });
});
