import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

/** Batches changed from a course (the app and the website's course page): the first day and the join date stay, and the OPD planner hears of it. */
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));

const h = vi.hoisted(() => ({ db: null as unknown as TestDb, dirty: vi.fn(async () => true) }));
vi.mock("@/lib/auth/guards", () => ({ requireSuperAdmin: async () => ({ id: "me", email: "me@x.co", role: "admin" }), requireAdmin: async () => ({ id: "me", role: "admin" }) }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db }));
vi.mock("@/lib/clinic/engine/guard", () => ({ markOpdDirty: h.dirty }));
vi.mock("./actions", () => ({ enrollStudents: async () => ({ error: null }) }));

import { addToCourse, changeCohortMembership, removeFromCourse } from "./people-actions";

const A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const OLD = { cohort_id: "old", user_id: "u1", added_at: "2026-12-04T18:30:00.000Z", first_day: "2026-12-05", added_by: A };
const row = (cohort: string) => h.db.tables.cohort_members.find((m) => m.cohort_id === cohort && m.user_id === "u1");
const told = () => h.dirty.mock.calls.map((c) => (c as unknown[]).slice(1, 3));

beforeEach(() => {
  h.dirty.mockClear();
  h.db = makeTestDb({
    cohorts: [
      { id: "old", name: "Batch 1", status: "active", course_id: "k", created_at: "2026-11-01T00:00:00Z" },
      { id: "new", name: "Batch 2", status: "active", course_id: "k", created_at: "2026-12-01T00:00:00Z" },
    ],
    cohort_members: [{ ...OLD }],
    course_enrollments: [{ user_id: "u1", course_id: "k" }],
    lessons: [],
    lesson_cohorts: [],
    profiles: [{ id: "u1", email: "u1@x.co", role: "student" }],
    feature_flags: [],
  });
});

describe("changeCohortMembership", () => {
  it("Take out then Undo puts back the same first day and join date, and tells the planner both times", async () => {
    const out = await changeCohortMembership("k", "u1", "old", "remove");
    expect(out).toEqual({ error: null, was: { addedAt: OLD.added_at, addedBy: A, firstDay: "2026-12-05" } });
    expect(row("old")).toBeUndefined();
    expect(await changeCohortMembership("k", "u1", "old", "add", out.was)).toEqual({ error: null });
    expect(row("old")).toMatchObject(OLD);
    expect(told()).toEqual([["old", "member"], ["old", "member"]]);
  });

  it("a move carries the first day and join date into the new batch", async () => {
    const out = await changeCohortMembership("k", "u1", "old", "remove");
    await changeCohortMembership("k", "u1", "new", "add", out.was);
    expect(row("new")).toMatchObject({ added_at: OLD.added_at, first_day: "2026-12-05" });
    expect(told()).toEqual([["old", "member"], ["new", "member"]]);
  });

  it("a plain add has no first day, and nonsense from the phone is not kept", async () => {
    await changeCohortMembership("k", "u1", "new", "add");
    expect(row("new")).toMatchObject({ added_by: "me" });
    expect(row("new")).not.toHaveProperty("first_day");
    await changeCohortMembership("k", "u1", "new", "remove");
    const before = Date.now();
    await changeCohortMembership("k", "u1", "new", "add", { addedAt: "2999-01-01T00:00:00Z", addedBy: "x", firstDay: "2026-02-31" });
    expect(Date.parse(String(row("new")!.added_at))).toBeGreaterThanOrEqual(before - 1000);
    expect(Date.parse(String(row("new")!.added_at))).toBeLessThanOrEqual(Date.now());
    expect(row("new")).toMatchObject({ added_by: "me" });
    expect(row("new")).not.toHaveProperty("first_day");
  });
});

describe("in and out of the course", () => {
  it("removing answers what each batch held, and tells the planner", async () => {
    expect(await removeFromCourse("k", "u1", ["old"])).toEqual({ error: null, was: [{ cohortId: "old", addedAt: OLD.added_at, addedBy: A, firstDay: "2026-12-05" }] });
    expect(h.db.tables.cohort_members).toEqual([]);
    expect(told()).toEqual([["old", "member"]]);
  });
  it("adding straight into a batch tells the planner", async () => {
    await addToCourse("k", ["u1"], "new");
    expect(row("new")).toBeTruthy();
    expect(told()).toEqual([["new", "member"]]);
  });
});
