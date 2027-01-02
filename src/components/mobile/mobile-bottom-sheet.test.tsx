// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MobileBottomSheet } from "./mobile-bottom-sheet";

const kind = () => screen.getByRole("dialog").getAttribute("data-desktop");

describe("how a sheet opens on a computer", () => {
  it("long content is a side panel", () => {
    render(<MobileBottomSheet open onOpenChange={vi.fn()} title="Edit details">x</MobileBottomSheet>);
    expect(kind()).toBe("panel");
  });
  it("a narrow sheet and a question are a box in the middle", () => {
    const { unmount } = render(<MobileBottomSheet open onOpenChange={vi.fn()} title="Ask a doubt" className="mx-auto max-w-xl">x</MobileBottomSheet>);
    expect(kind()).toBe("box");
    unmount();
    render(<MobileBottomSheet open onOpenChange={vi.fn()} title="Delete this task?">x</MobileBottomSheet>);
    expect(kind()).toBe("box");
  });
});

describe("a form with words not saved yet", () => {
  const ways = async (typed: boolean) => {
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("coarse"), media: q, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    const change = vi.fn();
    render(<MobileBottomSheet open onOpenChange={change} title="Add" typed={typed}>x</MobileBottomSheet>);
    // Radix listens for a touch outside only after this tick.
    await new Promise((r) => setTimeout(r, 5));
    const said: number[] = [];
    const beside = document.querySelector('[data-slot="sheet-overlay"]')!;
    fireEvent.pointerDown(beside);
    fireEvent.click(beside);
    said.push(change.mock.calls.length);
    fireEvent.keyDown(document, { key: "Escape" });
    said.push(change.mock.calls.length);
    const strip = screen.getByRole("dialog").querySelector('[class*="touch-none"]')!;
    fireEvent.pointerDown(strip, { clientY: 0 });
    fireEvent.pointerMove(strip, { clientY: 300 });
    fireEvent.pointerUp(strip, { clientY: 300 });
    said.push(change.mock.calls.length);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    said.push(change.mock.calls.length);
    vi.unstubAllGlobals();
    return said;
  };
  it("stays open until the cross is pressed", async () => expect(await ways(true)).toEqual([0, 0, 0, 1]));
  it("without words it closes as before", async () => expect(await ways(false)).toEqual([1, 2, 3, 4]));
});
