import { describe, expect, it } from "vitest";
import { emptyState, normalise, rememberUsed, USED_RUNS_MAX } from "./engine";
import { mergeCopies } from "./merge";

/** The app's paid rounds and used checks (Smart practice): kept by every load and every save. */
describe("used runs and tickets", () => {
  it("normalise keeps them, drops junk, and stays bounded", () => {
    const s = normalise({ usedRuns: ["abc", 5, "bad id!", ...Array.from({ length: 60 }, (_, i) => `r${i}`)], usedTickets: ["C:x"] });
    expect(s.usedRuns).toHaveLength(USED_RUNS_MAX);
    expect(s.usedRuns!.at(-1)).toBe("r59");
    expect(s.usedRuns).not.toContain("bad id!");
    expect(s.usedTickets).toEqual(["C:x"]);
    expect(normalise({}).usedRuns).toBeUndefined();
  });
  it("rememberUsed adds once, newest last", () => {
    expect(rememberUsed(["a", "b"], ["a"], 5)).toEqual(["b", "a"]);
    expect(rememberUsed(["a", "b"], ["c"], 2)).toEqual(["b", "c"]);
  });
  it("a website save from a copy without them does not strip them", () => {
    const stored = { ...emptyState(), usedRuns: ["run1"], usedTickets: ["C:t1"] };
    const browser = { ...emptyState(), xp: 10 };
    const joined = mergeCopies(normalise(browser), normalise(stored));
    expect(joined.usedRuns).toEqual(["run1"]);
    expect(joined.usedTickets).toEqual(["C:t1"]);
    const both = mergeCopies({ ...emptyState(), usedRuns: ["run2"] }, stored);
    expect(both.usedRuns).toEqual(["run1", "run2"]);
  });
});
