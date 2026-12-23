import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { LONG_QA } from "@/content/prep-long/index";
import { checkPoints, stemOf } from "./key-words";

vi.mock("server-only", () => ({}));
const one = (point: string, answer: string) => checkPoints([point], answer)[0].state;

describe("key words", () => {
  it.each([
    ["Selective serotonin reuptake inhibitors", "Start an SSRI and review."],
    ["SSRI", "She takes a selective serotonin reuptake inhibitor."],
    ["Low mood", "The patient reports depressed mood most of the day."],
    ["Anhedonia", "There is loss of interest in cricket."],
    ["Noradrenaline and serotonin", "Norepinephrine and 5-HT are both affected."],
    ["Behavioural activation", "behavior activation helps"],
    ["Generalised learning", "This generalizes: we learned it."],
    ["Two weeks", "It lasts for at least 2 weeks."],
    ["Depressive cognition", "Depressed people show negative cognitions."],
    ["Side effects", "Common adverse effects are nausea."],
    ["Electroconvulsive therapy", "ECT is fast."],
    ["Unconditioned stimulus", "Food is the US."],
    ["Defines reliability", "Reliability is consistency."],
    ["Beck's cognitive triad", "Beck described the cognitive triad"],
    ["Schizophrenia", "In schizophernia the person hears voices."],
  ])("sees %s in: %s", (p, a) => expect(one(p, a)).toBe("seen"));

  it.each([
    ["Hypertension", "There was hypotension."],
    ["Hyperthyroidism", "Rule out hypothyroidism."],
    ["Interpersonal", "An intrapersonal matter."],
    ["Prednisone", "Give prednisolone."],
    ["Agonist", "It is an antagonist."],
    ["Unconditioned stimulus", "It helps us think."],
    ["Appraisal", ""],
  ])("does not see %s in: %s", (p, a) => expect(one(p, a)).toBe("not-seen"));

  it("says what was found and what we did not see, in the point's own words", () => {
    expect(checkPoints(["Amygdala overactivity"], "The amygdala reacts to threat.")).toEqual([{ state: "partly", found: ["amygdala"], missing: ["overactivity"] }]);
  });

  it("does not read a word from the question itself as a slip of another", () => {
    expect(checkPoints(["Afferent", "Efferent"], "afferent nerves").map((x) => x.state)).toEqual(["seen", "not-seen"]);
  });

  it("copes with no points, empty points and other scripts", () => {
    expect(checkPoints([], "x")).toEqual([]);
    expect(one("...", "x")).toBe("not-seen");
    expect(one("मन", "मन शांत है")).toBe("seen");
    expect(stemOf("depression")).toBe(stemOf("depressed"));
  });

  it("is fair on the real bank: a model answer shows nearly all of its own key points", () => {
    let points = 0;
    let missed = 0;
    for (const q of LONG_QA)
      for (const r of checkPoints(q.keyPoints, q.answer)) {
        points++;
        if (r.state === "not-seen") missed++;
      }
    expect(points).toBeGreaterThan(4000);
    expect(missed / points).toBeLessThan(0.03);
  });

  it("another question's answer does not show most key points", () => {
    let points = 0;
    let seen = 0;
    LONG_QA.forEach((q, i) => {
      const other = LONG_QA[(i + 400) % LONG_QA.length];
      for (const r of checkPoints(q.keyPoints, other.answer)) {
        points++;
        if (r.state === "seen") seen++;
      }
    });
    expect(seen / points).toBeLessThan(0.1);
  });

  it("the app's copies match", () => {
    for (const f of ["key-words.ts", "written.ts"]) expect(readFileSync(join(process.cwd(), "apps/mobile/src/practise/prep", f), "utf8")).toBe(readFileSync(join(process.cwd(), "src/lib/prep", f), "utf8"));
  });
});
