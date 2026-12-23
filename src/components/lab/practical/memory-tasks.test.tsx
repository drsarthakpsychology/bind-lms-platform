// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PracticalRun, TrialRow } from "@/lib/lab/practical";
import { CHANGE } from "@/lib/lab/practicals/change";
import { DIGIT_SPAN, spanNext, spanRow } from "@/lib/lab/practicals/digit";
import { TrialStage } from "../trial-stage";

const SEED = 500_000_000;
const tick = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  vi.spyOn(Math, "random").mockReturnValue(0.5);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("digit span on the website", () => {
  it("shows digits one a second, checks typed answers, stops a part after two misses at one length, and saves the run", () => {
    const done = vi.fn<(run: PracticalRun) => void>();
    render(<TrialStage practical={DIGIT_SPAN} last={null} today="2026-12-15" onDone={done} />);
    const plan = DIGIT_SPAN.plan(SEED);
    fireEvent.click(screen.getByRole("button", { name: "Start with practice" }));
    fireEvent.click(screen.getByRole("button", { name: "Start part 1" }));

    const rows: TrialRow[] = [];
    let at = 0;
    while (at < plan.length) {
      const t = plan[at];
      const shown = t.stim.t === "digits" ? t.stim.digits : [];
      // While the digits show, the first one is on screen after the short blank.
      tick(t.fore);
      expect(screen.getByText(String(shown[0]))).toBeInTheDocument();
      for (let k = 0; k < shown.length; k++) {
        tick(750);
        tick(250);
      }
      const right = t.p || t.b <= (t.c === "forward" ? 5 : 3);
      const want = t.c === "backward" ? [...shown].reverse() : shown;
      const typed = right ? want.join(" ") : "0".repeat(want.length);
      fireEvent.change(screen.getByLabelText(/Type the digits/), { target: { value: typed } });
      fireEvent.click(screen.getByRole("button", { name: "Check" }));
      expect(screen.getByRole("status")).toHaveTextContent(right ? "Right." : "Not quite.");
      rows.push(spanRow(t, typed));
      tick(1100);
      at = spanNext(plan, rows, at);
      const pause = screen.queryByRole("button", { name: /^(Go on|Start part 2)$/ });
      if (pause) fireEvent.click(pause);
    }

    expect(done).toHaveBeenCalledTimes(1);
    const run = done.mock.calls[0][0];
    expect(run).toMatchObject({ exp: "digit-span", mode: "timed" });
    expect(run.trials).toEqual(rows);
    expect(run.summary.measures).toMatchObject({ forward: 5, backward: 3 });
    expect(run.summary.usable).toBe(true);
  });
});

describe("change detection on the website", () => {
  it("shows the display, a blank, then one square; answers are scored and the run is saved", () => {
    const done = vi.fn<(run: PracticalRun) => void>();
    render(<TrialStage practical={CHANGE} last={null} today="2026-12-15" onDone={done} />);
    const plan = CHANGE.plan(SEED);
    fireEvent.click(screen.getByRole("button", { name: "Start with practice" }));
    fireEvent.click(screen.getByRole("button", { name: "Start" }));

    plan.forEach((t, i) => {
      if (i === 2) fireEvent.click(screen.getByRole("button", { name: "Go on" }));
      tick(t.fore);
      expect(screen.getByRole("img", { name: "The first display" })).toBeInTheDocument();
      // No answer during the first display or the blank.
      fireEvent.keyDown(window, { key: "d" });
      tick(500);
      expect(screen.getByRole("img", { name: "Blank" })).toBeInTheDocument();
      tick(900);
      expect(screen.getByRole("img", { name: "The square that came back" })).toBeInTheDocument();
      expect(screen.getByRole("img", { name: "The square that came back" }).querySelectorAll("[style*=background]")).toHaveLength(1);
      fireEvent.keyDown(window, { key: t.answer === "changed" ? "d" : "s" });
      tick(t.p ? 900 : 300);
    });

    expect(done).toHaveBeenCalledTimes(1);
    const run = done.mock.calls[0][0];
    expect(run.trials).toHaveLength(42);
    expect(run.trials.every((r) => r.ok)).toBe(true);
    expect(run.input).toBe("keyboard");
    expect(run.summary.measures).toMatchObject({ acc2: 100, acc8: 100, k8: 8 });
  });
});
