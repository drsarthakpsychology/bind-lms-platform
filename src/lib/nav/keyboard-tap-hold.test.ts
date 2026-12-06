// @vitest-environment jsdom
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { HOLD_AFTER_UP_MS, HOLD_MAX_MS, installKeyboardTapHold, resetKeyboardTapHold } from "./keyboard-tap-hold";

const held = () => document.documentElement.hasAttribute("data-kb-hold");
const press = (el: Element, type = "pointerdown") => el.dispatchEvent(new MouseEvent(type, { bubbles: true, composed: true }));

function page(html: string) {
  document.body.innerHTML = html;
}

beforeAll(() => {
  vi.useFakeTimers();
  // Listeners live on the shared window: install once for the whole file.
  expect(installKeyboardTapHold(document, window)).toBe(true);
  expect(installKeyboardTapHold(document, window)).toBe(false);
});

afterEach(() => {
  vi.runAllTimers();
  (document.activeElement as HTMLElement | null)?.blur?.();
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.useRealTimers();
  resetKeyboardTapHold();
});

describe("tap on a button while typing", () => {
  it("keeps the typing layout from the press until shortly after the lift", () => {
    page(`<textarea></textarea><button>Check</button>`);
    document.querySelector("textarea")!.focus();
    const btn = document.querySelector("button")!;
    press(btn);
    expect(held()).toBe(true);
    vi.advanceTimersByTime(1000);
    expect(held()).toBe(true);
    press(btn, "pointerup");
    vi.advanceTimersByTime(HOLD_AFTER_UP_MS - 1);
    expect(held()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(held()).toBe(false);
  });

  it("ends on pointercancel too", () => {
    page(`<input type="text"><button>Go</button>`);
    document.querySelector("input")!.focus();
    press(document.querySelector("button")!);
    press(document.querySelector("button")!, "pointercancel");
    vi.advanceTimersByTime(HOLD_AFTER_UP_MS);
    expect(held()).toBe(false);
  });

  it("never traps the layout when the lift never comes", () => {
    page(`<textarea></textarea><button>Check</button>`);
    document.querySelector("textarea")!.focus();
    press(document.querySelector("button")!);
    vi.advanceTimersByTime(HOLD_MAX_MS);
    expect(held()).toBe(false);
  });

  it("does nothing when no text field has focus", () => {
    page(`<input type="checkbox"><button>Check</button>`);
    document.querySelector("input")!.focus();
    press(document.querySelector("button")!);
    expect(held()).toBe(false);
  });

  it("does nothing for a press inside the focused field", () => {
    page(`<div contenteditable="true"><b>x</b></div>`);
    const ed = document.querySelector("div")!;
    ed.focus();
    press(ed.querySelector("b")!);
    expect(held()).toBe(false);
  });

  it("ends at once when the tap moves focus to another field", () => {
    page(`<input type="text" id="a"><input type="email" id="b">`);
    const a = document.querySelector<HTMLInputElement>("#a")!;
    const b = document.querySelector<HTMLInputElement>("#b")!;
    a.focus();
    press(b);
    expect(held()).toBe(true);
    b.focus();
    expect(held()).toBe(false);
  });

  it("keeps a kb-hide bar that held the field shown, then lets it go", () => {
    page(`<div class="kb-hide"><input type="text"><button>Send</button></div><button id="out">Out</button>`);
    const bar = document.querySelector(".kb-hide")!;
    document.querySelector("input")!.focus();
    press(document.querySelector("#out")!);
    expect(bar.hasAttribute("data-kb-keep")).toBe(true);
    press(document.querySelector("#out")!, "pointerup");
    vi.advanceTimersByTime(HOLD_AFTER_UP_MS);
    expect(bar.hasAttribute("data-kb-keep")).toBe(false);
    expect(held()).toBe(false);
  });
});
