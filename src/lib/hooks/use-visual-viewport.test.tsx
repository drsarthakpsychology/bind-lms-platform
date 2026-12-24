// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { keyboardViewport, useBodyScrollLock } from "./use-visual-viewport";

describe("keyboardViewport", () => {
  it("is null with no keyboard, on a mouse screen, or without visualViewport", () => {
    expect(keyboardViewport(844, { height: 844, offsetTop: 0 }, true)).toBeNull();
    expect(keyboardViewport(844, { height: 500, offsetTop: 0 }, false)).toBeNull();
    expect(keyboardViewport(844, null, true)).toBeNull();
    expect(keyboardViewport(844, { height: 422, offsetTop: 0, scale: 2 }, true)).toBeNull();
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

describe("sheets and pop-ups above the iPhone keyboard", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });
  it("move up with the keyboard and back down", () => {
    const vv = Object.assign(new EventTarget(), { height: 664, offsetTop: 0, scale: 1 });
    vi.stubGlobal("innerHeight", 664);
    vi.stubGlobal("visualViewport", vv);
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("coarse"), addEventListener() {}, removeEventListener() {} }));
    render(
      <>
        <MobileBottomSheet open onOpenChange={() => {}} title="Ask">
          <textarea />
        </MobileBottomSheet>
        <Dialog open>
          <DialogContent aria-describedby={undefined}>
            <DialogTitle>Pop-up</DialogTitle>
          </DialogContent>
        </Dialog>
      </>,
    );
    const sheet = document.querySelector<HTMLElement>("[data-slot=sheet-content]")!;
    const pop = screen.getByText("Pop-up").closest<HTMLElement>("[data-slot=dialog-content]")!;
    expect(sheet.style.bottom).toBe("");
    vv.height = 330;
    vv.offsetTop = 30;
    act(() => void vv.dispatchEvent(new Event("resize")));
    expect([sheet.style.bottom, sheet.style.maxHeight]).toEqual(["304px", "322px"]);
    expect([pop.style.top, pop.style.maxHeight]).toEqual(["195px", "314px"]);
    vv.height = 664;
    vv.offsetTop = 0;
    act(() => void vv.dispatchEvent(new Event("resize")));
    expect(sheet.style.bottom).toBe("");
  });
});
