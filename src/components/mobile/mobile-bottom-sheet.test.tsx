// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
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
