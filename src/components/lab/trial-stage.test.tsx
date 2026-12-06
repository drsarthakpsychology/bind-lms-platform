// @vitest-environment jsdom
import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PracticalRun } from "@/lib/lab/practical";
import { STROOP } from "@/lib/lab/practicals/stroop";
import { MULLER } from "@/lib/lab/practicals/muller";
import { TrialStage } from "./trial-stage";

/**
 * The participant stage, driven with a fake clock: the trial clock must start
 * only after the stimulus has been painted (two animation frames after it is
 * put in the page), and answers are taken on pointerdown.
 */

const SEED = 500_000_000;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const tick = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
const press = (name: string) => fireEvent.pointerDown(screen.getByRole("button", { name: new RegExp(`^${name}`) }), { button: 0 });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  vi.spyOn(Math, "random").mockReturnValue(0.5);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("participant stage: Stroop timing", () => {
  it("a press before the word is painted is ignored; the time runs from the paint to the pointerdown", () => {
    const done = vi.fn<(run: PracticalRun) => void>();
    render(<TrialStage practical={STROOP} last={null} today="2026-12-06" onDone={done} />);
    const plan = STROOP.plan(SEED, "colour");
    fireEvent.click(screen.getByRole("button", { name: "Start with practice" }));

    plan.forEach((trial, i) => {
      if (i === 6) fireEvent.click(screen.getByRole("button", { name: "Go on" }));
      tick(trial.fore);
      if (i === 0) {
        // The word is in the page but no frame has been drawn yet: this press must not count.
        press(cap(trial.answer));
        expect(screen.getByText("Practice")).toBeInTheDocument();
      }
      tick(40);
      tick(500);
      press(cap(trial.answer));
      tick(800);
    });

    expect(done).toHaveBeenCalledTimes(1);
    const run = done.mock.calls[0][0];
    expect(run).toMatchObject({ v: 1, exp: "stroop", seed: SEED, mode: "timed", variant: "colour", at: "2026-12-06" });
    expect(run.trials).toHaveLength(46);
    expect(run.trials.filter((t) => t.p)).toHaveLength(6);
    expect(run.trials.every((t) => t.ok)).toBe(true);
    // 500 ms after the paint, give or take the frame the clock started on.
    for (const t of run.trials) {
      expect(t.rt).toBeGreaterThanOrEqual(500);
      expect(t.rt).toBeLessThanOrEqual(540);
    }
    expect(run.summary.usable).toBe(true);
    expect(run.summary.conditions.map((c) => c.kept)).toEqual([20, 20]);
    expect(run.id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("no answer in time is recorded as a miss and the run moves on", () => {
    const done = vi.fn();
    render(<TrialStage practical={STROOP} last={null} today="2026-12-06" onDone={done} />);
    fireEvent.click(screen.getByRole("button", { name: "Start with practice" }));
    tick(800);
    tick(40);
    tick(4100);
    expect(screen.getByRole("status")).toHaveTextContent("Too slow");
  });

  it("the time limit runs from the paint: just under it is still an answer", () => {
    const done = vi.fn();
    render(<TrialStage practical={STROOP} last={null} today="2026-12-06" onDone={done} />);
    const trial = STROOP.plan(SEED, "colour")[0];
    fireEvent.click(screen.getByRole("button", { name: "Start with practice" }));
    tick(trial.fore);
    tick(40);
    tick(3940);
    press(cap(trial.answer));
    expect(screen.getByRole("status")).toHaveTextContent("Right.");
  });

  it("hiding the page pauses the run: no miss is recorded and the same trial is shown again", () => {
    const done = vi.fn<(run: PracticalRun) => void>();
    render(<TrialStage practical={STROOP} last={null} today="2026-12-06" onDone={done} />);
    const plan = STROOP.plan(SEED, "colour");
    fireEvent.click(screen.getByRole("button", { name: "Start with practice" }));
    const hide = (hidden: boolean) => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => hidden });
      fireEvent(document, new Event("visibilitychange"));
    };
    plan.forEach((trial, i) => {
      if (i === 6) fireEvent.click(screen.getByRole("button", { name: "Go on" }));
      tick(trial.fore);
      tick(40);
      if (i === 2 || i === 20) {
        // Away for a minute in the middle of a trial.
        tick(200);
        hide(true);
        tick(60_000);
        hide(false);
        expect(screen.getByRole("heading", { name: "Paused" })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Carry on" }));
        tick(trial.fore);
        tick(40);
      }
      tick(400);
      press(cap(trial.answer));
      tick(800);
    });
    const run = done.mock.calls[0][0];
    expect(run.trials).toHaveLength(46);
    expect(run.trials.some((t) => t.miss)).toBe(false);
    expect(Math.max(...run.trials.map((t) => t.rt ?? 0))).toBeLessThan(450);
    Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
  });

  it("the keyboard answers too", () => {
    const done = vi.fn<(run: PracticalRun) => void>();
    render(<TrialStage practical={STROOP} last={null} today="2026-12-06" onDone={done} />);
    const plan = STROOP.plan(SEED, "colour");
    fireEvent.click(screen.getByRole("button", { name: "Start with practice" }));
    plan.forEach((trial, i) => {
      if (i === 6) fireEvent.click(screen.getByRole("button", { name: "Go on" }));
      tick(trial.fore);
      tick(40);
      tick(400);
      fireEvent.keyDown(window, { key: STROOP.pads[trial.answer].key });
      tick(800);
    });
    expect(done.mock.calls[0][0].input).toBe("keyboard");
  });
});

describe("participant stage: other ways in", () => {
  it("the sample data set skips the task and is marked as sample", () => {
    const done = vi.fn<(run: PracticalRun) => void>();
    render(<TrialStage practical={STROOP} last={null} today="2026-12-06" onDone={done} />);
    fireEvent.click(screen.getByRole("button", { name: "Use a sample data set" }));
    const run = done.mock.calls[0][0];
    expect(run.mode).toBe("sample");
    expect(run.input).toBe("none");
    expect(run.summary.usable).toBe(true);
  });

  it("the untimed version says its data stays out of class totals", () => {
    render(<TrialStage practical={STROOP} last={null} today="2026-12-06" onDone={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Start the untimed version" }));
    expect(screen.getByText(/not added to class totals/)).toBeInTheDocument();
  });

  it("the adjustment task records one setting per run and cannot be confirmed untouched", () => {
    const done = vi.fn<(run: PracticalRun) => void>();
    render(<TrialStage practical={MULLER} last={null} today="2026-12-06" onDone={done} />);
    fireEvent.click(screen.getByRole("button", { name: "Start with practice" }));
    const plan = MULLER.plan(SEED);
    plan.forEach(() => {
      tick(600);
      expect(screen.getByRole("button", { name: "They look equal" })).toBeDisabled();
      fireEvent.click(screen.getByRole("button", { name: "A little longer" }));
      fireEvent.click(screen.getByRole("button", { name: "They look equal" }));
    });
    const run = done.mock.calls[0][0];
    expect(run.trials).toHaveLength(9);
    expect(run.trials.map((t) => t.v)).toEqual(plan.map((t) => (t.stim.t === "adjust" ? t.stim.start + 1 : 0)));
    expect(run.summary.series?.asc).toHaveLength(4);
    expect(run.summary.series?.desc).toHaveLength(4);
  });
});
