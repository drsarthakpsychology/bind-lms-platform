import { describe, expect, it } from "vitest";
import { WORD_POOL, freshList, RESERVE_WORDS, editDistanceAtMostOne } from "./scoring";
import { SERIAL } from "./practicals/serial";

describe("a restarted word list", () => {
  const plan = SERIAL.plan(7);
  const taken = new Set(plan.flatMap((t) => (t.stim.t === "list" ? t.stim.words : [])));

  it("spare words are new and never mistaken for a planned word", () => {
    const planned = [...taken, ...WORD_POOL, "marble", "bottle", "cotton", "spider", "pocket", "ribbon", "turtle", "walnut"];
    for (const w of RESERVE_WORDS) {
      expect(planned.includes(w)).toBe(false);
      for (const p of planned) expect(editDistanceAtMostOne(w, p)).toBe(false);
    }
    expect(new Set(RESERVE_WORDS).size).toBe(RESERVE_WORDS.length);
    for (const a of RESERVE_WORDS) for (const b of RESERVE_WORDS) if (a !== b) expect(editDistanceAtMostOne(a, b)).toBe(false);
  });

  it("gives new words of the same length, none seen before", () => {
    const list = plan[1].stim.t === "list" ? plan[1].stim.words : [];
    const next = freshList(list, taken);
    expect(next).toHaveLength(list.length);
    for (const w of next) expect(taken.has(w)).toBe(false);
  });

  it("when the spare words run out, the order still changes", () => {
    const list = plan[1].stim.t === "list" ? plan[1].stim.words : [];
    const used = new Set([...taken, ...RESERVE_WORDS]);
    const next = freshList(list, used);
    expect([...next].sort()).toEqual([...list].sort());
    expect(next).not.toEqual(list);
  });
});
