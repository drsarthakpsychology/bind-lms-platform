import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({
  rows: new Map<string, unknown>(),
  history: new Map<string, unknown>(),
  user: "u1" as string | null,
  pay: vi.fn(async (...a: [string, string, number, string]) => a[2]),
  record: vi.fn(async () => true),
}));
vi.mock("@/lib/history/server", () => ({ loadHistory: async () => ({ ready: true, map: h.history }), record: h.record, requestRng: () => () => 0.5 }));
vi.mock("@/lib/games-sims/server/results", () => ({ currentUser: async () => (h.user ? { id: h.user, role: "student" } : null), payXpOnce: h.pay }));
vi.mock("@/lib/games-sims/server/run-steps", () => ({
  oncePerStep: async (u: string, g: string, r: string, s: string, make: () => unknown) => {
    const k = [u, g, r, s].join("|");
    if (h.rows.has(k)) return { result: h.rows.get(k), fresh: false };
    const result = await make();
    h.rows.set(k, result);
    return { result, fresh: true };
  },
}));

import { sign, verify } from "@/lib/games/token";
import { istToday } from "@/lib/learn/engine";
import { MERGED_INTO } from "@/lib/learn/scenario-rich";
import { choiceOrder } from "@/lib/learn/scenario-play";
import { decisionById } from "@/lib/learn/decisions";
import { scenarioId } from "@/lib/learn/scenarios";
import { answerScenarioBeat, dealScenarioRound, resumeScenarioRound } from "./actions";

type Round = { u: string; r: string; ids: string[]; s: number; t: number; a: string[] };

beforeEach(() => {
  h.rows.clear();
  h.history.clear();
  h.user = "u1";
  h.pay.mockClear();
  h.record.mockClear();
});

/** The place shown of the choice with this outcome. */
function shownPick(token: string, si: number, bi: number, outcome: "best" | "ok" | "harm"): number {
  const t = verify<Round>(token)!;
  const sc = decisionById(t.ids[si]!)!;
  const order = choiceOrder(t.s, sc.id, bi, sc.beats[bi]!.choices.length);
  const k = order.findIndex((i) => sc.beats[bi]!.choices[i]!.outcome === outcome);
  return k >= 0 ? k : order.findIndex((i) => sc.beats[bi]!.choices[i]!.outcome !== "best");
}

describe("What would you do on the server", () => {
  it("deals a round with no grades, results, reasons or debriefs", async () => {
    const d = await dealScenarioRound();
    if (!d.ok) throw new Error(d.error);
    expect(d.deck.length).toBe(5);
    const text = JSON.stringify(d.deck);
    for (const key of ['"outcome"', '"grade"', '"consequence"', '"result"', '"why"', '"learn"', '"debrief"', '"objective"']) expect(text).not.toContain(key);
    // The token is readable but holds ids, not answers.
    expect(Buffer.from(d.token.split(".")[0]!, "base64url").toString()).not.toContain("outcome");
  });

  it("refuses a signed-out player", async () => {
    h.user = null;
    expect(await dealScenarioRound()).toEqual({ ok: false, error: "Please sign in again." });
  });

  it("grades a step, keeps the first answer, and pays and records once at the case's end", async () => {
    const d = await dealScenarioRound();
    if (!d.ok) throw new Error(d.error);
    let token = d.token;
    const sc = d.deck[0]!;
    for (let bi = 0; bi < sc.beats.length; bi++) {
      const best = shownPick(token, 0, bi, "best");
      const r = await answerScenarioBeat({ token, si: 0, bi, pick: best, hints: 0 });
      if (!r.ok) throw new Error(r.error);
      expect(r.reveal.mark).toBe(2);
      expect(r.reveal.choices[r.reveal.pick]!.outcome).toBe("best");
      // A second answer to the same step gets the first one back.
      const again = await answerScenarioBeat({ token, si: 0, bi, pick: shownPick(token, 0, bi, "harm"), hints: 0 });
      expect(again.ok && again.reveal.pick).toBe(best);
      token = r.token;
      if (bi === sc.beats.length - 1) expect(r.reveal.done).toEqual({ correct: true, xp: 10 * sc.beats.length });
      else expect(r.reveal.done).toBeUndefined();
    }
    expect(h.pay).toHaveBeenCalledTimes(1);
    expect(h.pay).toHaveBeenCalledWith("u1", "wwyd", 10 * sc.beats.length, `${sc.id}:${istToday()}`);
    expect(h.record).toHaveBeenCalledWith("u1", "wwyd", sc.id, true);
  });

  it("two or more hints make a best answer a near miss", async () => {
    const d = await dealScenarioRound();
    if (!d.ok) throw new Error(d.error);
    const r = await answerScenarioBeat({ token: d.token, si: 0, bi: 0, pick: shownPick(d.token, 0, 0, "best"), hints: 2 });
    expect(r.ok && r.reveal.mark).toBe(1);
  });

  it("refuses another student's round and a stale one", async () => {
    const d = await dealScenarioRound();
    if (!d.ok) throw new Error(d.error);
    h.user = "u2";
    expect((await answerScenarioBeat({ token: d.token, si: 0, bi: 0, pick: 0, hints: 0 })).ok).toBe(false);
    h.user = "u1";
    const t = verify<Round>(d.token)!;
    const stale = sign({ ...t, t: Date.now() - 8 * 24 * 3600_000 });
    expect(await answerScenarioBeat({ token: stale, si: 0, bi: 0, pick: 0, hints: 0 })).toEqual({ ok: false, error: "This round has ended. Start a new one.", ended: true });
  });

  it("resumes a saved round: the same run and marks while the token is good, merged ids folded", async () => {
    const d = await dealScenarioRound();
    if (!d.ok) throw new Error(d.error);
    const r = await answerScenarioBeat({ token: d.token, si: 0, bi: 0, pick: 0, hints: 0 });
    if (!r.ok) throw new Error(r.error);
    const ids = d.deck.map((x) => x.id);
    const back = await resumeScenarioRound({ token: r.token, ids, at: 1 });
    if (!back.ok) throw new Error(back.error);
    expect(back.at).toBe(1);
    expect(verify<Round>(back.token)!.r).toBe(verify<Round>(d.token)!.r);
    expect(verify<Round>(back.token)!.a.length).toBe(1);

    const [gone, kept] = [...MERGED_INTO.entries()][0]!;
    const merged = await resumeScenarioRound({ ids: [gone, kept], at: 1 });
    if (!merged.ok) throw new Error(merged.error);
    expect(merged.deck.map((x) => x.id)).toEqual([scenarioId(kept)]);
    expect(merged.at).toBe(0);
  });

  it("deals never-played cases first, counting a merged-away id as its kept case", async () => {
    const [gone, kept] = [...MERGED_INTO.entries()][0]!;
    const sc = decisionById(kept)!;
    h.history.set(gone, { item: gone, seen: 1, ok: true, at: Date.now() - 1000, due: null });
    const d = await dealScenarioRound({ noteId: sc.noteId });
    if (!d.ok) throw new Error(d.error);
    // The kept case counts as done, so it comes only when nothing new is left.
    const others = (await import("@/lib/learn/scenario-play")).scenarioPool(sc.noteId).filter((x) => x.id !== sc.id);
    if (others.length) expect(d.deck.map((x) => x.id)).not.toContain(sc.id);
  });
});
