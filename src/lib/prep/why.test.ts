import { describe, expect, it } from "vitest";
import { sentences, splitWhy } from "./why";

const SURVEY = ["Naturalistic observation", "A structured interview", "A laboratory experiment", "A postal survey"];
const TEXT = "Naturalistic observation records behaviour in its usual setting without manipulation. Structured interviews and surveys ask questions rather than observe. A laboratory experiment manipulates variables under controlled conditions.";

describe("the why, starting with what the student picked", () => {
  it("finds the sentence about the picked option", () => {
    expect(splitWhy(TEXT, SURVEY, 0, 1)).toEqual({ right: "Naturalistic observation records behaviour in its usual setting without manipulation.", picked: "Structured interviews and surveys ask questions rather than observe.", rest: "A laboratory experiment manipulates variables under controlled conditions." });
    expect(splitWhy(TEXT, SURVEY, 0, 2).picked).toBe("A laboratory experiment manipulates variables under controlled conditions.");
  });

  it("matches a number to the line that explains it", () => {
    const w = splitWhy("The answer is (10/9) times .75 = .83. The value .75 forgets the correction. The value .68 subtracts it.", [".75", ".83", ".68", ".90"], 1, 2);
    expect(w.picked).toBe("The value .68 subtracts it.");
  });

  it("says nothing about the pick when the text does not", () => {
    expect(splitWhy(TEXT, ["Naturalistic observation", "Archival research", "B", "C"], 0, 1).picked).toBeUndefined();
    expect(splitWhy(TEXT, SURVEY, 0, null).picked).toBeUndefined();
    expect(splitWhy(TEXT, SURVEY, 0, 0).picked).toBeUndefined();
    expect(splitWhy("Both are true, and R explains A. R is true by itself.", ["Both A and R are true", "A is true, but R is false", "x", "y"], 0, 1).picked).toBeUndefined();
  });

  it("loses no words, and does not cut after a title or a decimal", () => {
    for (const p of [1, 2, 3, null]) {
      const w = splitWhy(TEXT, SURVEY, 0, p);
      expect([w.right, w.picked, w.rest].filter(Boolean).join(" ").split(" ").sort()).toEqual(TEXT.split(" ").sort());
    }
    expect(sentences("Dr. Beck found r = .30. S. Freud did not.")).toEqual(["Dr. Beck found r = .30.", "S. Freud did not."]);
  });
});
