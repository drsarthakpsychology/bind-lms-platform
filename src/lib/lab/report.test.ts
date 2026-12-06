import { describe, expect, it } from "vitest";
import { classView, CLASS_MIN, parseClassTotals, placeInClass, totalsOf } from "./class";
import { STROOP } from "./practicals/stroop";
import { gradeReport, mentions, numbersIn, reportAsText, reports, RUBRIC, stance, wordCount } from "./report";
import type { TrialRow } from "./practical";
import { checkStep, parseNumber, walkScore } from "./walk";

const rows: TrialRow[] = [
  ...Array.from({ length: 20 }, (_, i) => ({ c: "match", b: 0, rt: 600 + i * 2, ok: true })),
  ...Array.from({ length: 20 }, (_, i) => ({ c: "clash", b: 0, rt: 700 + i * 2, ok: true })),
];
const run = STROOP.summarise(rows, "timed", "colour");
const need = STROOP.report.numbers(run);
const value = (label: string) => need.find((n) => n.label === label)!.value;

const good = {
  aim: "To test whether reaction time is longer when the word and the ink colour clash than when they match.",
  method:
    "One participant took part in a repeated measures design with two conditions, match and clash. There were 6 practice trials and 40 scored trials, 20 of each kind, mixed in a random order on a phone.",
  results: `Mean reaction time was ${value("Mean for match")} ms on match trials and ${value("Mean for clash")} ms on clash trials. In the lab group a paired t test gave t(${value("df")}) = ${value("t")}.`,
  discussion:
    "The hypothesis was supported: I was slower on clash trials, which fits the idea that reading is automatic and has to be held back. One limitation is that this was a single run on a phone with only 40 trials, so the means are rough.",
};

describe("lab report: reading text", () => {
  it("counts words and finds numbers", () => {
    expect(wordCount("  Two words ")).toBe(2);
    expect(wordCount("")).toBe(0);
    expect(numbersIn("t(7) = 3.21, mean 1,250 ms, change −0.4")).toEqual([7, 3.21, 1250, -0.4]);
  });

  it("matches whole words, plurals and word starts", () => {
    expect(mentions("The trials were mixed.", ["trial"])).toBe(true);
    expect(mentions("We randomised the order.", ["random*"])).toBe(true);
    expect(mentions("A retrial happened.", ["trial"])).toBe(false);
    expect(mentions("Reaction Time was measured", ["reaction time"])).toBe(true);
    expect(mentions("My d′ was 1.6", ["d'"])).toBe(true);
  });

  it("a reported number may be rounded, and the sign is not checked", () => {
    expect(reports([712], 712.4, 0)).toBe(true);
    expect(reports([33], -33, 0)).toBe(true);
    expect(reports([3.2], 3.21, 2)).toBe(true);
    expect(reports([3], 3.21, 2)).toBe(false);
    expect(reports([3.21], 3.21, 2)).toBe(true);
    expect(reports([], 5, 0)).toBe(false);
  });

  it("reads which way a conclusion goes", () => {
    expect(stance("The hypothesis was supported.")).toBe("for");
    expect(stance("The results did not support the hypothesis.")).toBe("against");
    expect(stance("The hypothesis was not clearly supported.")).toBe("against");
    expect(stance("We reject the null hypothesis.")).toBe("for");
    expect(stance("We failed to reject the null hypothesis.")).toBe("against");
    expect(stance("There was no reliable difference.")).toBe("against");
    expect(stance("It was a nice experiment.")).toBe("none");
  });
});

describe("lab report: the rubric", () => {
  it("a complete, accurate report meets every point", () => {
    const g = gradeReport(good, STROOP.report, run);
    expect(g.items.filter((i) => !i.met).map((i) => i.id)).toEqual([]);
    expect(g.total).toBe(RUBRIC.length);
    expect(g.met).toBe(g.total);
  });

  it("an empty report meets nothing and says what is missing", () => {
    const g = gradeReport({ aim: "", method: "", results: "", discussion: "" }, STROOP.report, run);
    expect(g.met).toBe(0);
    expect(g.items.find((i) => i.id === "sections")?.feedback).toContain("Aim");
  });

  it("wrong numbers are caught and the student's own value is shown", () => {
    const g = gradeReport({ ...good, results: "Mean reaction time was 100 ms on match trials and 200 ms on clash trials, t(3) = 9.99." }, STROOP.report, run);
    const v = g.items.find((i) => i.id === "values")!;
    expect(v.met).toBe(false);
    expect(v.feedback).toContain(`yours is ${value("Mean for match").toFixed(0)}`);
  });

  it("a conclusion that goes against the student's own data is not accepted", () => {
    expect(STROOP.report.supported(run)).toBe(true);
    const g = gradeReport({ ...good, discussion: good.discussion.replace("was supported", "was not supported") }, STROOP.report, run);
    const c = g.items.find((i) => i.id === "conclusion")!;
    expect(c.met).toBe(false);
    expect(c.feedback).toContain(STROOP.report.basis);
  });

  it("a missing limitation, statistic or control is flagged on its own line", () => {
    const g = gradeReport({ ...good, discussion: "The hypothesis was supported because I was slower on clash trials, which fits the idea that reading is automatic and must be held back each time.", results: `Means were ${value("Mean for match")} and ${value("Mean for clash")} ms for the two conditions in my own run, and the lab group values ${value("t")} and ${value("df")} came out of the working.`, method: "One participant did both conditions in a repeated measures design with forty trials in total on a mobile phone at home in the evening, sitting at a desk." }, STROOP.report, run);
    const by = Object.fromEntries(g.items.map((i) => [i.id, i.met]));
    expect(by).toMatchObject({ sections: true, values: true, stat: false, limit: false, method: false, conclusion: true });
  });

  it("copies out as plain text with the four headings", () => {
    const t = reportAsText("Stroop", good);
    expect(t).toContain("Lab report: Stroop");
    for (const h of ["Aim", "Method", "Results", "Discussion"]) expect(t).toContain(`\n\n${h}\n`);
  });
});

describe("statistics walk-through: checking a typed answer", () => {
  const step = { id: "x", kind: "number" as const, prompt: "", answer: 3.21, dp: 2, hints: [], working: "" };

  it("reads numbers the way students type them", () => {
    expect(parseNumber(" 1,234.5 ")).toBe(1234.5);
    expect(parseNumber("12,5")).toBe(12.5);
    expect(parseNumber("−3")).toBe(-3);
    expect(parseNumber(".5")).toBe(0.5);
    expect(parseNumber("about 3")).toBeNull();
    expect(parseNumber("")).toBeNull();
  });

  it("accepts rounding, spots a flipped sign, rejects the rest", () => {
    expect(checkStep(step, "3.21")).toBe("right");
    expect(checkStep(step, "3.2")).toBe("right");
    expect(checkStep(step, "3.5")).toBe("wrong");
    expect(checkStep(step, "-3.21")).toBe("sign");
    expect(checkStep(step, "three")).toBe("unreadable");
    expect(checkStep({ ...step, answer: 7, dp: 0 }, "8")).toBe("wrong");
    // Up to 100 the margin is 2%; above 100 it is 0.5%, so a big number cannot be far out.
    expect(checkStep({ ...step, answer: 90, dp: 0 }, "91.7")).toBe("right");
    expect(checkStep({ ...step, answer: 2000, dp: 2 }, "2009")).toBe("right");
    expect(checkStep({ ...step, answer: 2000, dp: 2 }, "2030")).toBe("wrong");
    expect(checkStep({ ...step, answer: 712, dp: 0 }, "720")).toBe("wrong");
    expect(checkStep({ id: "c", kind: "choice", prompt: "", options: ["a", "b"], answer: 1, hints: [], working: "" }, 1)).toBe("right");
  });

  it("a step whose answer was shown does not count as right", () => {
    const steps = [step, { ...step, id: "y" }, { ...step, id: "z" }];
    expect(walkScore(steps, { x: { done: true, shown: false, hints: 1 }, y: { done: true, shown: true, hints: 2 } })).toEqual({ right: 1, total: 3, hints: 3 });
  });

  it("a choice step counts only when the first pick was right; a number step may be retried", () => {
    const choice = { id: "c", kind: "choice" as const, prompt: "", options: ["a", "b"], answer: 1, hints: [], working: "" };
    expect(walkScore([choice, step], { c: { done: true, shown: false, hints: 0, missed: true }, x: { done: true, shown: false, hints: 0, missed: true } })).toEqual({ right: 1, total: 2, hints: 0 });
    expect(walkScore([choice], { c: { done: true, shown: false, hints: 0 } }).right).toBe(1);
  });
});

describe("class data", () => {
  it("totals come only with at least ten students", () => {
    expect(CLASS_MIN).toBe(10);
    expect(parseClassTotals({ n: 9, mean: 1, sd: 1, p25: 1, median: 1, p75: 1, share_above: 50 })).toBeNull();
    expect(parseClassTotals([{ n: 10, mean: "80.5", sd: 20, p25: 60, median: 82, p75: 95, share_above: 80 }])).toEqual({ n: 10, mean: 80.5, sd: 20, p25: 60, median: 82, p75: 95, shareAbove: 80 });
    expect(parseClassTotals(null)).toBeNull();
    expect(parseClassTotals({ n: 12 })).toBeNull();
    expect(parseClassTotals([])).toBeNull();
  });

  it("falls back to the labelled sample class", () => {
    const v = classView(STROOP.classSpec, null);
    expect(v.source).toBe("sample");
    expect(v.totals.n).toBe(STROOP.classSpec.sample.length);
    expect(classView(STROOP.classSpec, { n: 12, mean: 70, sd: 30, p25: 50, median: 72, p75: 90, shareAbove: 92 }).source).toBe("class");
  });

  it("places a student and says if the run counts", () => {
    const view = classView(STROOP.classSpec, null);
    const p = placeInClass(run, view, STROOP.classSpec)!;
    expect(p.band).toBe(run.diff! > view.totals.p75 ? "above" : run.diff! < view.totals.p25 ? "below" : "middle");
    expect(p.text).toContain("sample class");
    expect(p.counted).toBe(true);
    expect(placeInClass({ ...run, mode: "untimed" }, view, STROOP.classSpec)!.counted).toBe(false);
    expect(placeInClass({ ...run, diff: null }, view, STROOP.classSpec)).toBeNull();
    expect(totalsOf([1, -1, 2, 3], 0).shareAbove).toBe(75);
  });
});
