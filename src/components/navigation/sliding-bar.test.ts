import { expect, it } from "vitest";
import { nextBar, type BarState } from "./sliding-bar";

const go = (from: BarState, y: number, dy: number, up = 0, busy = false) => nextBar(from, { y, dy, up, height: 56, busy });

it("leaves with the page, comes back on the way up, and settles at the top", () => {
  expect(go("flow", 30, 30)).toBe("flow");
  expect(go("flow", 90, 60)).toBe("away");
  expect(go("away", 400, 300)).toBe("away");
  expect(go("away", 390, -10, 10)).toBe("away"); // a small wobble of the thumb
  expect(go("away", 370, -20, 30)).toBe("back");
  expect(go("back", 380, 10)).toBe("leaving");
  expect(go("back", 20, -40, 90)).toBe("back");
  expect(go("back", 0, -20, 110)).toBe("flow");
});
it("stays out of the way of a page's own top bar and of typing", () => {
  expect(go("away", 370, -20, 30, true)).toBe("away");
  expect(go("back", 370, -20, 30, true)).toBe("leaving");
});
