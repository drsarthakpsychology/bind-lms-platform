import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MODULES } from "@/lib/study";
import { splitSection } from "./chunk";
import { optionOrder, testSitting } from "./option-order";
import { gradeTest, mcqKey } from "./test-grade";

const all = MODULES.flatMap((m) => m.sections.flatMap((s) => splitSection(s).mcq));

const seeds = Array.from({ length: 40 }, (_, i) => `s${i}`);
/** Shown as written whatever the attempt. */
const held = (o: readonly string[]) => seeds.slice(0, 12).every((z) => optionOrder(o, z, o.join()).every((x, i) => x === i));

describe("option order", () => {
  it("always holds every original place once, the same for one sitting", () => {
    for (const m of all) {
      const o = optionOrder(m.options, "s1", m.q);
      expect([...o].sort((a, b) => a - b)).toEqual(m.options.map((_, i) => i));
      expect(optionOrder(m.options, "s1", m.q)).toEqual(o);
    }
  });

  it("over every question the right answer is equally likely in each place, for any student and attempt", () => {
    const four = all.filter((m) => m.options.length === 4 && !held(m.options));
    expect(four.length).toBeGreaterThan(3000);
    for (const sitting of [testSitting("student-a", 0), testSitting("student-a", 1), testSitting("student-b", undefined)]) {
      const at = [0, 0, 0, 0];
      for (const m of four) at[optionOrder(m.options, sitting, m.q).indexOf(m.answer)]++;
      for (const n of at) expect(Math.abs(n / four.length - 0.25)).toBeLessThan(0.03);
    }
  });

  it("few questions are held as written", () => {
    expect(all.filter((m) => held(m.options)).length / all.length).toBeLessThan(0.05);
  });

  it("another attempt gives another order, for most questions", () => {
    const same = all.filter((m) => optionOrder(m.options, testSitting("a", 0), m.q).join() === optionOrder(m.options, testSitting("a", 1), m.q).join()).length;
    expect(same / all.length).toBeLessThan(0.15);
  });

  it("questions that name statements or run up a scale stay as written", () => {
    for (const o of [
      ["Both A and R are true, and R explains A", "Both true, but R does not explain A", "A is true, R is false", "A is false, R is true"],
      ["1, 2 and 3 only", "1 and 2 only", "2 and 3 only", "1, 2, 3 and 4"],
      ["5%", "10%", "20%", "40%"],
      ["2 g", "20 g", "200 g", "2,000 g"],
      ["a", "b", "c", "Options 1 and 2"],
    ]) expect(held(o), o.join(" / ")).toBe(true);
  });

  it("'None of these' keeps its own place while the others mix", () => {
    for (const last of ["None of the above", "Both of these", "All of these", "None", "Neither"]) {
      const orders = seeds.map((z) => optionOrder(["w", "x", "y", last], z, "k"));
      expect(orders.every((o) => o[3] === 3), last).toBe(true);
      expect(new Set(orders.map(String)).size, last).toBeGreaterThan(3);
    }
    // An ordinary option that only starts with the word is mixed like any other.
    expect(new Set(seeds.map((z) => optionOrder(["w", "x", "y", "Both drugs raise lithium"], z, "k").indexOf(3))).size).toBe(4);
  });

  it("marking goes by the original option, so an old app that shows the written order is marked the same", () => {
    const some = all.slice(0, 40);
    const picks = Object.fromEntries(
      some.map((m) => {
        const order = optionOrder(m.options, testSitting("a", 2), mcqKey("mod", m));
        // Tapped by its words on the mixed screen; what is sent is order[place].
        const place = order.map((j) => m.options[j]).indexOf(m.options[m.answer]);
        return [mcqKey("mod", m), order[place]];
      }),
    );
    const old = Object.fromEntries(some.map((m) => [mcqKey("mod", m), m.options.indexOf(m.options[m.answer])]));
    expect(gradeTest(some, "mod", picks)).toEqual({ right: some.length, total: some.length });
    expect(gradeTest(some, "mod", picks)).toEqual(gradeTest(some, "mod", old));
  });

  it("the app's copy is the same code", () => {
    const body = (p: string) => readFileSync(p, "utf8").replace(/^\/\*\*[\s\S]*?\*\//, "").replace(/([\])])!/g, "$1");
    expect(body("apps/mobile/src/study/option-order.ts")).toBe(body("src/lib/study/option-order.ts"));
  });
});
