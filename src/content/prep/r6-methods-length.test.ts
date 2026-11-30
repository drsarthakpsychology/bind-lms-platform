import { describe, expect, it } from "vitest";
import { BLITZ_FACTS } from "@/lib/games/blitz/questions";
import { QUESTIONS as PMA } from "./psychometrics-assessment-r6";
import { QUESTIONS as RM } from "./research-methods-r6";
import { QUESTIONS as ST } from "./statistics-r6";

/**
 * Length cue for the round 6 methods sets: the keyed option must not be the
 * one students can find by picking the longest. In each set, the key is the
 * single longest option in at most a third of single-best-answer items, and
 * never more than 1.3 times the longest distractor.
 */
const keyed = (q: { options: readonly string[]; answer: number }) => {
  const len = q.options.map((o) => o.length);
  const others = len.filter((_, i) => i !== q.answer);
  return { longest: others.every((l) => l < len[q.answer]), ratio: len[q.answer] / Math.max(...others) };
};

describe("round 6 methods sets: the key is not the longest option", () => {
  for (const [name, set] of [["research methods", RM], ["statistics", ST], ["psychometrics", PMA]] as const) {
    it(name, () => {
      const items = set.filter((q) => q.type === "mcq" || q.type === "passage");
      expect(items.length).toBeGreaterThan(5);
      const longest = items.filter((q) => keyed(q).longest).map((q) => q.id);
      expect(longest.length / items.length, longest.join(", ")).toBeLessThanOrEqual(1 / 3);
      for (const q of items) expect(keyed(q).ratio, q.id).toBeLessThanOrEqual(1.3);
    });
  }

  it("methods fast facts (f:520 to f:564)", () => {
    const picks = BLITZ_FACTS.filter((q) => q.kind === "pick" && /^f:5([2-5]\d|6[0-4])$/.test(q.id));
    expect(picks.length).toBeGreaterThan(20);
    const longest = picks.filter((q) => keyed(q).longest).map((q) => q.id);
    expect(longest.length / picks.length, longest.join(", ")).toBeLessThanOrEqual(1 / 3);
  });
});
