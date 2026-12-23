import { describe, expect, it } from "vitest";
import { CLINICS } from "@/lib/practice/clinic";
import { CLINIC_CASES, plainName } from "./detective-clinic";
import { CASES } from "./detective";
import { caseAt, clinicOf, deal, hintOf, itemOf, judge, poolFor } from "./detective-deal";

const mask = (run: string, round: number) => (run.length * 7919 + round * 104729) >>> 0;

describe("clinic patients in Guess from clues", () => {
  it("brings in nearly every patient of the two-minute clinic", () => {
    expect(CLINIC_CASES.length).toBeGreaterThanOrEqual(Math.floor(CLINICS.length * 0.98));
    expect(new Set(CLINIC_CASES.map((c) => c.item)).size).toBe(CLINIC_CASES.length);
    for (const c of CLINIC_CASES) expect(c.item.length).toBeLessThanOrEqual(200);
  });

  it("four clues, fair options with the answer among them, and no option repeated", () => {
    for (const c of CLINIC_CASES) {
      expect(c.clues.every((x) => typeof x === "string" && x.trim().length > 3), c.item).toBe(true);
      expect(c.options, c.item).toContain(c.answer);
      expect(new Set(c.options.map((o) => o.toLowerCase())).size, c.item).toBe(c.options.length);
    }
  });

  it("an expert's bracket note does not show in an option", () => {
    expect(plainName("Alcohol dependence (morning shakes)")).toBe("Alcohol dependence");
    for (const c of CLINIC_CASES) for (const o of c.options) expect(o, c.item).not.toMatch(/\)\s*$/);
  });

  it("deals them with names, no hints, and keeps the expert's list for the end", () => {
    const d = deal("u1", "run", poolFor("patient").map(itemOf), mask, () => 0.4);
    const c = caseAt(d.payload, "u1", 0, mask)!;
    expect(d.rounds[0]!.names).toEqual(d.rounds[0]!.options);
    expect(d.rounds[0]!.noHints).toBe(true);
    expect(hintOf(c, 1)).toBeNull();
    expect(JSON.stringify(d.rounds)).not.toContain(clinicOf(c)!.lesson);
    expect(judge(c, c.answer, false)).toEqual({ right: true, answer: c.answer });
  });

  it("a run saved before they joined still opens the same case", () => {
    const old = { u: "u1", run: "run", k: [(5 + mask("run", 0)) % CASES.length] };
    expect(caseAt(old, "u1", 0, mask)?.answer).toBe(CASES[5]!.answer);
  });
});
