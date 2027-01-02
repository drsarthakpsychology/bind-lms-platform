import { beforeEach, describe, expect, it, vi } from "vitest";

/** Doubts writes honour the per-student "Doubts off" switch, and test mode keeps the admin to the test student. */
const h = vi.hoisted(() => ({
  me: null as null | { id: string; role: string; name?: string },
  gatedPaths: [] as string[],
  blocked: false,
  scope: null as null | { as: string; testUserId: string },
  doubt: { user_id: "asker", kind: "doubt", status: "open", cohort_id: null } as Record<string, unknown>,
  writes: [] as string[],
  inserted: [] as Record<string, unknown>[],
  duplicate: false,
  updates: [] as Record<string, unknown>[],
  toAdmins: [] as Record<string, unknown>[],
  toAsker: [] as Record<string, unknown>[],
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("@/lib/auth/guards", () => ({
  requireSession: async () => h.me,
  requireSuperAdmin: async () => (h.me?.role === "admin" && !h.scope ? h.me : null),
  requireSuperAdminSandbox: async () => (h.me?.role === "admin" ? h.me : null),
}));
vi.mock("@/lib/auth/api-guard", () => ({
  denyUnlessGate: async (_p: unknown, g: { path: string }) => (h.gatedPaths.push(g.path), h.blocked ? { status: 403 } : null),
}));
vi.mock("@/lib/rate-limit", () => ({ rateLimitWrite: async () => true }));
vi.mock("@/lib/notify/doubts", () => ({ notifyAdminsOfDoubt: async (n: Record<string, unknown>) => void h.toAdmins.push(n), notifyAskerOfReply: async (n: Record<string, unknown>) => void h.toAsker.push(n) }));
vi.mock("@/lib/cohorts/access", () => ({ loadMyCohorts: async () => [] }));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => h.scope }));
vi.mock("@/lib/supabase/server", () => {
  const q = (table: string) => {
    const chain: Record<string, unknown> = {};
    const self = () => chain;
    Object.assign(chain, {
      select: self,
      eq: self,
      in: self,
      is: self,
      gte: self,
      order: self,
      limit: self,
      maybeSingle: async () => ({ data: table === "doubts" ? h.doubt : { doubt_id: "11111111-1111-4111-8111-111111111111", hidden: false }, error: null }),
      single: async () => (h.duplicate ? { data: null, error: { code: "23505" } } : { data: { id: "new" }, error: null }),
      insert: (row: Record<string, unknown>) => (h.writes.push(`insert:${table}`), h.inserted.push(row), chain),
      update: (v: Record<string, unknown>) => (h.writes.push(`update:${table}`), h.updates.push(v), chain),
      upsert: async () => (h.writes.push(`upsert:${table}`), { error: null }),
      delete: () => (h.writes.push(`delete:${table}`), chain),
      then: (r: (v: unknown) => unknown) => r({ error: h.duplicate && table === "doubt_replies" ? { code: "23505" } : null }),
    });
    return chain;
  };
  return { createAdminClient: () => ({ from: q }) };
});

import { askDoubt, markSolved, reclassifyMine, replyToDoubt, voteReply } from "./actions";

const D = "11111111-1111-4111-8111-111111111111";
const R = "22222222-2222-4222-8222-222222222222";

beforeEach(() => {
  h.me = { id: "asker", role: "student" };
  h.gatedPaths = [];
  h.blocked = false;
  h.scope = null;
  h.doubt = { user_id: "asker", kind: "doubt", status: "open", cohort_id: null };
  h.writes = [];
  h.inserted = [];
  h.duplicate = false;
  h.updates = [];
  h.toAdmins = [];
  h.toAsker = [];
});

describe("a long question with an emoji", () => {
  it("is saved without half an emoji in it, which the database refuses", async () => {
    const r = await askDoubt({ title: `${"a".repeat(190)}\uD83D...`, body: `${"b".repeat(4999)}\u{1F600} and more` });
    expect(r.error).toBeNull();
    const row = h.inserted[0] as { title: string; body: string };
    expect(row.title).toBe(`${"a".repeat(190)}...`);
    expect(row.body).toBe("b".repeat(4999));
  });
});

describe("Doubts switched off for a student", () => {
  it("refuses every write and checks the /doubts gate", async () => {
    h.blocked = true;
    const calls = [
      askDoubt({ title: "A real doubt", body: "Why?" }),
      replyToDoubt(D, "Because"),
      voteReply(D, R, true),
      markSolved(D, R),
      reclassifyMine(D, "complaint", null),
    ];
    for (const r of await Promise.all(calls)) expect(r.error).toBe("Doubts is switched off for your account.");
    expect(h.gatedPaths).toEqual(Array(5).fill("/doubts"));
    expect(h.writes).toEqual([]);
  });

  it("an answer sent again under its key is the same row, never a second one, also with other words", async () => {
    await replyToDoubt(D, "Because", undefined, "one-answer-1");
    h.duplicate = true;
    expect(await replyToDoubt(D, "Because of this", undefined, "one-answer-1")).toEqual({ error: null, earlier: true });
    expect(h.inserted[0]!.id).toBe(h.inserted[1]!.id);
    await replyToDoubt(D, "Because", undefined, "one-answer-2");
    expect(h.inserted[2]!.id).not.toBe(h.inserted[0]!.id);
  });

  it("lets an open student post", async () => {
    expect((await askDoubt({ title: "A real doubt", body: "Why?" })).error).toBeNull();
    expect(h.writes).toContain("insert:doubts");
  });
});

describe("admin on someone else's post", () => {
  it("in test mode changes only the test student's posts", async () => {
    h.me = { id: "owner", role: "admin" };
    h.scope = { as: "admin", testUserId: "test-student" };
    expect((await reclassifyMine(D, "complaint", null)).error).not.toBeNull();
    expect((await markSolved(D, R)).error).not.toBeNull();
    expect(h.writes).toEqual([]);
    h.doubt = { ...h.doubt, user_id: "test-student" };
    expect((await reclassifyMine(D, "complaint", null)).error).toBeNull();
  });

  it("a student cannot change another student's post", async () => {
    h.me = { id: "other", role: "student" };
    expect((await reclassifyMine(D, "complaint", null)).error).toBe("You can only change your own post.");
    expect(h.writes).toEqual([]);
  });
});

describe("a doubt sent again after a lost answer, and I agree on the posting rules", () => {
  it("answers a resent doubt (same app id) with the one already posted, without posting it twice", async () => {
    h.doubt = { id: "first", user_id: "asker", kind: "doubt", status: "open", cohort_id: null };
    const r = await askDoubt({ title: "A real doubt", body: "Why?", clientId: "abcdefgh123" });
    expect(r).toEqual({ error: null, id: "first" });
    expect(h.writes).not.toContain("insert:doubts");
  });

  it("posts as before when the same words were not just sent", async () => {
    h.doubt = null as unknown as Record<string, unknown>;
    const r = await askDoubt({ title: "A real doubt", body: "Why?", clientId: "abcdefgh123" });
    expect(r.error).toBeNull();
    expect(h.writes).toContain("insert:doubts");
  });

  it("stores I agree with the post and still posts", async () => {
    h.doubt = null as unknown as Record<string, unknown>;
    const r = await askDoubt({ title: "A real doubt", body: "Why?", acceptConduct: true });
    expect(r.error).toBeNull();
    expect(h.writes).toEqual(expect.arrayContaining(["update:profiles", "insert:doubts"]));
  });
});

describe("asked from a page or a question", () => {
  const place = { at: "quiz" as const, page: "Module 1", path: "/study/m01/s1", q: { key: "k1", text: "Which one?", right: "B", pick: "C" }, wrong: true };
  const send = () => askDoubt({ title: "I think this answer is wrong", body: "", place, clientId: "client-0001" });

  it("keeps the place, and a resend gets the same id instead of a second post", async () => {
    await send();
    const first = h.inserted[0]!;
    expect(String(first.topic)).toContain('"key":"k1"');
    expect(first.kind).toBe("doubt");
    h.duplicate = true;
    expect(await send()).toEqual({ error: null, id: first.id });
    expect(h.inserted[1]!.id).toBe(first.id);
  });
  it("refuses words kept by another account", async () => {
    expect((await askDoubt({ title: "Why?", body: "", place, expectUser: "someone" })).error).toBeTruthy();
    expect(h.writes).toEqual([]);
  });
});

describe("patient details in a doubt", () => {
  it("a student is refused with the kind only, and false alarm posts it with its lines kept", async () => {
    const ask = { title: "Is this mania?", body: "Seen today.\nName: Asha Patel" };
    expect(await askDoubt(ask)).toEqual({ error: "Take out the name after \"Name:\". Patients must not be named in your work.", patient: ["name"] });
    expect(h.writes).toEqual([]);
    expect((await askDoubt({ ...ask, falseAlarm: true })).error).toBeNull();
    expect(h.inserted[0]).toMatchObject({ body: ask.body });
  });

  it("answers are checked too; the student's own name, private concerns and the VIBHA team are fine", async () => {
    expect((await replyToDoubt(D, "Call 98765 43210")).patient).toEqual(["phone"]);
    expect((await replyToDoubt(D, "Call 98765 43210", true)).error).toBeNull();
    h.me = { id: "asker", role: "student", name: "Riya Shah" };
    expect((await askDoubt({ title: "A real doubt", body: "Name: Riya Shah" })).error).toBeNull();
    expect((await askDoubt({ title: "Fees", body: "My number is 98765 43210", markAs: "complaint" })).error).toBeNull();
    h.me = { id: "boss", role: "admin" };
    expect((await replyToDoubt(D, "Write to help@vibha.in")).error).toBeNull();
  });
});

describe("a private concern", () => {
  const concern = (over: object = {}) => ({ user_id: "asker", kind: "complaint", status: "open", cohort_id: null, ...over });

  it("the student writes again: the admins are told, the student is not", async () => {
    h.doubt = concern();
    expect((await replyToDoubt(D, "It is still not solved")).error).toBeNull();
    expect(h.toAdmins).toEqual([expect.objectContaining({ doubtId: D, kind: "complaint", again: true })]);
    expect(h.toAsker).toEqual([]);
    expect(h.updates).toEqual([]);
  });

  it("solved and the student writes again: it waits again", async () => {
    h.doubt = concern({ status: "solved" });
    expect((await replyToDoubt(D, "It came back")).error).toBeNull();
    expect(h.updates).toEqual([expect.objectContaining({ status: "open", solved_reply_id: null })]);
  });

  it("the team's answer on a solved one leaves it solved, and is named so it is told once", async () => {
    h.me = { id: "owner", role: "admin" };
    h.doubt = concern({ status: "solved" });
    await replyToDoubt(D, "Good to hear");
    expect(h.updates).toEqual([]);
    expect(h.toAdmins).toEqual([]);
    expect(h.toAsker).toEqual([expect.objectContaining({ teamReplyId: h.inserted[0]!.id })]);
  });

  it("can be written and answered with Doubts switched off, by the one who wrote it only", async () => {
    h.blocked = true;
    expect((await askDoubt({ title: "Problem: My studies", body: "The page stays white", markAs: "complaint" })).error).toBeNull();
    h.doubt = concern();
    expect((await replyToDoubt(D, "One more thing")).error).toBeNull();
    expect((await markSolved(D, R)).error).toBeNull();
    h.me = { id: "other", role: "student" };
    expect((await replyToDoubt(D, "Hello")).error).toBe("Doubts is switched off for your account.");
  });

  it("never becomes a doubt the batch can read, for nobody", async () => {
    h.doubt = concern();
    expect((await reclassifyMine(D, "doubt", null)).error).toMatch(/stays private/);
    h.me = { id: "owner", role: "admin" };
    expect((await reclassifyMine(D, "doubt", null)).error).toMatch(/stays private/);
    expect(h.writes).toEqual([]);
  });
});
