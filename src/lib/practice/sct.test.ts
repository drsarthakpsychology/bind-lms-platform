import { describe, expect, it } from "vitest";
import { ALL_SEED_SCT_ITEMS, KEYED_SCT_ITEMS, scoreSctResponse } from "./sct";

describe("Judgment calls", () => {
  it("only items with a written key are asked, and each says why", () => {
    expect(KEYED_SCT_ITEMS.length).toBeGreaterThanOrEqual(5);
    for (const i of KEYED_SCT_ITEMS) {
      expect(i.key.why.length).toBeGreaterThan(20);
      expect(i.key.why).not.toMatch(/[\u2013\u2014]/);
    }
  });

  it("avoiding places for fear of attacks makes panic disorder more likely, at either strength", () => {
    const { key } = KEYED_SCT_ITEMS.find((i) => i.id === "sct-2")!;
    expect([-2, -1, 0, 1, 2].map((r) => scoreSctResponse(r as never, key))).toEqual([0, 0, 0, 1, 1]);
  });

  it("a fact against the diagnosis is right on the less likely side", () => {
    const { key } = KEYED_SCT_ITEMS.find((i) => i.id === "sct-6")!;
    expect([-2, -1, 0, 1, 2].map((r) => scoreSctResponse(r as never, key))).toEqual([1, 1, 0, 0, 0]);
  });

  it("every seed item has all required fields", () => {
    for (const it of ALL_SEED_SCT_ITEMS) {
      expect(it.vignette.length).toBeGreaterThan(10);
      expect(it.hypothesis.length).toBeGreaterThan(3);
      expect(it.new_information.length).toBeGreaterThan(10);
    }
  });
});
