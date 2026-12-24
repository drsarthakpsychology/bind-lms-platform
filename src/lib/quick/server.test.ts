import { beforeEach, describe, expect, it, vi } from "vitest";
import type { HistoryRow } from "@/lib/history/order";

/** Quick quiz and Revise today on the server: nothing is given away early, the first answer counts, and each answer is saved where its question belongs. */

const h = vi.hoisted(() => ({
  books: {} as Record<string, HistoryRow[]>,
  steps: new Map<string, unknown>(),
  record: vi.fn(async () => true),
  payXp: vi.fn(async () => 15),
  saveResult: vi.fn(async () => true),
  gradeAnswers: vi.fn(async () => undefined),
  due: [] as { tool: string; item: string }[],
  smart: [] as string[],
  past: [] as { stage: number; score: number }[],
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/games/token", () => ({ sign: (x: unknown) => JSON.stringify(x), verify: (t: string) => { try { return JSON.parse(t); } catch { return null; } }, secretSeed: (_: string, run: string, s: number) => run.length + s }));
vi.mock("@/lib/history/server", async () => {
  const { seededRng } = await import("@/lib/history/order");
  return { loadHistory: vi.fn(async (_u: string, tool: string) => ({ ready: true, map: new Map((h.books[tool] ?? []).map((r) => [r.item, r])) })), record: h.record, requestRng: () => seededRng(7) };
});
vi.mock("@/lib/games-sims/server/results", () => ({ adminDb: () => null, gradeAnswers: h.gradeAnswers, payXp: h.payXp, saveResult: h.saveResult }));
vi.mock("@/lib/games-sims/server/run-steps", () => ({
  oncePerStep: async (_u: string, game: string, run: string, step: string, make: () => unknown) => {
    const key = `${game}|${run}|${step}`;
    if (h.steps.has(key)) return { result: h.steps.get(key), fresh: false };
    const result = await make();
    h.steps.set(key, result);
    return { result, fresh: true };
  },
}));
vi.mock("./level", () => ({ pastRounds: async () => h.past }));
vi.mock("./due", async () => {
  const { cardByKey } = await import("./cards");
  const findCard = async (tool: string, item: string) => cardByKey(`${tool}|${item}`);
  return {
    findCard,
    dueList: async () => h.due,
    dueCards: async (list: { tool: string; item: string }[], n: number) => (await Promise.all(list.slice(0, n).map((d) => findCard(d.tool, d.item)))).filter(Boolean),
    saveToLearnState: vi.fn(async () => true),
  };
});
vi.mock("@/lib/prep/path", () => ({ loadSmart: async () => ({ ids: h.smart }) }));

import { allCards, cardByKey, shownOptions } from "./cards";
import { answerRound, dealRound } from "./server";
import type { QuizDeal } from "./types";

const me = { id: "u1", role: "student" };
type Dealt = Extract<QuizDeal, { token: string }>;
const deal = async (input = {}): Promise<Dealt> => {
  const d = await dealRound(me, input);
  if (!d.ok || !("token" in d)) throw new Error("no round");
  return d;
};
type Token = { r: string; s: number; q: string[]; a: string };
const keyOf = (t: string, n: number) => {
  const r = JSON.parse(t) as Token;
  const card = cardByKey(r.q[n]!)!;
  return { card, ...shownOptions(card, r.r.length + r.s) };
};
const ok = async (token: string, n: number, pick: number) => {
  const r = await answerRound(me, { token, n, pick });
  if (!r.ok) throw new Error(r.error);
  return r;
};

beforeEach(() => {
  h.books = {};
  h.steps.clear();
  h.due = [];
  h.smart = [];
  h.past = [];
  vi.clearAllMocks();
});

describe("a round", () => {
  it("sends one question at a time and never the answer or the why", async () => {
    const d = await deal();
    expect(d.total).toBe(10);
    const { card } = keyOf(d.token, 0);
    expect(d.question.prompt).toBe(card.prompt);
    const seen = JSON.stringify(d.question);
    expect(seen).not.toContain(card.why);
    expect(Object.keys(d.question)).not.toEqual(expect.arrayContaining(["answer"]));
    // Signed, so a browser cannot change it; it must also stay short enough to be accepted back.
    expect(d.token.length).toBeLessThan(1400);
  });

  it("marks the pick, says why it is wrong, and hands over the next question", async () => {
    const d = await deal({ topic: "medicines" });
    const { answer, options } = keyOf(d.token, 0);
    const wrong = (answer + 1) % options.length;
    const r = await ok(d.token, 0, wrong);
    expect(r.reveal).toMatchObject({ picked: wrong, correct: false, answer });
    expect(r.reveal.why.length).toBeGreaterThan(3);
    expect(r.next?.n).toBe(1);
    expect(h.record).toHaveBeenCalledWith("u1", expect.any(String), expect.any(String), false);
  });

  it("the first answer is the one that counts, however often it is sent", async () => {
    const d = await deal();
    const { answer, options } = keyOf(d.token, 0);
    const wrong = (answer + 1) % options.length;
    await ok(d.token, 0, wrong);
    const again = await ok(d.token, 0, answer);
    expect(again.reveal).toMatchObject({ picked: wrong, correct: false });
    expect(h.record).toHaveBeenCalledTimes(1);
  });

  it("another student's round, a made-up one, and a question out of turn are refused", async () => {
    const d = await deal();
    expect(await answerRound({ id: "u2", role: "student" }, { token: d.token, n: 0, pick: 0 })).toMatchObject({ ok: false, ended: true });
    expect(await answerRound(me, { token: "junk", n: 0, pick: 0 })).toMatchObject({ ok: false, ended: true });
    expect(await answerRound(me, { token: d.token, n: 3, pick: 0 })).toMatchObject({ ok: false, ended: true });
    expect(await answerRound(me, { token: d.token, n: 0, pick: 9 })).toMatchObject({ ok: false });
    expect(h.record).not.toHaveBeenCalled();
  });

  it("ends with the score, the points once, and what to read again", async () => {
    let { token } = await deal();
    let last: Awaited<ReturnType<typeof ok>> | null = null;
    for (let n = 0; n < 10; n++) {
      const { answer, options } = keyOf(token, n);
      last = await ok(token, n, n === 4 ? (answer + 1) % options.length : answer);
      token = last.token;
    }
    expect(last!.next).toBeNull();
    expect(last!.end).toMatchObject({ right: 9, total: 10, xp: 15 });
    expect(last!.end!.missed).toHaveLength(1);
    expect(h.saveResult).toHaveBeenCalledTimes(1);
    expect(h.payXp).toHaveBeenCalledTimes(1);
  });

  it("starts at the level of the last rounds", async () => {
    h.past = [1, 1, 1].map((stage) => ({ stage, score: 0.9 }));
    const d = await deal();
    expect((JSON.parse(d.token) as { l: number }).l).toBe(2);
  });
});

describe("Revise today", () => {
  it("asks what is due, from any game, and says so", async () => {
    const [a, b] = [allCards().find((c) => c.tool === "blitz")!, allCards().find((c) => c.tool === "sort")!];
    h.due = [{ tool: a.tool, item: a.item }, { tool: b.tool, item: b.item }];
    const d = await deal({ mode: "revise" });
    expect(d.total).toBe(2);
    expect(d.question.again).toBe(true);
    // A revise round never sets the quiz level.
    const one = await ok(d.token, 0, keyOf(d.token, 0).answer);
    await ok(one.token, 1, keyOf(one.token, 1).answer);
    expect(h.saveResult).not.toHaveBeenCalled();
  });

  it("nothing due is said plainly, not as an error", async () => {
    expect(await dealRound(me, { mode: "revise" })).toMatchObject({ ok: true, empty: true });
  });
});
