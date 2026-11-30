// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { lessonArrowKey } from "./lesson-nav";

function press(html: string, init: KeyboardEventInit, pick = "[data-t]") {
  document.body.innerHTML = html;
  const target = document.querySelector(pick) ?? document.body;
  let seen: KeyboardEvent | null = null;
  const on = (e: KeyboardEvent) => (seen = e);
  window.addEventListener("keydown", on);
  target.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init }));
  window.removeEventListener("keydown", on);
  return lessonArrowKey(seen!);
}

describe("lessonArrowKey", () => {
  it("changes lesson on a plain arrow from the page", () => {
    expect(press("<p data-t>text</p>", { key: "ArrowRight" })).toBe(true);
    expect(press("<button data-t>Mark as watched</button>", { key: "ArrowLeft" })).toBe(true);
  });
  it("leaves Alt and Left (browser Back) and other modified presses alone", () => {
    expect(press("<p data-t>x</p>", { key: "ArrowLeft", altKey: true })).toBe(false);
    expect(press("<p data-t>x</p>", { key: "ArrowRight", metaKey: true })).toBe(false);
    expect(press("<p data-t>x</p>", { key: "ArrowRight", shiftKey: true })).toBe(false);
  });
  it("leaves the arrows to answer rows, tabs, fields, the player and open sheets", () => {
    for (const html of [
      '<div role="radiogroup"><button role="radio" data-t>A</button></div>',
      '<div role="tablist"><a role="tab" data-t href="#">Watch</a></div>',
      "<input data-t />",
      "<video data-t></video>",
      '<div role="dialog"><button data-t>Close</button></div>',
      '<div role="slider" data-t tabindex="0"></div>',
    ]) {
      expect(press(html, { key: "ArrowRight" })).toBe(false);
    }
  });
  it("ignores other keys", () => {
    expect(press("<p data-t>x</p>", { key: "Enter" })).toBe(false);
  });
});
