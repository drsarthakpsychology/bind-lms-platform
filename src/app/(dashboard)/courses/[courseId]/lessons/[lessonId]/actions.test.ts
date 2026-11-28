import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ redirect: (to: string) => { throw new Error(`redirect:${to}`); } }));

const h = vi.hoisted(() => ({
  db: null as unknown as TestDb,
  profile: { id: "s1", role: "student" } as { id: string; role: string } | null,
  removed: [] as string[][],
  block: vi.fn(async () => "ok" as "ok" | "not_found" | "needs_submission" | "retry"),
  access: vi.fn(async () => ({ ok: true })),
}));

vi.mock("@/lib/auth/guards", () => ({ requireSession: async () => h.profile }));
vi.mock("@/lib/course/complete", () => ({ completionBlock: h.block }));
vi.mock("@/lib/enrollment", () => ({ canAccessLesson: h.access }));
vi.mock("@/lib/storage-verify", () => ({ verifyObjectExists: async () => 10 }));
vi.mock("@/lib/supabase/server", () => {
  const client = () => ({
    from: (t: string) => h.db.from(t),
    storage: { from: () => ({ remove: async (paths: string[]) => (h.removed.push(paths), { error: null }) }) },
  });
  return { createClient: async () => client(), createAdminClient: () => client() };
});

import { markLessonComplete, submitTextAssignment, submitWithFiles, unsubmitAssignment } from "./actions";

const LESSON = "11111111-1111-4111-8111-111111111111";
const A = "a1";
const form = (text: string) => {
  const f = new FormData();
  f.set("textContent", text);
  return f;
};
const subs = () => h.db.tables.submissions;

beforeEach(() => {
  h.profile = { id: "s1", role: "student" };
  h.removed = [];
  h.block.mockReset().mockResolvedValue("ok");
  h.access.mockReset().mockResolvedValue({ ok: true });
  h.db = makeTestDb(
    {
      lessons: [{ id: LESSON }],
      progress: [],
      assignments: [{ id: A, submission_type: "text", due_at: null, lessons: { id: LESSON, courses: { is_published: true } } }],
      submissions: [],
      submission_files: [],
    },
    [],
    { submissions: [["assignment_id", "user_id"]] },
  );
});

describe("markLessonComplete (access-2)", () => {
  it("marks a lecture the student may watch", async () => {
    expect(await markLessonComplete(LESSON)).toEqual({ ok: true, completed: true });
    expect(h.db.tables.progress[0]).toMatchObject({ user_id: "s1", lesson_id: LESSON, is_completed: true });
  });
  it("refuses (for good) when the assignment comes first", async () => {
    h.block.mockResolvedValue("needs_submission");
    expect(await markLessonComplete(LESSON)).toEqual({ ok: false, retry: false });
    expect(h.db.tables.progress).toEqual([]);
  });
  it("a passing failure in the checks keeps the save for later (retry), never drops it", async () => {
    h.block.mockResolvedValue("retry");
    expect(await markLessonComplete(LESSON)).toEqual({ ok: false, retry: true });
    h.block.mockResolvedValue("ok");
    h.access.mockResolvedValue({ ok: false, retry: true } as never);
    expect(await markLessonComplete(LESSON)).toEqual({ ok: false, retry: true });
    h.access.mockRejectedValue(new Error("fetch failed"));
    expect(await markLessonComplete(LESSON)).toEqual({ ok: false, retry: true });
    expect(h.db.tables.progress).toEqual([]);
  });
  it("refuses a readable lecture of a course they are not in", async () => {
    h.access.mockResolvedValue({ ok: false });
    expect(await markLessonComplete(LESSON)).toEqual({ ok: false, retry: false });
    expect(h.db.tables.progress).toEqual([]);
  });
});

describe("submissions: two saves at once (integrity-7)", () => {
  it("two first submissions at once make one row, the second becomes an update", async () => {
    const [a, b] = await Promise.all([submitTextAssignment(A, { error: null }, form("first")), submitTextAssignment(A, { error: null }, form("second"))]);
    expect(a).toEqual({ error: null });
    expect(b).toEqual({ error: null });
    expect(subs()).toHaveLength(1);
    expect(["first", "second"]).toContain(subs()[0].text_content);
  });
  it("submitWithFiles twice at once: one row, both answer its id", async () => {
    const [a, b] = await Promise.all([submitWithFiles(A, "n1", []), submitWithFiles(A, "n2", [])]);
    expect(a.error).toBeNull();
    expect(b.error).toBeNull();
    expect(subs()).toHaveLength(1);
    expect(a.submissionId).toBe(subs()[0].id);
    expect(b.submissionId).toBe(subs()[0].id);
  });
});

describe("submissions: graded in the meantime (integrity-8)", () => {
  /** Runs `change` right after the first submissions read answers (someone else writes in between). */
  const afterFirstRead = (change: () => void) => {
    const realFrom = h.db.from;
    let reads = 0;
    h.db.from = (t: string) => {
      const q = realFrom(t) as unknown as { then: (ok: (v: unknown) => unknown, bad?: unknown) => unknown };
      if (t === "submissions" && ++reads === 1) {
        const then = q.then.bind(q);
        q.then = (ok, bad) => then((v: unknown) => (change(), ok(v)), bad);
      }
      return q as never;
    };
  };
  const row = (status: string) => subs().push({ id: "sub1", assignment_id: A, user_id: "s1", status, text_content: "old" });

  it("a resubmission never undoes an approval given after the page was read", async () => {
    row("pending_review");
    // The admin approves between the student's read and write.
    afterFirstRead(() => (subs()[0] = { ...subs()[0], status: "approved" }));
    expect((await submitTextAssignment(A, { error: null }, form("new"))).error).toMatch(/changed/);
    expect(subs()[0]).toMatchObject({ status: "approved", text_content: "old" });
  });
  it("submitWithFiles edits only a pending one", async () => {
    row("pending_review");
    afterFirstRead(() => (subs()[0] = { ...subs()[0], status: "returned" }));
    expect((await submitWithFiles(A, "edit", [])).error).toMatch(/changed/);
    expect(subs()[0].status).toBe("returned");
  });
  it("unsubmit after a grade keeps the row and the stored files", async () => {
    row("pending_review");
    h.db.tables.submission_files.push({ id: "f1", submission_id: "sub1", storage_path: `${A}/s1/1-x.pdf` });
    const realFrom = h.db.from;
    h.db.from = (t: string) => {
      const q = realFrom(t);
      if (t === "submission_files") subs()[0].status = "approved";
      return q;
    };
    expect((await unsubmitAssignment(A)).error).toMatch(/changed/);
    expect(subs()).toHaveLength(1);
    expect(h.db.tables.submission_files).toHaveLength(1);
    expect(h.removed).toEqual([]);
  });
  it("unsubmit of a pending one removes the row, then its files", async () => {
    row("pending_review");
    h.db.tables.submission_files.push({ id: "f1", submission_id: "sub1", storage_path: `${A}/s1/1-x.pdf` });
    expect(await unsubmitAssignment(A)).toEqual({ error: null });
    expect(subs()).toEqual([]);
    expect(h.db.tables.submission_files).toEqual([]);
    expect(h.removed).toEqual([[`${A}/s1/1-x.pdf`]]);
  });
  it("two unsubmits at once: one takes it back, the other is told it changed", async () => {
    row("pending_review");
    const [a, b] = await Promise.all([unsubmitAssignment(A), unsubmitAssignment(A)]);
    expect([a.error, b.error].filter((e) => e === null)).toHaveLength(1);
    expect(subs()).toEqual([]);
  });
});
