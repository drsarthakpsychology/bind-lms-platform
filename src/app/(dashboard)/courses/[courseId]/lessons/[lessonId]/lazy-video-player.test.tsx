// @vitest-environment jsdom
import type * as React from "react";
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const seen = vi.hoisted(() => ({ fallback: null as null | (() => unknown) }));
vi.mock("next/dynamic", () => ({
  default: (_load: unknown, opts: { loading: () => React.ReactNode }) => {
    seen.fallback = opts.loading;
    return () => null;
  },
}));

import "./lazy-video-player";

describe("the lecture placeholder", () => {
  it("while the player code loads: the same black 16:9 screen, no card, no spinner, one quiet ring that waits 600ms", () => {
    expect(seen.fallback).not.toBeNull();
    const { container } = render(<>{seen.fallback!() as React.ReactNode}</>);
    const box = container.querySelector("[data-player-placeholder]") as HTMLElement;
    expect(box.className).toMatch(/aspect-video/);
    expect(box.className).toMatch(/bg-black/);
    expect(box.className).not.toMatch(/border-2|bg-card|rounded/);
    expect(container.innerHTML).not.toMatch(/animate-spin/);
    const ring = container.querySelector("[data-pending-ring]") as HTMLElement;
    expect(ring.style.getPropertyValue("--ds-ring-wait")).toBe("600ms");
  });
});
