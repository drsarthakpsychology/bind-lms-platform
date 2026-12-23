import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));

const h = vi.hoisted(() => ({ db: null as unknown as TestDb, failOn: new Set<string>(), opd: vi.fn() }));
vi.mock("@/lib/clinic/engine/prefs-refill", () => ({ setOpdList: h.opd }));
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

import { addPeopleToCohort, removeFromCohort, restoreToCohort, setCohortLessons, setPersonCohorts, setPersonLesson, setPersonLessons } from "./actions";
import { getStreamVerdict, setStreamVerdict } from "@/lib/media/stream-cache";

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

  it("adding with a later first day keeps that day; nonsense adds nobody", async () => {
    h.db.tables.cohort_members.length = 0;
    expect((await addPeopleToCohort("new", "u1@x.co", { sendEmail: false, scope: "full", joinsOn: "2099-02-30" })).error).toBe("Pick a real first day.");
    expect(h.db.tables.cohort_members).toEqual([]);
    await addPeopleToCohort("new", "u1@x.co", { sendEmail: false, scope: "full", joinsOn: "2099-01-05" });
    expect(h.db.tables.cohort_members[0]).toMatchObject({ added_at: "2099-01-04T18:30:00.000Z", first_day: "2099-01-05" });
    // No day picked: no mark.
    h.db.tables.cohort_members.length = 0;
    await addPeopleToCohort("new", "u1@x.co", { sendEmail: false, scope: "full" });
    expect(h.db.tables.cohort_members[0]).not.toHaveProperty("first_day");
  });

  it("Does OPD puts them on the OPD list, and a failure there is said, not hidden", async () => {
    h.opd.mockReset().mockResolvedValueOnce({ changed: 1 }).mockRejectedValueOnce(new Error("no"));
    const add = (opd?: boolean) => addPeopleToCohort("new", "u1@x.co", { sendEmail: false, scope: "full", opd });
    expect((await add(true)).opd).toBe("on");
    expect(h.opd).toHaveBeenCalledWith(expect.anything(), { cohortId: "new", onList: true, emails: ["u1@x.co"] }, { id: "me", email: "me@x.co" }, expect.any(Number));
    const bad = await add(true);
    expect(bad).toMatchObject({ error: null, opd: "failed" });
    // Not asked (an older app): nothing about OPD happens.
    expect(await add()).not.toHaveProperty("opd");
    expect(h.opd).toHaveBeenCalledTimes(2);
  });

  it("has no reason when everything saved", async () => {
    const r = await addPeopleToCohort("new", "u1@x.co", { sendEmail: false, scope: "full" });
    expect(r.rows).toEqual([{ email: "u1@x.co", outcome: "added", mailed: false, reason: undefined }]);
    expect(h.db.tables.course_enrollments.filter((e) => e.user_id === "u1").map((e) => e.course_id).sort()).toEqual(["course-a", "course-b"]);
  });
});

describe("remove from a cohort, then Undo", () => {
  const A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const row = () => h.db.tables.cohort_members.find((m) => m.cohort_id === "old" && m.user_id === "u1");
  it("Undo puts back the same row with its first join date", async () => {
    h.db.tables.cohort_members[0] = { cohort_id: "old", user_id: "u1", added_at: "2026-11-01T10:00:00.000Z", added_by: A };
    const r = await removeFromCohort("old", "u1");
    expect(r.error).toBeNull();
    expect(row()).toBeUndefined();
    expect(r.was).toEqual({ addedAt: "2026-11-01T10:00:00.000Z", addedBy: A });
    expect(await restoreToCohort("old", "u1", r.was!)).toEqual({ error: null });
    expect(row()).toMatchObject({ added_at: "2026-11-01T10:00:00.000Z", added_by: A });
  });
  it("Undo keeps a picked first day", async () => {
    h.db.tables.cohort_members[0] = { cohort_id: "old", user_id: "u1", added_at: "2026-12-04T18:30:00.000Z", first_day: "2026-12-05", added_by: A };
    const r = await removeFromCohort("old", "u1");
    await restoreToCohort("old", "u1", r.was!);
    expect(row()).toMatchObject({ first_day: "2026-12-05" });
  });
  it("a join date that is not a real one becomes now", async () => {
    h.db.tables.cohort_members.length = 0;
    const before = Date.now();
    await restoreToCohort("old", "u1", { addedAt: "2999-01-01T00:00:00Z", addedBy: "not-an-id" });
    const r1 = row()!;
    expect(Date.parse(String(r1.added_at))).toBeGreaterThanOrEqual(before - 1000);
    expect(Date.parse(String(r1.added_at))).toBeLessThanOrEqual(Date.now());
    expect(r1.added_by).toBe("me");
    h.db.tables.cohort_members.length = 0;
    await restoreToCohort("old", "u1", { addedAt: "yesterday-ish", addedBy: null });
    expect(Number.isFinite(Date.parse(String(row()!.added_at)))).toBe(true);
    expect(row()!.added_by).toBeNull();
  });
});

describe("lectures from Cohort 1 given to a Cohort 2 student, then taken back", () => {
  beforeEach(() => {
    h.db = makeTestDb({
      cohorts: [
        { id: "c1", name: "Cohort 1", course_id: "k" },
        { id: "c2", name: "Cohort 2", course_id: "k" },
      ],
      courses: [{ id: "k", title: "Psychology", is_published: true }],
      lessons: ["own", "a", "b", "c", "d"].map((id, i) => ({ id, title: `Lecture ${id}`, week: 1, order_index: i, status: "unlocked", course_id: "k", video_storage_path: `v/${id}`, description: null })),
      cohort_members: [{ cohort_id: "c2", user_id: "s1" }],
      lesson_cohorts: [
        { cohort_id: "c2", lesson_id: "own" },
        ...["a", "b", "c", "d"].map((lesson_id) => ({ cohort_id: "c1", lesson_id })),
      ],
      lesson_grants: [],
      profiles: [{ id: "s1", email: "s1@x.co" }],
    });
  });

  it("giving four saves at once and answers the real count", async () => {
    const r = await setPersonLessons("s1", ["a", "b", "c", "d"], true);
    expect(r).toMatchObject({ error: null, openCount: 5 });
    expect(h.db.tables.lesson_grants.map((g) => g.lesson_id).sort()).toEqual(["a", "b", "c", "d"]);
  });

  it("taking all four back leaves exactly their one lecture, and stops cached video", async () => {
    await setPersonLessons("s1", ["a", "b", "c", "d"], true);
    setStreamVerdict("s1", "a", { ok: true, authorized: true, resolved: null });
    setStreamVerdict("app:s1", "b", { ok: true, authorized: true, resolved: null });
    const r = await setPersonLessons("s1", ["a", "b", "c", "d"], false);
    expect(r).toMatchObject({ error: null, openCount: 1, stillViaCohort: [] });
    expect(h.db.tables.lesson_grants).toEqual([]);
    expect(getStreamVerdict("s1", "a")).toBeNull();
    expect(getStreamVerdict("app:s1", "b")).toBeNull();
  });

  it("taking one back that their cohort also has says it stays open", async () => {
    await setPersonLesson("s1", "own", true);
    const r = await setPersonLesson("s1", "own", false);
    expect(r).toMatchObject({ error: null, openCount: 1, stillViaCohort: ["own"] });
  });

  it("a failed save says so and changes nothing", async () => {
    h.failOn.add("lesson_grants:upsert");
    const r = await setPersonLessons("s1", ["a"], true);
    expect(r.error).toBeTruthy();
    expect(h.db.tables.lesson_grants).toEqual([]);
  });

  it("sharing and unsharing with a cohort answers how many it has now", async () => {
    expect(await setCohortLessons("c2", ["a", "b"], true)).toEqual({ error: null, sharedCount: 3 });
    setStreamVerdict("s1", "a", { ok: true, authorized: true, resolved: null });
    expect(await setCohortLessons("c2", ["a", "b"], false)).toEqual({ error: null, sharedCount: 1 });
    expect(h.db.tables.lesson_cohorts.filter((l) => l.cohort_id === "c2").map((l) => l.lesson_id)).toEqual(["own"]);
    expect(getStreamVerdict("s1", "a")).toBeNull();
  });

  it("a first day still to come is kept through remove and Undo", async () => {
    const day = new Date(Date.now() + 3 * 86_400_000).toISOString();
    h.db.tables.cohort_members.length = 0;
    await restoreToCohort("old", "u1", { addedAt: day, addedBy: null });
    expect(h.db.tables.cohort_members[0]!.added_at).toBe(day);
  });
});
