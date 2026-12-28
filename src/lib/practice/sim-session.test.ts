import { describe, expect, it } from "vitest";
import { SESSION_LIMIT_S, activeSeconds, isGradedSeed, markGraded, starsFor } from "./sim-session";

const at = (s: number) => new Date(Date.UTC(2026, 11, 28, 10, 0, s)).toISOString();

describe("AI patient session", () => {
  it("time away is not counted", () => {
    // Opening, a question and a reply, then back a day later.
    expect(activeSeconds(at(0), [at(1), at(31), at(35)])).toBe(35);
    expect(activeSeconds(at(0), [at(1), at(31), at(86_400)])).toBe(31 + 120);
    expect(activeSeconds(at(0), [at(1), at(31), at(86_400)])).toBeLessThan(SESSION_LIMIT_S);
    expect(activeSeconds(null, [])).toBe(0);
  });

  it("stars use the 5 point scale: full marks give three", () => {
    expect([5, 4, 3.9, 3, 2, 1.9, 0, null].map((s) => starsFor(s))).toEqual([3, 3, 2, 2, 1, 0, 0, 0]);
  });

  it("graded mode stays with the session", () => {
    expect(isGradedSeed(JSON.stringify(markGraded({ trust_start: 3 })))).toBe(true);
    for (const s of [JSON.stringify({ trust_start: 3 }), null, "", "not json"]) expect(isGradedSeed(s)).toBe(false);
  });
});
