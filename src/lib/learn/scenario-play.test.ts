import { describe, expect, it } from "vitest";
import { caseResult, choiceOrder, markOf, revealBeat, scenarioView, withMark } from "./scenario-play";
import { SCENARIOS } from "./scenarios";

describe("What would you do: the server's rules", () => {
  it("a dealt case carries no grades and keeps every choice", () => {
    for (const sc of SCENARIOS) {
      const v = scenarioView(sc, 11);
      expect(v.beats.length).toBe(sc.beats.length);
      v.beats.forEach((b, bi) => {
        expect(b.choices.map((c) => c.text).sort()).toEqual(sc.beats[bi]!.choices.map((c) => c.text).sort());
        for (const c of b.choices) expect(Object.keys(c)).toEqual(["text"]);
      });
      expect(JSON.stringify(v)).not.toMatch(/"(outcome|grade|consequence|result|why|learn)"/);
    }
  });

  it("the choice order is fixed per round and differs between rounds", () => {
    const sc = SCENARIOS[0]!;
    const n = sc.beats[0]!.choices.length;
    expect(choiceOrder(3, sc.id, 0, n)).toEqual(choiceOrder(3, sc.id, 0, n));
    const orders = new Set(Array.from({ length: 20 }, (_, s) => choiceOrder(s, sc.id, 0, n).join()));
    expect(orders.size).toBeGreaterThan(1);
  });

  it("reveals the picked choice by its place shown, with the take-away on the last step", () => {
    const sc = SCENARIOS.find((x) => x.learn && x.beats.length > 1)!;
    const order = choiceOrder(5, sc.id, 0, sc.beats[0]!.choices.length);
    const r = revealBeat(sc, 0, 5, 0, 0)!;
    expect(r.choices[0]!.text).toBe(sc.beats[0]!.choices[order[0]!]!.text);
    expect(r.learn).toBeUndefined();
    expect(revealBeat(sc, sc.beats.length - 1, 5, 0, 0)!.learn).toEqual(sc.learn);
    expect(revealBeat(sc, 0, 5, 99, 0)).toBeNull();
    expect(revealBeat(sc, 99, 5, 0, 0)).toBeNull();
  });

  it("marks: best full, ok or a hinted best a near miss, harm wrong", () => {
    expect(markOf({ text: "", outcome: "best", consequence: "" }, 1)).toBe(2);
    expect(markOf({ text: "", outcome: "best", consequence: "" }, 2)).toBe(1);
    expect(markOf({ text: "", outcome: "ok", consequence: "" }, 0)).toBe(1);
    expect(markOf({ text: "", outcome: "harm", consequence: "" }, 0)).toBe(0);
  });

  it("a case is right only with full marks on every step", () => {
    const sc = SCENARIOS.find((x) => x.beats.length === 2)!;
    let a = withMark([], 1, 0, 2);
    expect(caseResult(sc, 1, a)).toEqual({ correct: false, xp: 10 });
    a = withMark(a, 1, 1, 0);
    a = withMark(a, 1, 1, 2);
    expect(a).toEqual(["1.0.2", "1.1.2"]);
    expect(caseResult(sc, 1, a)).toEqual({ correct: true, xp: 20 });
    expect(caseResult(sc, 0, a)).toEqual({ correct: false, xp: 0 });
  });
});
