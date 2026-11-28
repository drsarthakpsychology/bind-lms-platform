import { describe, expect, it } from "vitest";
import { ALL_QUESTIONS } from "./index";

/** Case-vignette parts (ids psyp-v1, ther-v1, eth-v1, pma-v1): real clinical detail in the stem, and a reason for every choice. */
const VIGNETTE = /^(psyp|ther|eth|pma)-v1-/;

describe("case-vignette questions", () => {
  const items = ALL_QUESTIONS.filter((q) => VIGNETTE.test(q.id));
  it("are present across psychopathology, therapies and law", () => {
    expect(items.length).toBeGreaterThanOrEqual(40);
    expect(new Set(items.map((q) => q.subject))).toEqual(new Set(["psychopathology", "clinical-therapies", "ethics-law", "psychometrics-assessment"]));
  });
  it("carry the case detail and explain every choice", () => {
    for (const q of items) {
      const caseText = q.type === "passage" ? (q.passage ?? "") : q.stem;
      expect(caseText.length, q.id).toBeGreaterThan(110);
      expect(q.explanation.split(/(?<=\.)\s+/).length, q.id).toBeGreaterThanOrEqual(3);
      expect(/[–—]/.test(JSON.stringify(q)), `${q.id} dash`).toBe(false);
    }
  });
});
