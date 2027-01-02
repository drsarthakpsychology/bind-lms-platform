import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

const h = vi.hoisted(() => ({ db: null as unknown as TestDb, send: vi.fn<(...a: unknown[]) => Promise<{ error: null }>>(async () => ({ error: null })), ask: null as string | null }));
vi.mock("server-only", () => ({}));
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), cache: (f: unknown) => f }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db }));
vi.mock("@/lib/notify/send", () => ({ sendNotifications: h.send }));
vi.mock("@/lib/profile-number/store", () => ({ numberAskIn: async () => h.ask }));
vi.mock("@/lib/people/hidden-ids", () => ({ loadStudentHiddenIds: async () => new Set<string>() }));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null }));

import { loadDoubt } from "./data";
import { addConcernNote, closeConcern, concernNotes } from "./notes";

const open = (missing: string[] = []) => {
  h.db = makeTestDb(
    {
      doubts: [{ id: "c1", user_id: "asha", kind: "complaint", status: "open", title: "Problem", body: "x", topic: null, cohort_id: null, solved_reply_id: null, created_at: "2027-01-01T00:00:00Z" }, { id: "d1", user_id: "asha", kind: "doubt", status: "open", title: "Why", body: "", topic: null, cohort_id: null, created_at: "2027-01-01T00:00:00Z" }],
      doubt_replies: [],
      doubt_votes: [],
      doubt_notes: [],
      doubt_closings: [],
      profiles: [{ id: "asha", name: "Asha", email: "a@x.in" }, { id: "boss", name: "Boss", email: "b@x.in" }],
    },
    missing,
  );
};
const me = { id: "boss" };
const student = () => loadDoubt("c1", { userId: "asha", isAdmin: false, cohortIds: [] });

beforeEach(() => {
  h.send.mockClear();
  h.ask = null;
  open();
});

describe("notes on a private concern", () => {
  it("admins read them, and they are in nothing a student loads", async () => {
    expect(await addConcernNote(me, "c1", "Talk to the lead first")).toEqual({ error: null });
    expect(await concernNotes("c1", false)).toMatchObject({ ready: true, canWrite: false, notes: [{ body: "Talk to the lead first", author: "Boss" }] });
    expect(JSON.stringify(await student())).not.toContain("lead first");
    expect(h.send).not.toHaveBeenCalled();
  });

  it("only on a private concern, and no box before the database step", async () => {
    expect((await concernNotes("d1", true)).ready).toBe(false);
    expect((await addConcernNote(me, "d1", "x")).error).toBeTruthy();
    open(["doubt_notes", "doubt_closings"]);
    expect((await concernNotes("c1", true)).ready).toBe(false);
  });
});

describe("closing without a reply", () => {
  it("closes once, tells the student once, and a locked phone shows no reason", async () => {
    const both = await Promise.all([closeConcern(me, "c1", "We spoke about it"), closeConcern(me, "c1", "We spoke about it")]);
    expect(both.filter((r) => !r.error)).toHaveLength(1);
    expect(h.send).toHaveBeenCalledTimes(1);
    const n = h.send.mock.calls[0]![0] as { html: string; lock: object; link: string; title: string };
    expect(n.html).toContain("We spoke about it");
    expect(JSON.stringify([n.lock, n.title])).not.toContain("spoke");
    expect(n.link).toBe("/doubts/c1");
    expect(await student()).toMatchObject({ status: "solved", closed: { reason: "We spoke about it" } });
  });

  it("the line goes away when somebody wrote after it", async () => {
    await closeConcern(me, "c1", "We spoke about it");
    h.db.tables.doubt_replies!.push({ id: "r1", doubt_id: "c1", user_id: "boss", body: "Done", hidden: false, created_at: "2099-01-01T00:00:00Z" });
    expect((await student())!.closed).toBeUndefined();
  });

  it("works before the database step; waits for the decision about a number; never a doubt", async () => {
    h.ask = "asha";
    expect((await closeConcern(me, "c1", null)).error).toMatch(/number/);
    h.ask = null;
    expect((await closeConcern(me, "d1", null)).error).toBeTruthy();
    open(["doubt_notes", "doubt_closings"]);
    expect(await closeConcern(me, "c1", "We spoke about it")).toEqual({ error: null });
    expect((h.send.mock.calls[0]![0] as { html: string }).html).toContain("We spoke about it");
    const t = await student();
    expect([t!.status, t!.closed]).toEqual(["solved", undefined]);
  });
});
