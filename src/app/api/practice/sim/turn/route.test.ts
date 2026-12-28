import { beforeEach, describe, expect, it, vi } from "vitest";
import { SEED_CASES } from "@/lib/psychopharm/sim/cases";

vi.mock("server-only", () => ({}));

const SESSION = "11111111-1111-4111-8111-111111111111";
const MSG = "33333333-3333-4333-8333-333333333333";
type Row = Record<string, unknown>;

const m = vi.hoisted(() => ({
  turns: [] as Record<string, unknown>[],
  usage: 0,
  allowed: true,
  aiOn: true,
  owner: "u1",
  clock: 0,
  run: vi.fn(),
}));

vi.mock("@/lib/auth/api-guard", () => ({ requireStudentApi: async () => ({ ok: true, profile: { id: "u1" } }) }));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: async () => m.allowed }));
vi.mock("@/lib/ai/guards", () => ({ guardStudentCall: () => {} }));
vi.mock("@/lib/ai/router", () => ({ isEnabled: () => m.aiOn }));
vi.mock("@/lib/sim/engine", () => ({ runPatientTurn: m.run }));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from(table: string) {
      const tests: ((r: Row) => boolean)[] = [];
      let newest = false;
      let max = Infinity;
      let count = false;
      const rows = () => {
        if (table === "sim_sessions") return [{ id: SESSION, case_id: "c1", user_id: m.owner, status: "active", difficulty: "cooperative", seed: null }];
        if (table === "sim_cases") return [{ title: SEED_CASES[0].title, case_data: SEED_CASES[0] }];
        const got = m.turns.filter((r) => tests.every((t) => t(r)));
        return (newest ? got.reverse() : got).slice(0, max);
      };
      const q = {
        select: (_c: string, o?: { count?: string }) => ((count = Boolean(o?.count)), q),
        eq: (k: string, v: unknown) => (tests.push((r) => r[k] === v), q),
        gt: (k: string, v: string) => (tests.push((r) => String(r[k]) > v), q),
        order: (_k: string, o: { ascending: boolean }) => ((newest = !o.ascending), q),
        limit: (n: number) => ((max = n), q),
        update: () => q,
        maybeSingle: async () => ({ data: rows()[0] ?? null }),
        insert: async (r: Row) => {
          if (table === "ai_usage_log") m.usage++;
          if (table !== "sim_turns") return { error: null };
          if (r.id && m.turns.some((t) => t.id === r.id)) return { error: { code: "23505" } };
          m.turns.push({ id: `row-${m.turns.length}`, created_at: new Date(Date.now() + m.clock++).toISOString(), ...r });
          return { error: null };
        },
        then: (ok: (v: unknown) => unknown) => ok(count ? { count: rows().length } : { data: rows(), error: null }),
      };
      return q;
    },
  }),
}));

import { GET, POST } from "./route";

const send = async (message: string, extra: Row = {}) => {
  const res = await POST(new Request("http://x/api/practice/sim/turn", { method: "POST", body: JSON.stringify({ sessionId: SESSION, message, ...extra }) }));
  return { status: res.status, body: (await res.json()) as Row };
};

beforeEach(() => {
  m.turns = [];
  m.usage = 0;
  m.allowed = true;
  m.aiOn = true;
  m.owner = "u1";
  m.clock = 0;
  m.run.mockReset().mockImplementation(async (_c: unknown, state: Row) => ({ reply: "Some days, yes.", state: { ...state, fatigue: 1 }, decision: { affect: "sad" }, usedFallback: false, regenerated: false, move: "partial_disclose" }));
});

describe("POST /api/practice/sim/turn", () => {
  it("a student about themselves: help at once, no model, nothing saved", async () => {
    const { status, body } = await send("I want to die");
    expect(status).toBe(200);
    expect(body.support).toBe("pause");
    expect(String(body.reply)).toMatch(/14416.*112/);
    expect(m.run).not.toHaveBeenCalled();
    expect(m.turns).toHaveLength(0);
    expect(m.usage).toBe(0);
  });

  it("help shows even over the message limit", async () => {
    m.allowed = false;
    expect((await send("I am going to kill myself")).body.support).toBe("pause");
    expect((await send("How are you?")).status).toBe(429);
  });

  it("asking the patient about suicide reaches the patient", async () => {
    const { body } = await send("Do you want to die?");
    expect(m.run).toHaveBeenCalledOnce();
    expect(body).toMatchObject({ reply: "Some days, yes.", support: null, aiFallback: false });
    expect(m.turns.map((t) => t.role)).toEqual(["student", "patient"]);
  });

  it("unsure: the patient answers and the quiet line is asked for", async () => {
    const { body } = await send('You said "I want to die". Tell me more.');
    expect(body).toMatchObject({ reply: "Some days, yes.", support: "line" });
  });

  it("the same message sent again is saved once and gets the same reply", async () => {
    const first = await send("How is your sleep?", { messageId: MSG });
    const again = await send("How is your sleep?", { messageId: MSG });
    expect(again.body).toMatchObject({ reply: first.body.reply, repeat: true });
    expect(m.turns).toHaveLength(2);
    expect(m.run).toHaveBeenCalledOnce();
  });

  it("sent again while the first is being answered: wait; if the first was lost: answered once", async () => {
    m.turns.push({ id: MSG, session_id: SESSION, role: "student", content: "How is your sleep?", created_at: new Date().toISOString() });
    expect(await send("How is your sleep?", { messageId: MSG })).toMatchObject({ status: 409, body: { pending: true } });
    m.turns[0]!.created_at = new Date(Date.now() - 200_000).toISOString();
    expect((await send("How is your sleep?", { messageId: MSG })).body.reply).toBe("Some days, yes.");
    expect(m.turns.map((t) => t.role)).toEqual(["student", "patient"]);
    // The question is not shown to the patient as something already asked.
    expect(m.run.mock.calls[0]![3]).toEqual([]);
  });

  it("a message without an id still works (older screens)", async () => {
    expect((await send("How is your sleep?")).status).toBe(200);
    expect(m.turns).toHaveLength(2);
  });

  it("says when the reply was pre-written", async () => {
    m.run.mockRejectedValue(new Error("down"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await send("How is your sleep?")).body.aiFallback).toBe(true);
    m.aiOn = false;
    expect((await send("And your appetite?")).body.aiFallback).toBe(true);
  });
});

describe("GET /api/practice/sim/turn", () => {
  const get = (id: string) => GET(new Request(`http://x/api/practice/sim/turn?sessionId=${id}`));
  it("gives the saved conversation to its owner only", async () => {
    await send("How is your sleep?", { messageId: MSG });
    const j = (await (await get(SESSION)).json()) as { turns: Row[] };
    expect(j.turns.map((t) => t.content)).toEqual(["How is your sleep?", "Some days, yes."]);
    m.owner = "someone-else";
    expect((await get(SESSION)).status).toBe(404);
    expect((await get("nope")).status).toBe(400);
  });
});
