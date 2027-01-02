import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));

type Row = Record<string, unknown>;
const h = vi.hoisted(() => ({
  db: null as unknown as TestDb,
  preSql: false,
  me: { id: "admin-1", role: "admin" } as { id: string; role: string } | null,
  accepted: vi.fn(async () => ({ sent: 1 })),
  redo: vi.fn(async () => ({ sent: 1 })),
  rejected: vi.fn(async () => ({ sent: 1 })),
  remind: vi.fn(async () => ({ sent: 3 }) as { sent: number; skipped?: string; error?: string }),
}));

/**
 * The test database, plus what the live one does before the database step:
 * the new columns are missing (42703) and the status check refuses redo and
 * rejected (23514).
 */
function wrap(db: TestDb) {
  return {
    from(t: string) {
      const q = db.from(t) as unknown as Record<string | symbol, unknown>;
      let cols = "";
      let upd: Row | null = null;
      const proxy: unknown = new Proxy(q, {
        get(target, prop) {
          if (prop === "select") return (c?: string, o?: unknown) => ((cols = c ?? ""), (target.select as (...a: unknown[]) => unknown)(c, o), proxy);
          if (prop === "update") return (p: Row) => ((upd = p), (target.update as (p: Row) => unknown)(p), proxy);
          if (prop === "then")
            return (ok: (v: unknown) => unknown, bad: (e: unknown) => unknown) => {
              if (h.preSql) {
                const words = cols + "," + Object.keys(upd ?? {}).join(",");
                if (/redo_count|reviewed_by|reviewed_at|link_url|link_key|max_marks/.test(words)) return Promise.resolve({ data: null, error: { code: "42703", message: "column does not exist" } }).then(ok, bad);
                if (upd && (upd.status === "redo" || upd.status === "rejected")) return Promise.resolve({ data: null, error: { code: "23514", message: "violates check constraint submissions_status_check" } }).then(ok, bad);
              }
              return (target.then as (a: unknown, b: unknown) => unknown)(ok, bad);
            };
          const v = target[prop];
          return typeof v === "function" ? (...a: unknown[]) => ((v as (...x: unknown[]) => unknown).apply(target, a), proxy) : v;
        },
      });
      return proxy;
    },
  };
}

vi.mock("@/lib/auth/guards", () => ({ requireSuperAdmin: async () => (h.me?.role === "admin" ? h.me : null), requireAdmin: async () => h.me }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => wrap(h.db), createAdminClient: () => wrap(h.db) }));
vi.mock("@/lib/notify/tasks", () => ({ notifyTaskAccepted: h.accepted, notifyTaskRedo: h.redo, notifyTaskRejected: h.rejected, remindNotSent: h.remind }));

import { acceptMany, acceptSubmission, approveSubmission, askRedo, rejectSubmission, remindNotSentAction, reopenSubmission, returnFeedback } from "./actions";
import { REVIEW_MESSAGES } from "./review-words";

const S1 = "11111111-1111-4111-8111-111111111111";
const S2 = "22222222-2222-4222-8222-222222222222";
const A1 = "aaaaaaaa-1111-4111-8111-111111111111";
const L1 = "bbbbbbbb-1111-4111-8111-111111111111";

beforeEach(() => {
  h.preSql = false;
  h.me = { id: "admin-1", role: "admin" };
  h.db = makeTestDb({
    submissions: [
      { id: S1, assignment_id: A1, status: "pending_review", feedback: null, score: null, redo_count: 0 },
      { id: S2, assignment_id: A1, status: "pending_review", feedback: null, score: null, redo_count: 0 },
    ],
    assignments: [{ id: A1, max_marks: 10 }],
  });
  for (const f of [h.accepted, h.redo, h.remind]) f.mockClear();
});
const row = (id = S1) => h.db.tables.submissions.find((r) => r.id === id)!;

describe("Accept", () => {
  it("accepts a waiting hand-in with marks and feedback, records who and when, tells the student", async () => {
    expect(await acceptSubmission(S1, { marks: 8, feedback: " Clear post. " })).toEqual({ error: null });
    expect(row()).toMatchObject({ status: "approved", score: 8, feedback: "Clear post.", reviewed_by: "admin-1" });
    expect(typeof row().reviewed_at).toBe("string");
    expect(h.accepted).toHaveBeenCalledWith(S1);
  });
  it("marks outside 0 to max are refused and nothing is written", async () => {
    expect((await acceptSubmission(S1, { marks: 11 })).error).toBe("Marks must be a whole number from 0 to 10.");
    expect((await acceptSubmission(S1, { marks: 2.5 })).error).toMatch(/whole number/);
    expect(row().status).toBe("pending_review");
    expect(h.accepted).not.toHaveBeenCalled();
  });
  it("a task with no marks ignores marks", async () => {
    h.db.tables.assignments[0].max_marks = null;
    expect(await acceptSubmission(S1, { marks: 50 })).toEqual({ error: null });
    expect(row().score).toBeNull();
  });
  it("the old Approve is Accept with no marks", async () => {
    expect(await approveSubmission(S1)).toEqual({ error: null });
    expect(row().status).toBe("approved");
  });
  it("taken back or decided elsewhere: told it changed, nothing written, no notice", async () => {
    row().status = "redo";
    expect((await acceptSubmission(S1)).error).toBe(REVIEW_MESSAGES.changed);
    expect(row().status).toBe("redo");
    expect(h.accepted).not.toHaveBeenCalled();
    h.db.tables.submissions = [];
    expect((await acceptSubmission(S1)).error).toBe(REVIEW_MESSAGES.changed);
  });
  it("two admins at once (accept and old grade): only the first counts", async () => {
    const [a, b] = await Promise.all([approveSubmission(S1), returnFeedback(S1, "see notes", 5)]);
    expect(a.error).toBeNull();
    expect(b.error).toMatch(/Reload/);
    expect(row()).toMatchObject({ status: "approved", feedback: null });
  });
});

describe("Ask to redo", () => {
  it("needs a note", async () => {
    expect((await askRedo(S1, "   ")).error).toBe(REVIEW_MESSAGES.noteNeeded);
    expect(row().status).toBe("pending_review");
  });
  it("moves to Do it again with the note, adds one to redo_count, tells the student", async () => {
    expect(await askRedo(S1, "This post is not about this lecture.")).toEqual({ error: null });
    expect(row()).toMatchObject({ status: "redo", feedback: "This post is not about this lecture.", redo_count: 1, reviewed_by: "admin-1" });
    expect(h.redo).toHaveBeenCalledWith(S1);
    // Sent again by the student, asked again: count 2.
    row().status = "pending_review";
    await askRedo(S1, "Again");
    expect(row().redo_count).toBe(2);
  });
  it("race: already accepted by someone else, nothing written", async () => {
    row().status = "approved";
    expect((await askRedo(S1, "note")).error).toBe(REVIEW_MESSAGES.changed);
    expect(row()).toMatchObject({ status: "approved", redo_count: 0 });
    expect(h.redo).not.toHaveBeenCalled();
  });
});

describe("Not accepted and Reopen", () => {
  it("Not accepted is final, needs a note", async () => {
    expect((await rejectSubmission(S1, "")).error).toBe(REVIEW_MESSAGES.noteNeeded);
    expect(await rejectSubmission(S1, "This is not your own post.")).toEqual({ error: null });
    expect(row()).toMatchObject({ status: "rejected", feedback: "This is not your own post." });
    expect((await rejectSubmission(S1, "again")).error).toBe(REVIEW_MESSAGES.changed);
  });
  it("Reopen moves an accepted one to Do it again; a waiting one cannot be reopened", async () => {
    expect((await reopenSubmission(S1, "Post deleted.")).error).toBe(REVIEW_MESSAGES.changed);
    row().status = "approved";
    expect(await reopenSubmission(S1, "Your post is gone. Send it again.")).toEqual({ error: null });
    expect(row()).toMatchObject({ status: "redo", redo_count: 1 });
    expect(h.redo).toHaveBeenCalledWith(S1);
  });
});

describe("before the database step", () => {
  beforeEach(() => {
    h.preSql = true;
  });
  it("Accept still works (reviewer columns skipped, marks ignored without max_marks)", async () => {
    expect(await acceptSubmission(S1, { marks: 7 })).toEqual({ error: null });
    expect(row().status).toBe("approved");
    expect(row().reviewed_by).toBeUndefined();
  });
  it("redo, reopen and Not accepted answer with the database step, nothing written", async () => {
    expect((await askRedo(S1, "note")).error).toBe(REVIEW_MESSAGES.sqlStep);
    expect((await rejectSubmission(S1, "note")).error).toBe(REVIEW_MESSAGES.sqlStep);
    row().status = "approved";
    expect((await reopenSubmission(S1, "note")).error).toBe(REVIEW_MESSAGES.sqlStep);
    expect(row().status).toBe("approved");
    expect(REVIEW_MESSAGES.sqlStep).toBe("Run the database step 2026_12_13_lecture_tasks.sql first.");
  });
});

describe("view-only admins cannot act (server side)", () => {
  it("every decision is refused and nothing is written", async () => {
    h.me = { id: "view-1", role: "view_admin" };
    const results = await Promise.all([acceptSubmission(S1), approveSubmission(S1), askRedo(S1, "n"), rejectSubmission(S1, "n"), reopenSubmission(S1, "n"), returnFeedback(S1, "f", 1)]);
    for (const r of results) expect(r.error).toBe(REVIEW_MESSAGES.notAuthorized);
    expect((await acceptMany([S1, S2])).error).toBe(REVIEW_MESSAGES.notAuthorized);
    expect((await remindNotSentAction(L1)).error).toBe(REVIEW_MESSAGES.notAuthorized);
    expect(h.db.log.filter((l) => l.op === "update")).toEqual([]);
    expect(h.remind).not.toHaveBeenCalled();
  });
});

describe("bulk and remind", () => {
  it("Accept all ticked: accepts the waiting ones, counts those that changed", async () => {
    row(S2).status = "approved";
    expect(await acceptMany([S1, S2, "junk"])).toEqual({ error: null, accepted: 1, changed: 1 });
    expect(row(S1).status).toBe("approved");
  });
  it("Remind those who have not sent: goes through remindNotSent with the admin", async () => {
    expect(await remindNotSentAction(L1)).toEqual({ error: null, sent: 3, already: false });
    expect(h.remind).toHaveBeenCalledWith(L1, "admin-1");
    h.remind.mockResolvedValueOnce({ sent: 0, skipped: "already sent" });
    expect((await remindNotSentAction(L1)).already).toBe(true);
  });
});

describe("not accepted, and the decisions before", () => {
  it("the student is told, it can be opened again later, and every decision is kept", async () => {
    h.rejected.mockClear();
    h.db.tables.submission_decisions = [];
    expect(await rejectSubmission(S1, "This is not about the lecture.")).toEqual({ error: null });
    expect(h.rejected).toHaveBeenCalledTimes(1);
    expect(await reopenSubmission(S1, "Please try once more.")).toEqual({ error: null });
    expect(h.db.tables.submissions[0]).toMatchObject({ status: "redo", feedback: "Please try once more.", redo_count: 1 });
    expect(h.db.tables.submission_decisions.map((d) => [d.decision, d.note])).toEqual([["rejected", "This is not about the lecture."], ["reopened", "Please try once more."]]);
  });
  it("work that waits is not opened again, it is waiting already", async () => {
    expect((await reopenSubmission(S2, "x")).error).toBe(REVIEW_MESSAGES.changed);
  });
});
