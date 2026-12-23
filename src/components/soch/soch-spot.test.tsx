// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ path: "/dashboard" }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.path }));

import { ReactionLayer } from "@/components/reactions/reaction-layer";
import { resetReactionStore } from "@/components/reactions/store";
import { useReaction } from "@/components/reactions/use-reaction";
import { REACTIONS_KEY } from "@/lib/reactions/prefs";
import { SOCH_KEY, writeSochOn } from "@/lib/soch/prefs";
import { SochHello, SochSpot } from ".";

function Quiz({ about = "Which test compares three means?" }: { about?: string }) {
  const r = useReaction("quiz");
  return (
    <main>
      <button type="button" onClick={() => r.onAnswer(true, { about })}>
        Answer
      </button>
    </main>
  );
}

const soch = () => document.querySelector("[data-soch]");

beforeEach(() => {
  nav.path = "/dashboard";
  localStorage.clear();
  localStorage.setItem(REACTIONS_KEY, "off");
  resetReactionStore();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("Soch in his places", () => {
  it("shows the place's mood; the switch puts the old picture back at once", () => {
    render(<SochSpot place="empty" fallback={<i data-testid="old" />} />);
    expect(soch()?.getAttribute("data-soch")).toBe("empty");
    expect(screen.getByRole("img", { name: "Soch looking out of an empty box" })).toBeTruthy();
    act(() => writeSochOn(false));
    expect(soch()).toBeNull();
    expect(screen.getByTestId("old")).toBeTruthy();
  });
  it("never shows in an area he stays out of", () => {
    nav.path = "/attendance/scan";
    render(<><SochSpot place="slow" /><SochHello /></>);
    expect(soch()).toBeNull();
  });
  it("comes after an answer with plain words, closes from his own button, and leaves by himself", async () => {
    vi.useFakeTimers();
    render(<><Quiz /><ReactionLayer /></>);
    fireEvent.click(screen.getByText("Answer"));
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(soch()?.getAttribute("data-soch")).toBe("right");
    expect(document.querySelector('[aria-live="polite"]')?.textContent).toMatch(/^Soch says: /);
    await act(() => vi.advanceTimersByTimeAsync(5000));
    expect(soch()).toBeNull();
    resetReactionStore();
    cleanup();
    render(<><Quiz /><ReactionLayer /></>);
    fireEvent.click(screen.getByText("Answer"));
    await act(() => vi.advanceTimersByTimeAsync(500));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await act(() => vi.advanceTimersByTimeAsync(600));
    expect(soch()).toBeNull();
    expect(localStorage.getItem(SOCH_KEY)).toBeNull();
    expect(localStorage.getItem(REACTIONS_KEY)).toBe("off");
  });
  it("says nothing after a question on a heavy topic", async () => {
    vi.useFakeTimers();
    render(<><Quiz about="Asking about suicide" /><ReactionLayer /></>);
    fireEvent.click(screen.getByText("Answer"));
    await act(() => vi.advanceTimersByTimeAsync(2000));
    expect(document.querySelector("[data-reaction]")).toBeNull();
  });
});
