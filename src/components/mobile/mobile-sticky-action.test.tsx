// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MobileStickyAction } from "./mobile-sticky-action";

afterEach(() => vi.unstubAllGlobals());

describe("MobileStickyAction", () => {
  it("hands its real height to the page padding and clears it when it leaves", () => {
    let cb: (() => void) | null = null;
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(fn: () => void) {
          cb = fn;
        }
        observe() {}
        disconnect() {}
      },
    );
    const spy = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ height: 131.2 } as DOMRect);
    const { unmount } = render(
      <MobileStickyAction meta="A long line that wraps">
        <button type="button">Next</button>
      </MobileStickyAction>,
    );
    expect(document.documentElement.style.getPropertyValue("--sticky-measured")).toBe("132px");
    spy.mockReturnValue({ height: 90 } as DOMRect);
    cb!();
    expect(document.documentElement.style.getPropertyValue("--sticky-measured")).toBe("90px");
    unmount();
    expect(document.documentElement.style.getPropertyValue("--sticky-measured")).toBe("");
  });
});
