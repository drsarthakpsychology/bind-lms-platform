import { describe, expect, it } from "vitest";
import { DDX_TRACK_MAX, dist, fitOf, judge, trackDdx, type Expected } from "./ddx-track";

const E = (ids: string[], conf: number[]): Expected => ({ ids, conf });

describe("running differential", () => {
  it("turns confidences into shares, and falls back to rank order", () => {
    const d = dist({ ids: ["a", "b", "c"], c: [2, 1, 1] });
    expect(d.get("a")).toBeCloseTo(0.5);
    const r = dist({ ids: ["a", "b", "c"] });
    expect(r.get("a")).toBeCloseTo(0.5);
    expect(r.get("c")).toBeCloseTo(0.2);
  });

  it("fit is 1 for the same list and 0 for no overlap", () => {
    expect(fitOf({ ids: ["a", "b", "c"], c: [6, 3, 1] }, E(["a", "b", "c"], [6, 3, 1]))).toBe(1);
    expect(fitOf({ ids: ["x", "y", "z"], c: [1, 1, 1] }, E(["a", "b", "c"], [6, 3, 1]))).toBe(0);
    // The right items in the wrong order fit less than the right order.
    expect(fitOf({ ids: ["c", "b", "a"], c: [6, 3, 1] }, E(["a", "b", "c"], [6, 3, 1]))).toBeLessThan(1);
  });

  it("judges each update by the evidence that came in", () => {
    expect(judge(0.3, 0.7, 2)).toBe("toward");
    expect(judge(0.7, 0.3, 2)).toBe("away");
    expect(judge(0.8, 0.8, 2)).toBe("held");
    expect(judge(0.3, 0.32, 2)).toBe("stuck");
    expect(judge(0.3, 0.32, 0)).toBe("flat");
  });

  it("rewards a list that narrows toward the answer as findings come in", () => {
    const exp = { h: E(["gad", "panic", "hyperthyroid"], [4, 3, 3]), m: E(["gad", "panic", "hyperthyroid"], [5, 2, 3]), t: E(["gad", "panic", "mdd"], [8, 1, 1]) };
    const good = trackDdx({ h: { ids: ["gad", "panic", "hyperthyroid"], c: [3, 3, 3] }, m: { ids: ["gad", "hyperthyroid", "panic"], c: [5, 3, 2] }, t: { ids: ["gad", "panic", "mdd"], c: [7, 2, 1] } }, exp, { m: 3, t: 2 });
    const stuck = trackDdx({ h: { ids: ["mdd", "ptsd", "ocd"], c: [3, 3, 3] }, m: { ids: ["mdd", "ptsd", "ocd"], c: [3, 3, 3] }, t: { ids: ["mdd", "ptsd", "ocd"], c: [3, 3, 3] } }, exp, { m: 3, t: 2 });
    expect(good.points).toBeGreaterThan(stuck.points);
    expect(good.points).toBeLessThanOrEqual(DDX_TRACK_MAX);
    expect(good.steps.every((s) => s.move === "toward" || s.move === "held")).toBe(true);
    expect(stuck.steps.some((s) => s.move === "stuck")).toBe(true);
    expect(stuck.notes.join(" ")).toMatch(/did not change/);
  });

  it("scores a missing snapshot as nothing and says so", () => {
    const exp = { h: E(["a", "b", "c"], [1, 1, 1]), m: E(["a", "b", "c"], [1, 1, 1]), t: E(["a", "b", "c"], [1, 1, 1]) };
    const t = trackDdx({ t: { ids: ["a", "b", "c"], c: [1, 1, 1] } }, exp, { m: 0, t: 0 });
    expect(t.fit.h).toBeNull();
    expect(t.steps).toHaveLength(0);
    expect(t.points).toBe(2);
    expect(t.notes).toHaveLength(2);
  });

  it("moving away from the evidence scores lower than holding", () => {
    const exp = { h: E(["a", "b", "c"], [5, 3, 2]), m: E(["a", "b", "c"], [6, 3, 1]), t: E(["a", "b", "c"], [8, 1, 1]) };
    const held = trackDdx({ h: { ids: ["a", "b", "c"], c: [5, 3, 2] }, m: { ids: ["a", "b", "c"], c: [6, 3, 1] } }, exp, { m: 2, t: 0 });
    const away = trackDdx({ h: { ids: ["a", "b", "c"], c: [5, 3, 2] }, m: { ids: ["x", "y", "a"], c: [6, 3, 1] } }, exp, { m: 2, t: 0 });
    expect(away.steps[0].move).toBe("away");
    expect(held.points).toBeGreaterThan(away.points);
  });
});
