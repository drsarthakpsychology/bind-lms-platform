// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { installTapThroughViewTransitions, resetTapThroughViewTransitions } from "./view-transition-taps";

type Doc = Document & { startViewTransition?: (...a: unknown[]) => { skipTransition: () => void; finished: Promise<unknown> } };

function fakeTransition() {
  let end!: () => void;
  const finished = new Promise<void>((r) => (end = r));
  const t = { skipTransition: vi.fn(() => end()), finished };
  return t;
}

afterEach(() => {
  resetTapThroughViewTransitions();
  delete (document as Doc).startViewTransition;
  document.body.innerHTML = "";
});

describe("taps during a page animation", () => {
  it("does nothing where the browser has no View Transitions", () => {
    expect(installTapThroughViewTransitions(document as Doc, window)).toBe(false);
  });

  it("a finger going down ends the running page animation at once", () => {
    const t = fakeTransition();
    (document as Doc).startViewTransition = vi.fn(() => t);
    expect(installTapThroughViewTransitions(document as Doc, window)).toBe(true);
    (document as Doc).startViewTransition!({ update: () => {} });
    window.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
    expect(t.skipTransition).toHaveBeenCalledTimes(1);
    // With nothing running, a tap ends nothing.
    window.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
    expect(t.skipTransition).toHaveBeenCalledTimes(1);
  });

  it("a click the browser sent to the page root goes to the button under the pointer", () => {
    const t = fakeTransition();
    (document as Doc).startViewTransition = vi.fn(() => t);
    installTapThroughViewTransitions(document as Doc, window);
    const button = document.createElement("button");
    const hit = vi.fn();
    button.addEventListener("click", hit);
    document.body.append(button);
    document.elementFromPoint = vi.fn(() => button);
    (document as Doc).startViewTransition!({});
    window.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, clientX: 10, clientY: 10 }));
    document.documentElement.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 10, clientY: 10 }));
    expect(hit).toHaveBeenCalledTimes(1);
  });

  it("a click that reached its button is left alone (no second click)", () => {
    const t = fakeTransition();
    (document as Doc).startViewTransition = vi.fn(() => t);
    installTapThroughViewTransitions(document as Doc, window);
    const button = document.createElement("button");
    const hit = vi.fn();
    button.addEventListener("click", hit);
    document.body.append(button);
    document.elementFromPoint = vi.fn(() => button);
    (document as Doc).startViewTransition!({});
    window.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(hit).toHaveBeenCalledTimes(1);
  });
});
