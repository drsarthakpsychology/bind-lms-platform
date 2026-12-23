import { describe, expect, it } from "vitest";
import { ANATOMY } from "./anatomy";
import { CHARTS } from "./charts";
import { FIGURES, FIGURE_ALIAS } from "./registry";

describe("figure registry", () => {
  it("every figure id is unique across the anatomy and charts libraries", () => {
    const ids = [...ANATOMY, ...CHARTS].map((f) => f.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    expect(Object.keys(FIGURES).length).toBe(ids.length + Object.keys(FIGURE_ALIAS).length);
    // An old id draws the figure that was kept, and is never a figure of its own.
    for (const [old, kept] of Object.entries(FIGURE_ALIAS)) {
      expect(ids).not.toContain(old);
      expect(FIGURES[old]).toBe(FIGURES[kept]);
      expect(FIGURES[old]).toBeDefined();
    }
  });
});
