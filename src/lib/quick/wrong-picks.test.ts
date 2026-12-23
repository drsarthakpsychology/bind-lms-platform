import { describe, expect, it } from "vitest";
import { CHAIN_DRUGS, DRUGS } from "@/lib/games-sims/rx/drugs";
import { STEPS } from "@/lib/games-sims/rx/game";
import { checkPick } from "@/lib/learn/terms-round";
import { allCards, cardByKey, cardKey, shownOptions, whyNotOf, type Card } from "./cards";
import { WRONG_LINES } from "./wrong-picks";

const cards = allCards();
const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}.%]+/gu, " ").trim();
const wrongOf = (c: Card, seed: number) => {
  const { options, answer } = shownOptions(c, seed);
  return options.filter((_, i) => i !== answer);
};
/** Fast facts on these topics have a line for every wrong option. */
const FACTS_DONE = new Set(["medicines", "disorders", "clinic", "law", "mind", "applied", "research", "therapy"]);
const done = (c: Card) => ["say-it", "rx", "learn", "mse-trainer"].includes(c.tool) || (c.tool === "blitz" && FACTS_DONE.has(c.topic));

describe("wrong picks", () => {
  it("every question has exactly one right option: no wrong one reads the same", () => {
    for (const c of cards) {
      if (c.tf !== undefined) continue;
      for (const seed of [3, 41]) {
        const { options, answer } = shownOptions(c, seed);
        const right = plain(options[answer]!);
        expect(options.filter((o) => plain(o) === right).length, cardKey(c)).toBe(1);
        expect(new Set(options.map(plain)).size, cardKey(c)).toBe(options.length);
      }
    }
  });

  it("the clinical words check agrees: one option is right and the rest are not", () => {
    for (const c of cards.filter((x) => x.tool === "say-it")) {
      const { options } = shownOptions(c, 9);
      expect(options.filter((o) => checkPick({ id: c.item, options }, o)?.correct).length, c.item).toBe(1);
    }
  });

  it("every medicine in the library has its four step questions", () => {
    expect(CHAIN_DRUGS.length).toBe(DRUGS.length);
    for (const d of DRUGS) for (const s of STEPS) expect(cardByKey(`rx|chain:${d.id}:${s.key}`), `${d.id} ${s.key}`).toBeTruthy();
  });

  it("every wrong option has a line of its own where the lines are written", () => {
    const missing = cards.filter((c) => c.tf === undefined && done(c)).flatMap((c) => [5, 6, 7, 8].flatMap((s) => wrongOf(c, s).filter((o) => !whyNotOf(c, o)).map((o) => `${cardKey(c)}: ${o}`)));
    expect(missing).toEqual([]);
  });

  it("every famous case has a written line for every wrong option", () => {
    const famous = cards.filter((c) => c.tool === "landmark");
    expect(famous.length).toBeGreaterThan(0);
    const missing = famous.flatMap((c) => wrongOf(c, 5).filter((o) => !WRONG_LINES[cardKey(c)]?.[o]).map((o) => `${cardKey(c)}: ${o}`));
    expect(missing).toEqual([]);
  });

  it("each written line belongs to a wrong option that is really shown, and is short and plain", () => {
    for (const [key, lines] of Object.entries(WRONG_LINES)) {
      const c = cardByKey(key);
      expect(c, key).toBeTruthy();
      const wrong = wrongOf(c!, 5);
      for (const [option, line] of Object.entries(lines)) {
        expect(wrong, key).toContain(option);
        expect(whyNotOf(c!, option), key).toBe(line);
        expect(line.length, `${key}: ${line}`).toBeLessThanOrEqual(150);
        expect(line, key).not.toMatch(/[\u2013\u2014]|undefined|https?:/);
      }
    }
  });
});
