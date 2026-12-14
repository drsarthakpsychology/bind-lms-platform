import { beforeEach, describe, expect, it, vi } from "vitest";

/** A student reports a doubt, an answer, or the writer: the row filed, what is refused, and the not-yet-run SQL case. */
const D = "11111111-1111-4111-8111-111111111111";
const R = "22222222-2222-4222-8222-222222222222";

const h = vi.hoisted(() => ({
  me: null as null | { id: string; role: string },
  blocked: false,
  limited: false,
  doubt: { user_id: "asker", kind: "doubt", status: "open", cohort_id: null } as Record<string, unknown>,
  reply: { doubt_id: "11111111-1111-4111-8111-111111111111", hidden: false, user_id: "replier" } as Record<string, unknown> | null,
  insertError: null as null | { code?: string; message: string },
  inserted: [] as Record<string, unknown>[],
  scope: null as null | { testUserId: string },
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("@/lib/auth/guards", () => ({ requireSession: async () => h.me, requireSuperAdmin: async () => null, requireSuperAdminSandbox: async () => null }));
vi.mock("@/lib/auth/api-guard", () => ({ denyUnlessGate: async () => (h.blocked ? { status: 403 } : null) }));
vi.mock("@/lib/rate-limit", () => ({ rateLimitWrite: async () => !h.limited }));
vi.mock("@/lib/notify/doubts", () => ({ notifyAdminsOfDoubt: async () => undefined, notifyAskerOfReply: async () => undefined }));
vi.mock("@/lib/cohorts/access", () => ({ loadMyCohorts: async () => [] }));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => h.scope }));
vi.mock("@/lib/supabase/server", () => {
  const read = (table: string) => {
    const chain: Record<string, unknown> = {};
    Object.assign(chain, {
      select: () => chain,
      eq: () => chain,
      maybeSingle: async () => ({ data: table === "doubts" ? h.doubt : h.reply, error: null }),
      insert: async (row: Record<string, unknown>) => (table === "wall_reports" ? (h.inserted.push(row), { error: h.insertError }) : { error: null }),
    });
    return chain;
  };
  return {
    // The server's own access: the report is saved here once every check has passed.
    createAdminClient: () => ({ from: read }),
    // The student's own session plays the live rule that refuses lectures-only members.
    createClient: async () => ({ from: () => ({ insert: async () => ({ error: { code: "42501", message: "new row violates row-level security policy" } }) }) }),
  };
});

import { reportDoubt } from "./actions";

beforeEach(() => {
  h.me = { id: "me", role: "student" };
  h.blocked = false;
  h.limited = false;
  h.doubt = { user_id: "asker", kind: "doubt", status: "open", cohort_id: null };
  h.reply = { doubt_id: D, hidden: false, user_id: "replier" };
  h.insertError = null;
  h.inserted = [];
  h.scope = null;
});

describe("reporting in Doubts", () => {
  it("files a report on someone else's doubt, with the writer found on the server", async () => {
    expect(await reportDoubt({ doubtId: D })).toEqual({ error: null });
    expect(h.inserted).toEqual([{ doubt_id: D, doubt_reply_id: null, reported_user_id: "asker", about: "content", reported_by: "me", reason: "flagged by a cohort member" }]);
  });

  it("files a report on an answer and on the person who wrote it", async () => {
    await reportDoubt({ doubtId: D, replyId: R });
    await reportDoubt({ doubtId: D, replyId: R, about: "person" });
    expect(h.inserted[0]).toMatchObject({ doubt_reply_id: R, reported_user_id: "replier", about: "content" });
    expect(h.inserted[1]).toMatchObject({ doubt_reply_id: R, reported_user_id: "replier", about: "person", reported_by: "me" });
  });

  it("never lets the caller choose who is reported or who reported", async () => {
    await reportDoubt({ doubtId: D, replyId: R, reported_user_id: "someone", reported_by: "other" } as never);
    expect(h.inserted[0]).toMatchObject({ reported_user_id: "replier", reported_by: "me" });
  });

  it("saves for a student whose own session the database would refuse (lectures-only)", async () => {
    expect(await reportDoubt({ doubtId: D, replyId: R, about: "person" })).toEqual({ error: null });
    expect(h.inserted).toHaveLength(1);
    expect(h.inserted[0]).toMatchObject({ reported_by: "me", reported_user_id: "replier" });
  });

  it("refuses outside the test student's own posts in test mode", async () => {
    h.scope = { testUserId: "test-student" };
    expect((await reportDoubt({ doubtId: D })).error).toMatch(/Test mode is on/);
    h.doubt = { user_id: "test-student", kind: "doubt", status: "open", cohort_id: null };
    expect(await reportDoubt({ doubtId: D, replyId: R })).toEqual({ error: null });
    expect(h.inserted).toHaveLength(1);
  });

  it("refuses to report your own writing", async () => {
    h.me = { id: "asker", role: "student" };
    expect((await reportDoubt({ doubtId: D })).error).toMatch(/yours/);
    expect(h.inserted).toEqual([]);
  });

  it("refuses an answer that is not on this doubt, or is hidden", async () => {
    h.reply = { doubt_id: "33333333-3333-4333-8333-333333333333", hidden: false, user_id: "replier" };
    expect((await reportDoubt({ doubtId: D, replyId: R })).error).toMatch(/isn't open to you/);
    h.reply = { doubt_id: D, hidden: true, user_id: "replier" };
    expect((await reportDoubt({ doubtId: D, replyId: R })).error).toMatch(/isn't open to you/);
    expect(h.inserted).toEqual([]);
  });

  it("refuses a private concern that is not yours", async () => {
    h.doubt = { user_id: "asker", kind: "complaint", status: "open", cohort_id: null };
    expect((await reportDoubt({ doubtId: D })).error).toMatch(/isn't open to you/);
  });

  it("is rate limited and respects the Doubts switch", async () => {
    h.limited = true;
    expect((await reportDoubt({ doubtId: D })).error).toMatch(/slow down/i);
    h.limited = false;
    h.blocked = true;
    expect((await reportDoubt({ doubtId: D })).error).toMatch(/switched off/);
    expect(h.inserted).toEqual([]);
  });

  it("answers kindly before the database step is run", async () => {
    h.insertError = { code: "42703", message: 'column "doubt_id" of relation "wall_reports" does not exist' };
    expect((await reportDoubt({ doubtId: D })).error).toMatch(/isn't set up yet/);
    h.insertError = { code: "PGRST204", message: "Could not find the 'about' column of 'wall_reports' in the schema cache" };
    expect((await reportDoubt({ doubtId: D })).error).toMatch(/isn't set up yet/);
  });

  it("counts a repeat of the same open report as done", async () => {
    h.insertError = { code: "23505", message: "duplicate key" };
    expect(await reportDoubt({ doubtId: D })).toEqual({ error: null });
  });

  it("says plainly when the save fails for another reason", async () => {
    h.insertError = { code: "XX000", message: "boom" };
    expect((await reportDoubt({ doubtId: D })).error).toBe("Couldn't send your report. Try again.");
  });
});
