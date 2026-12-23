import { describe, expect, it } from "vitest";
import { careHref } from "./care";
import { CALM_TOOLS } from "./calm";
import { INSTRUMENTS } from "./tests";

describe("calm tools and self-checks inside Me", () => {
  it("links stay in Me", () => {
    expect(careHref("/free/calm/breathing")).toBe("/me/care/breathing");
    expect(careHref("/free/tests/phq-9")).toBe("/me/care/phq-9");
    expect(careHref("/free#calm")).toBe("/me/care");
  });
  it("one address each: no exercise and check share a name", () => {
    const ids = [...CALM_TOOLS, ...INSTRUMENTS].map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
