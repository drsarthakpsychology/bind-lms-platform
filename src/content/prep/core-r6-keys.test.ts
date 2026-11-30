import { describe, expect, it } from "vitest";
import { FACTS_CORE } from "@/lib/games/blitz/facts-core";
import { ALL_QUESTIONS } from "./index";

/**
 * Strict key-length rule for the core-field round 6 sets (prep ids
 * "<field>-r6-", blitz f:760 to f:837): the keyed option is never the single
 * longest, and no distractor is shorter than 0.6 of the key.
 */
const PREP = /^(bio|cog|pa|dev|soc|pers|lme|hs|ip)-r6-\d+$/;

function problems(id: string, options: readonly string[], answer: number): string[] {
  const key = options[answer].length;
  const others = options.filter((_, i) => i !== answer).map((o) => o.length);
  const out: string[] = [];
  if (key > Math.max(...others)) out.push(`${id}: key ${key} longer than every distractor (${Math.max(...others)})`);
  for (const o of others) if (o < 0.6 * key) out.push(`${id}: distractor ${o} under 0.6 of key ${key}`);
  return out;
}

describe("core r6 sets: strict key length", () => {
  it("prep single-best-answer items", () => {
    const items = ALL_QUESTIONS.filter((q) => PREP.test(q.id) && q.type === "mcq");
    expect(items.length).toBeGreaterThan(40);
    expect(items.flatMap((q) => problems(q.id, q.options, q.answer))).toEqual([]);
  });

  it("blitz picks f:760 to f:837", () => {
    const items = FACTS_CORE.filter((q) => {
      const n = Number(q.id.slice(2));
      return q.kind === "pick" && n >= 760 && n <= 837;
    });
    expect(items.length).toBeGreaterThan(30);
    expect(items.flatMap((q) => problems(q.id, q.options, q.answer))).toEqual([]);
  });
});
