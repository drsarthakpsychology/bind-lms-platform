// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const motion = vi.hoisted(() => ({ reduce: false }));
vi.mock("motion/react", () => ({ useReducedMotion: () => motion.reduce }));

import { Breathing, Bubbles, Muscles } from "./calm-tools";

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  motion.reduce = false;
});
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

describe("calm exercises with a screen reader or less movement", () => {
  it("only the step is read out, never the seconds", () => {
    for (const [Tool, first, second] of [[Breathing, "Breathe in", "Hold"], [Muscles, "Hands. Make tight fists with both hands.", "Let go."]] as const) {
      const { container, unmount } = render(<Tool />);
      expect(container.querySelector("[aria-live]")).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Start" }));
      const said = new Set<string>();
      for (let i = 0; i < 26; i++) {
        wait(250);
        said.add(screen.getByRole("status").textContent!);
      }
      expect([...said]).toEqual([first, second]);
      unmount();
    }
  });

  it("with less movement the bubbles stand still, and one button pops them", () => {
    motion.reduce = true;
    render(<Bubbles />);
    const count = () => screen.getAllByRole("button", { name: "Pop bubble" }).length;
    const all = count();
    wait(10_000);
    expect(count()).toBe(all);
    for (let i = 1; i < all; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Pop a bubble" }));
      expect(count()).toBe(all - i);
    }
    fireEvent.click(screen.getByRole("button", { name: "Pop a bubble" }));
    expect(count()).toBe(all);
  });

  it("the button pops the oldest moving bubble", () => {
    const { container } = render(<Bubbles />);
    wait(2_000);
    fireEvent.click(screen.getByRole("button", { name: "Pop a bubble" }));
    expect([...container.querySelectorAll("[data-popped]")].map((b) => b.getAttribute("data-popped"))).toEqual(["true", "false"]);
  });
});
