import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));

const h = vi.hoisted(() => ({ db: null as unknown as TestDb, failOn: new Set<string>() }));
vi.mock("@/lib/auth/guards", () => ({ requireSuperAdmin: async () => ({ id: "me", email: "me@x.co", role: "admin" }) }));
vi.mock("@/lib/app-url", () => ({ appUrl: () => "https://example.test" }));
vi.mock("@/lib/auth/roster", () => ({
  deriveName: (e: string) => e.split("@")[0],
  generateCredential: () => "x",
  sendCredentialEmails: async () => ({ sent: 0, results: [] }),
  sendResendEmail: async () => undefined,
}));

/** The shared test database, with a chosen "table:op" made to fail like a database error. */
function from(table: string) {
  const q = h.db.from(table) as unknown as Record<string, (...a: unknown[]) => unknown> & PromiseLike<unknown>;
  let op = "select";
  for (const name of ["insert", "upsert", "delete", "update"]) {
    const orig = q[name].bind(q);
    q[name] = (...a: unknown[]) => {
      op = name;
      return orig(...a);
    };
  }
  const then = q.then.bind(q);
  (q as { then: unknown }).then = (ok: (v: unknown) => unknown, bad?: (e: unknown) => unknown) =>
    h.failOn.has(`${table}:${op}`) ? Promise.resolve({ data: null, error: { message: "database said no" } }).then(ok, bad) : then(ok, bad);
  return q;
}
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from,
    auth: { admin: { createUser: async ({ email }: { email: string }) => ({ data: { user: { id: `new-${email}` } }, error: null }) } },
  }),
}));

import { addPeopleToCohort, setPersonCohorts } from "./actions";

beforeEach(() => {
  h.failOn = new Set();
  h.db = makeTestDb({
    cohorts: [
      { id: "old", course_id: "course-a" },
      { id: "new", course_id: "course-b" },
    ],
    cohort_members: [{ cohort_id: "old", user_id: "u1" }],
    course_enrollments: [{ user_id: "u1", course_id: "course-a" }],
    profiles: [{ id: "u1", email: "u1@x.co" }],
    credential_invites: [],
  });
});

const membership = () => h.db.tables.cohort_members.filter((m) => m.user_id === "u1").map((m) => m.cohort_id);

describe("setPersonCohorts (moving a person between cohorts)", () => {
  it("adds the new cohort and enrols, then drops the old one", async () => {
    expect(await setPersonCohorts("u1", ["new"])).toEqual({ error: null });
    expect(membership()).toEqual(["new"]);
    expect(h.db.tables.course_enrollments.map((e) => e.course_id)).toContain("course-b");
    const ops = h.db.log.filter((l) => l.table === "cohort_members").map((l) => l.op);
    expect(ops).toEqual(["insert", "delete"]);
  });

  it("keeps the old cohort when the add fails, and says nothing changed", async () => {
    h.failOn.add("cohort_members:insert");
    const r = await setPersonCohorts("u1", ["new"]);
    expect(r.error).toMatch(/Nothing was changed/);
    expect(membership()).toEqual(["old"]);
  });

  it("reports a course list that did not save instead of hiding it", async () => {
    h.failOn.add("course_enrollments:upsert");
    const r = await setPersonCohorts("u1", ["new"]);
    expect(r.error).toMatch(/course list did not save/);
    expect(membership()).toEqual(["new"]);
  });

  it("reports a failed removal", async () => {
    h.failOn.add("cohort_members:delete");
    const r = await setPersonCohorts("u1", ["new"]);
    expect(r.error).toMatch(/could not take them out of the old one/);
  });
});

describe("addPeopleToCohort", () => {
  it("says on each row when the course list did not save", async () => {
    h.failOn.add("course_enrollments:upsert");
    const r = await addPeopleToCohort("new", "u1@x.co\nfresh@x.co", { sendEmail: false, scope: "full" });
    expect(r.error).toBeNull();
    expect(r.rows.map((x) => [x.email, x.outcome, Boolean(x.reason?.includes("course list did not save"))])).toEqual([
      ["u1@x.co", "added", true],
      ["fresh@x.co", "created", true],
    ]);
  });

  it("has no reason when everything saved", async () => {
    const r = await addPeopleToCohort("new", "u1@x.co", { sendEmail: false, scope: "full" });
    expect(r.rows).toEqual([{ email: "u1@x.co", outcome: "added", mailed: false, reason: undefined }]);
    expect(h.db.tables.course_enrollments.filter((e) => e.user_id === "u1").map((e) => e.course_id).sort()).toEqual(["course-a", "course-b"]);
  });
});
