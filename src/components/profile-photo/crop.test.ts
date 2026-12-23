import { describe, expect, it } from "vitest";
import { clamp, sourceSquare, START } from "./crop";

describe("placing the photo in the circle", () => {
  it("starts on the middle square", () => {
    expect(sourceSquare(START, 1200, 800)).toEqual({ sx: 200, sy: 0, side: 800 });
    const tall = sourceSquare(START, 600, 1000);
    expect([tall.sx, Math.round(tall.sy), tall.side]).toEqual([0, 200, 600]);
  });
  it("never leaves an empty corner, however far it is dragged", () => {
    for (const c of [{ x: 9, y: 9, zoom: 2 }, { x: -9, y: -9, zoom: 9 }, { x: 0.3, y: -4, zoom: 0.1 }]) {
      const s = sourceSquare(c, 1200, 800);
      expect(s.sx).toBeGreaterThanOrEqual(-1e-6);
      expect(s.sy).toBeGreaterThanOrEqual(-1e-6);
      expect(s.sx + s.side).toBeLessThanOrEqual(1200 + 1e-6);
      expect(s.sy + s.side).toBeLessThanOrEqual(800 + 1e-6);
    }
  });
  it("dragging right shows more of the left", () => expect(sourceSquare({ x: 0.1, y: 0, zoom: 1 }, 1200, 800).sx).toBeCloseTo(120));
  it("holds the zoom between 1 and 4", () => expect([clamp({ x: 0, y: 0, zoom: 0 }, 5, 5).zoom, clamp({ x: 0, y: 0, zoom: 99 }, 5, 5).zoom]).toEqual([1, 4]));
});
