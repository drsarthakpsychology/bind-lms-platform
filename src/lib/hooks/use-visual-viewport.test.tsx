// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { keyboardViewport, useBodyScrollLock } from "./use-visual-viewport";

describe("keyboardViewport", () => {
  it("is null with no keyboard, on a mouse screen, or without visualViewport", () => {
    expect(keyboardViewport(844, { height: 844, offsetTop: 0 }, true)).toBeNull();
    expect(keyboardViewport(844, { height: 500, offsetTop: 0 }, false)).toBeNull();
    expect(keyboardViewport(844, null, true)).toBeNull();
    // A small toolbar change is not a keyboard.
    expect(keyboardViewport(844, { height: 800, offsetTop: 0 }, true)).toBeNull();
  });

  it("gives the free part of the screen when the iPhone keyboard is up (page panned up)", () => {
    expect(keyboardViewport(844, { height: 470, offsetTop: 40 }, true)).toEqual({ top: 40, height: 470, inset: 334 });
  });
});

function Lock({ on }: { on: boolean }) {
  useBodyScrollLock(on);
  return null;
}

describe("useBodyScrollLock", () => {
  it("locks body and html while active and restores them after", () => {
    document.body.style.overflow = "auto";
    const { rerender, unmount } = render(<Lock on />);
    expect(document.body.style.overflow).toBe("hidden");
    expect(document.documentElement.style.overflow).toBe("hidden");
    rerender(<Lock on={false} />);
    expect(document.body.style.overflow).toBe("auto");
    expect(document.documentElement.style.overflow).toBe("");
    unmount();
  });
});
