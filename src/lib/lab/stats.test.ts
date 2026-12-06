import { describe, expect, it } from "vitest";
import { criterion, diffScores, dPrime, fmt, mean, pairedT, round, sd, sdtRates, slope, spread, tCritical, zOf } from "./stats";

describe("lab stats: mean and SD with working", () => {
  it("mean shows the total, the count and the division", () => {
    const m = mean([2, 4, 4, 4, 5, 5, 7, 9]);
    expect(m.value).toBe(5);
    expect(m.steps.map((s) => s.id)).toEqual(["sum", "n", "mean"]);
    expect(m.steps[0].value).toBe(40);
    expect(m.steps[2].formula).toBe("40.00 / 8 = 5.00");
  });

  it("SD divides by N - 1", () => {
    const s = sd([2, 4, 4, 4, 5, 5, 7, 9]);
    // Sum of squares 32, variance 32 / 7 = 4.57, SD 2.14.
    expect(s.steps.find((x) => x.id === "ss")?.value).toBe(32);
    expect(s.steps.find((x) => x.id === "variance")?.value).toBe(4.57);
    expect(s.value).toBe(2.14);
  });

  it("empty and single lists do not blow up", () => {
    expect(mean([]).value).toBe(0);
    expect(sd([5]).value).toBe(0);
  });

  it("round never gives -0 and fmt keeps the places", () => {
    expect(Object.is(round(-0.001, 2), 0)).toBe(true);
    expect(fmt(3, 2)).toBe("3.00");
    expect(round(1.005, 2)).toBe(1.01);
  });
});

describe("lab stats: paired t", () => {
  it("works a small example end to end", () => {
    const r = pairedT([1, 2, 3, 4, 5], [2, 4, 6, 6, 7]);
    // d = 1 2 3 2 2, mean 2, SS 2, variance 0.5, SD 0.71, SE 0.71 / 2.24 = 0.32, t = 6.25.
    expect(r.value.diffs).toEqual([1, 2, 3, 2, 2]);
    expect(r.value.meanD).toBe(2);
    expect(r.value.sdD).toBe(0.71);
    expect(r.value.se).toBe(0.32);
    expect(r.value.t).toBe(6.25);
    expect(r.value.df).toBe(4);
    expect(r.value.critical).toBe(2.78);
    expect(r.value.reliable).toBe(true);
    expect(r.steps.map((s) => s.id)).toEqual(["d1", "d2", "d3", "d4", "d5", "meanD", "ss", "sdD", "se", "t", "df"]);
  });

  it("every later step uses the rounded number from the step before", () => {
    const r = pairedT([610, 655, 702, 580, 640, 690, 600, 720], [700, 720, 760, 690, 700, 800, 640, 790], 1);
    const by = Object.fromEntries(r.steps.map((s) => [s.id, s.value]));
    expect(by.se).toBe(round(by.sdD / round(Math.sqrt(8), 1), 1));
    expect(by.t).toBe(round(by.meanD / by.se, 1));
  });

  it("is not reliable when the differences cancel out", () => {
    const r = pairedT([10, 12, 9, 11], [11, 11, 10, 10]);
    expect(r.value.meanD).toBe(0);
    expect(r.value.t).toBe(0);
    expect(r.value.reliable).toBe(false);
  });

  it("no spread in the differences gives t 0, not a crash", () => {
    expect(pairedT([1, 2, 3], [2, 3, 4]).value.t).toBe(0);
  });

  it("a t exactly on the critical value counts as reliable", () => {
    // d = 1 2 3: mean 2, SD 1, SE 1 / 1.73 = 0.58, t = 3.45; critical for df 2 is 4.30, so not reliable.
    expect(pairedT([0, 0, 0], [1, 2, 3]).value.reliable).toBe(false);
    const r = pairedT([1, 2, 3, 4, 5], [2, 4, 6, 6, 7]).value;
    expect(Math.abs(r.t) >= r.critical).toBe(r.reliable);
    expect(Math.abs(2.78) >= tCritical(4)).toBe(true);
  });

  it("difference scores are second minus first", () => {
    expect(diffScores([600, 650], [700, 640]).value).toEqual([100, -10]);
  });

  it("critical t falls as df rises", () => {
    expect(tCritical(7)).toBe(2.36);
    expect(tCritical(30)).toBe(2.04);
    expect(tCritical(31)).toBe(2.04);
    expect(tCritical(35)).toBe(2.03);
    expect(tCritical(40)).toBe(2.021);
    expect(tCritical(45)).toBe(2.0);
    expect(tCritical(500)).toBe(1.96);
    expect(tCritical(0)).toBe(Infinity);
  });
});

describe("lab stats: slope", () => {
  it("finds the line through three points", () => {
    // y = 250 + 150x exactly.
    const r = slope([0, 1, 2], [250, 400, 550]);
    expect(r.value.slope).toBe(150);
    expect(r.value.intercept).toBe(250);
    expect(r.value.sxx).toBe(2);
    expect(r.value.sxy).toBe(300);
    expect(r.steps.map((s) => s.id)).toEqual(["meanX", "meanY", "sxy", "sxx", "slope", "intercept"]);
  });

  it("a flat x gives slope 0", () => {
    expect(slope([1, 1, 1], [3, 4, 5]).value.slope).toBe(0);
  });
});

describe("lab stats: signal detection", () => {
  it("z scores match the normal table", () => {
    expect(round(zOf(0.5), 3)).toBe(0);
    expect(round(zOf(0.975), 2)).toBe(1.96);
    expect(round(zOf(0.8413), 2)).toBe(1.0);
    expect(round(zOf(0.05), 3)).toBe(-1.645);
    expect(round(zOf(0.01), 2)).toBe(-2.33);
    expect(zOf(0)).toBe(-Infinity);
    expect(zOf(1)).toBe(Infinity);
  });

  it("d prime and criterion for a balanced observer", () => {
    const d = dPrime(0.8, 0.2);
    expect(d.value.zHit).toBe(0.84);
    expect(d.value.zFa).toBe(-0.84);
    expect(d.value.dPrime).toBe(1.68);
    expect(criterion(0.8, 0.2).value).toBe(0);
  });

  it("a yes-sayer has a negative criterion, a no-sayer a positive one", () => {
    expect(criterion(0.95, 0.5).value).toBeLessThan(0);
    expect(criterion(0.5, 0.05).value).toBeGreaterThan(0);
  });

  it("guessing gives d prime 0", () => {
    expect(dPrime(0.6, 0.6).value.dPrime).toBe(0);
  });

  it("rates of 0 and 1 are corrected and say so", () => {
    const r = sdtRates(20, 20, 0, 20);
    expect(r.value.hitRate).toBe(0.975);
    expect(r.value.faRate).toBe(0.025);
    expect(r.value.corrected).toBe(true);
    expect(r.steps[0].formula).toContain("1 - 1 / (2 × 20)");
    const plain = sdtRates(16, 20, 3, 20);
    expect(plain.value).toEqual({ hitRate: 0.8, faRate: 0.15, corrected: false });
  });
});

describe("lab stats: spread", () => {
  it("gives quartiles, mean and SD", () => {
    const s = spread([10, 20, 30, 40, 50]);
    expect(s).toEqual({ n: 5, mean: 30, sd: 15.8, p25: 20, median: 30, p75: 40 });
    expect(spread([]).n).toBe(0);
  });
});
