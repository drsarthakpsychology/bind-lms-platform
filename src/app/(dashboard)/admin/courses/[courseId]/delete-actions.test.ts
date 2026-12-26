import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));

const h = vi.hoisted(() => ({
  enrolments: [] as Array<{ user_id: string; course_id: string }>,
  guardCalls: [] as Array<{ kind: string; id: string; details?: unknown; actor: unknown }>,
  guardAnswer: { error: null as string | null },
}));

vi.mock("@/lib/auth/guards", () => ({
  requireSuperAdmin: async () => ({ id: "me", email: "me@x.co", role: "admin" }),
  requireAdmin: async () => ({ id: "me", email: "me@x.co", role: "admin" }),
}));

vi.mock("@/lib/admin/delete-guard", () => ({
  countWatched: async () => 0,
  guardedDelete: async (_db: unknown, kind: string, id: string, opts: { details?: unknown; actor: unknown }) => {
    h.guardCalls.push({ kind, id, details: opts.details, actor: opts.actor });
    return h.guardAnswer;
  },
}));

/** course_enrollments as it is live: no id column, key is user_id + course_id. */
function from(table: string) {
  const filters: Array<[string, unknown]> = [];
  let deleting = false;
  let cols = "";
  const q = {
    delete() {
      deleting = true;
      return q;
    },
    eq(c: string, v: unknown) {
      filters.push([c, v]);
      return q;
    },
    select(c: string) {
      cols = c;
      return q;
    },
    then(ok: (v: unknown) => unknown) {
      if (table !== "course_enrollments" || !deleting) return Promise.resolve({ data: [], error: null }).then(ok);
      if (cols.split(",").map((s) => s.trim()).includes("id")) {
        return Promise.resolve({ data: null, error: { code: "42703", message: "column course_enrollments.id does not exist" } }).then(ok);
      }
      const hit = h.enrolments.filter((r) => filters.every(([c, v]) => (r as Record<string, unknown>)[c] === v));
      h.enrolments = h.enrolments.filter((r) => !hit.includes(r));
      return Promise.resolve({ data: hit.map((r) => ({ user_id: r.user_id })), error: null }).then(ok);
    },
  };
  return q;
}
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ from }), createAdminClient: () => ({ from }) }));
vi.mock("@/lib/cohorts/admin-data", () => ({ loadCourseCohorts: async () => ({ ready: false, cohorts: [] }) }));
vi.mock("@/lib/media/r2", () => ({}));
vi.mock("@/lib/notify/tasks", () => ({ notifyTaskLive: async () => undefined }));

import { deleteLesson, unenrollStudent } from "./actions";
import { deleteAssignment } from "./assignment-actions";
import { deleteCourse } from "../actions";

beforeEach(() => {
  h.enrolments = [
    { user_id: "u1", course_id: "c1" },
    { user_id: "u2", course_id: "c1" },
  ];
  h.guardCalls = [];
  h.guardAnswer = { error: null };
});

describe("unenrollStudent", () => {
  it("removes the one enrolment row (the table has no id column)", async () => {
    expect(await unenrollStudent("c1", "u1")).toEqual({ error: null });
    expect(h.enrolments).toEqual([{ user_id: "u2", course_id: "c1" }]);
  });

  it("says so when the student was not enrolled", async () => {
    expect((await unenrollStudent("c1", "nobody")).error).toBe("Could not unenroll the student.");
  });
});

describe("deletes go through the student work guard", () => {
  it("course, lecture and task each ask the guard with the admin as the actor", async () => {
    await deleteCourse("c1");
    await deleteLesson("l1", "c1");
    await deleteAssignment("c1", "l1", "a1");
    expect(h.guardCalls).toEqual([
      { kind: "course", id: "c1", details: undefined, actor: { id: "me", email: "me@x.co" } },
      { kind: "lecture", id: "l1", details: { courseId: "c1" }, actor: { id: "me", email: "me@x.co" } },
      { kind: "task", id: "a1", details: { courseId: "c1", lessonId: "l1" }, actor: { id: "me", email: "me@x.co" } },
    ]);
  });

  it("passes the guard's refusal line straight to the admin", async () => {
    h.guardAnswer = { error: "Students have sent 2 hand-ins in this lecture, so it was not deleted. To keep their work, set the lecture to Hidden instead." };
    expect(await deleteLesson("l1", "c1")).toEqual(h.guardAnswer);
    expect(await deleteAssignment("c1", "l1", "a1")).toEqual(h.guardAnswer);
    expect(await deleteCourse("c1")).toEqual(h.guardAnswer);
  });
});
