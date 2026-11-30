import { describe, expect, it } from "vitest";
import { BLITZ_FACTS } from "@/lib/games/blitz/questions";
import { ALL_QUESTIONS } from "./index";

/**
 * Strict key-length rule for the applied-field sets (prep ids "<field>-r6-",
 * blitz f:901 to f:999): the keyed option is never the single longest, and no
 * distractor is shorter than 0.6 of the key.
 */
const PREP = /^(coun|hlth|comm|neuro|edu|geri|foren|career|org|pos|sport)-r6-/;

function problems(id: string, options: string[], answer: number): string[] {
  const key = options[answer].length;
  const others = options.filter((_, i) => i !== answer).map((o) => o.length);
  const out: string[] = [];
  if (key > Math.max(...others)) out.push(`${id}: key ${key} longer than every distractor (${Math.max(...others)})`);
  for (const o of others) if (o < 0.6 * key) out.push(`${id}: distractor ${o} under 0.6 of key ${key}`);
  return out;
}

describe("applied r6 sets: strict key length", () => {
  it("prep single-best-answer items", () => {
    const items = ALL_QUESTIONS.filter((q) => PREP.test(q.id) && q.type === "mcq");
    expect(items.length).toBeGreaterThan(80);
    expect(items.flatMap((q) => problems(q.id, q.options, q.answer))).toEqual([]);
  });

  it("blitz picks", () => {
    const items = BLITZ_FACTS.filter((q) => q.kind === "pick" && Number(q.id.slice(2)) >= 901);
    expect(items.length).toBeGreaterThan(30);
    expect(items.flatMap((q) => problems(q.id, q.options, q.answer))).toEqual([]);
  });
});
