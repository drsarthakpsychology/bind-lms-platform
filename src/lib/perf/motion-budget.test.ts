import { describe, expect, it } from "vitest";
import * as mb from "../../../e2e/motion-budget.mjs";

const budget = mb.DEFAULT_BUDGET;
const raw = (over: Record<string, unknown> = {}) => ({ shifts: [], taps: [30, 40, 50], badAnimations: [], ...over });

describe("motion budget script", () => {
  it("reads arguments with and without values", () => {
    expect(mb.parseArgs(["--base", "http://x", "--dev", "--taps", "5"])).toEqual({ base: "http://x", dev: "1", taps: "5" });
  });

  it("turns a list or a json array into routes", () => {
    expect(mb.normalizeRoutes("/a, b")).toEqual([
      { path: "/a", tap: null, name: "/a" },
      { path: "/b", tap: null, name: "/b" },
    ]);
    expect(mb.normalizeRoutes([{ path: "/x", tap: "button.save", name: "Save" }])[0].tap).toBe("button.save");
    expect(() => mb.normalizeRoutes([{}])).toThrow();
  });

  it("takes the 75th centile", () => {
    expect(mb.percentile([10, 20, 30, 400], 75)).toBe(30);
    expect(mb.percentile([], 75)).toBeNull();
  });

  it("passes a steady page", () => {
    expect(mb.judge(raw(), budget).ok).toBe(true);
  });

  it("fails a page that shifts on load or over the visit", () => {
    const load = mb.judge(raw({ shifts: [{ value: 0.03, phase: "load" }] }), budget);
    expect(load.ok).toBe(false);
    expect(load.fails[0]).toMatch(/load shift/);
    const visit = mb.judge(raw({ shifts: [{ value: 0.01, phase: "load" }, { value: 0.05, phase: "visit" }] }), budget);
    expect(visit.fails.join()).toMatch(/visit shift/);
    expect(visit.fails.join()).not.toMatch(/load shift/);
  });

  it("fails slow taps, but only reports them in dev mode", () => {
    const slow = raw({ taps: [600] });
    expect(mb.judge(slow, budget).ok).toBe(false);
    const dev = mb.judge(slow, budget, { dev: true });
    expect(dev.ok).toBe(true);
    expect(dev.notes.length).toBeGreaterThan(0);
  });

  it("fails animations on properties outside the allowed list", () => {
    const r = mb.judge(raw({ badAnimations: ["margin-left", "margin-left"] }), budget);
    expect(r.ok).toBe(false);
    expect(r.badAnimations).toEqual(["margin-left"]);
    expect(mb.ALLOWED_PROPS).toContain("transform");
    expect(mb.ALLOWED_PROPS).not.toContain("margin-left");
  });

  it("prints a table with a result column", () => {
    const t = mb.formatTable([{ name: "/a", ...mb.judge(raw(), budget) }, { name: "/b", ok: false, fails: [], error: "page answered 500" }]);
    expect(t).toContain("/a");
    expect(t).toContain("ERROR page answered 500");
  });
});
