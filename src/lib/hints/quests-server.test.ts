import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({ db: null as unknown, pay: vi.fn(async () => ({ ok: true })) }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db }));
vi.mock("@/lib/leagues/xp", () => ({ awardXp: h.pay }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined, set: () => undefined }) }));

import { emptyState, type LearnState } from "@/lib/learn/engine";
import { questsFor } from "./quests";
import { loadQuests } from "./server";

const NOW = new Date("2026-12-23T12:00:00+05:30");
const DAY = "2026-12-23";
const AT = NOW.toISOString();
/** A student whose second quest today is this one. */
const studentWith = (id: "case" | "game") => Array.from({ length: 50 }, (_, i) => `u${i}`).find((u) => questsFor(u, DAY).includes(id))!;

let db: TestDb;
beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  h.pay.mockClear();
  h.db = db = makeTestDb({}, [], { hint_ledger: [["user_id", "slot"]] });
});
afterEach(() => void vi.useRealTimers());

const slots = () => (db.tables.hint_ledger ?? []).map((r) => r.slot).sort();
const state = (o: Partial<LearnState>): LearnState => ({ ...emptyState(), ...o });
/** Everything done today: the section, the note, the points, the goal, the second day in a row. */
const busy = () => {
  const s = emptyState();
  return state({ xp: 60, history: { "2026-12-22": 30, [DAY]: 30 }, streak: { ...s.streak, count: 2, best: 2, lastDay: DAY }, daily: { ...s.daily, day: DAY, xp: 30, goalHit: true }, study: { ...s.study, done: { x: DAY } }, notesRead: { n: DAY } });
};
const finish = (user: string, status = "solved") => (db.tables.daily_case_results = [{ id: 1, user_id: user, mode: "daily", day: DAY, status, updated_at: AT }]);

describe("today's quests on the server", () => {
  it.each(["case", "game"] as const)("with the %s quest: all three done pays each quest and every spare hint, once", async (id) => {
    const user = studentWith(id);
    finish(user);
    const r = await loadQuests(user, NOW, Promise.resolve(busy()));
    expect(r).toMatchObject({ done: true, paid: true });
    expect(h.pay).toHaveBeenCalledTimes(4);
    const all = [`earn:goal:${DAY}`, `earn:quests:${DAY}`, `earn:streak:${DAY}`];
    expect(slots()).toEqual(all);
    await loadQuests(user, NOW, Promise.resolve(busy()));
    expect(slots()).toEqual(all);
  });

  it.each(["case", "game"] as const)("with the %s quest: a case still open does not finish it", async (id) => {
    const user = studentWith(id);
    finish(user, "playing");
    const r = await loadQuests(user, NOW, Promise.resolve(busy()));
    expect(r.quests.find((q) => q.id === id)!.done).toBe(false);
    expect(slots()).toEqual([`earn:goal:${DAY}`, `earn:streak:${DAY}`]);
  });

  it("every student with a learn state is settled, also one with no points, streak or finished section yet", async () => {
    // Not "started" by any of those signs, yet the goal was hit today: the hint is still theirs.
    const s = emptyState();
    const early = state({ daily: { ...s.daily, day: DAY, goalHit: true } });
    expect([early.xp, early.streak.lastDay, Object.keys(early.study.done).length]).toEqual([0, null, 0]);
    await loadQuests("u1", NOW, Promise.resolve(early));
    expect(slots()).toEqual([`earn:goal:${DAY}`]);
  });

  it("the page could not read the state: it is read here, and with no row at all nothing is settled", async () => {
    await loadQuests("u1", NOW, Promise.resolve(null));
    expect(slots()).toEqual([]);
    db.tables.learn_progress = [{ user_id: "u1", state: busy() }];
    await loadQuests("u1", NOW, Promise.resolve(null));
    expect(slots()).toEqual([`earn:goal:${DAY}`, `earn:streak:${DAY}`]);
  });

  it("the hint rows are read next to the game checks, not after them", async () => {
    const user = studentWith("game");
    let open: () => void = () => undefined;
    const gate = new Promise<void>((r) => (open = r));
    const seen: string[] = [];
    h.db = {
      from: (t: string) => {
        seen.push(t);
        const q = db.from(t);
        if (t !== "games2_results") return q;
        const held: unknown = new Proxy(q, { get: (o, k) => (k === "then" ? (ok: never, bad: never) => gate.then(() => o).then(ok, bad) : (...a: unknown[]) => ((o as unknown as Record<string | symbol, (...a: unknown[]) => unknown>)[k]!(...a), held)) });
        return held;
      },
    };
    const work = loadQuests(user, NOW, Promise.resolve(busy()));
    await vi.waitFor(() => expect(seen).toContain("hint_ledger"));
    open();
    await work;
  });
});
