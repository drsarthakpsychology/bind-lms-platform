import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MODULES } from "@/lib/study";
import { splitSection } from "./chunk";
import { optionOrder } from "./option-order";

const all = MODULES.flatMap((m) => m.sections.flatMap((s) => splitSection(s).mcq));

describe("option order", () => {
  it("always holds every original place once, the same for one sitting", () => {
    for (const m of all) {
      const o = optionOrder(m.options, "s1", m.q);
      expect([...o].sort((a, b) => a - b)).toEqual(m.options.map((_, i) => i));
      expect(optionOrder(m.options, "s1", m.q)).toEqual(o);
    }
  });

  it("the right answer no longer sits mostly in one place", () => {
    const four = all.filter((m) => m.options.length === 4);
    const at = [0, 0, 0, 0];
    for (const m of four) at[optionOrder(m.options, "s2", m.q).indexOf(m.answer)]++;
    for (const n of at) expect(n / four.length).toBeLessThan(0.33);
  });

  it("options that talk about each other keep their order", () => {
    for (const o of ["None of the above", "Both A and R are true", "All of these", "Options 1 and 2"]) expect(optionOrder(["a", "b", "c", o], "s", "k")).toEqual([0, 1, 2, 3]);
  });

  it("the app's copy is the same code", () => {
    const body = (p: string) => readFileSync(p, "utf8").replace(/^\/\*\*[\s\S]*?\*\//, "").replace(/\]!/g, "]");
    expect(body("apps/mobile/src/study/option-order.ts")).toBe(body("src/lib/study/option-order.ts"));
  });
});
