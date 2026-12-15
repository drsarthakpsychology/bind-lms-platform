import { act, fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";
import { AccessibilityInfo, Platform } from "react-native";

import { changePause, changeRow, freshSquares, spanNext, spanPause, spanRow } from "@/lab/practical/engine";
import { ChangeTask, SpanTask } from "@/lab/practical/memory";
import type { Planned, PracticalSpec, TrialRow } from "@/lab/practical/types";
import { render } from "./utils";

/** The website's digit span and change detection practicals, on the phone: same rows, same stop rule. */

const digits = (c: "forward" | "backward", len: number, p = false, start = 1): Planned => ({ c, b: len, p, stim: { t: "digits", digits: Array.from({ length: len }, (_, k) => (start + k) % 10), backward: c === "backward", onMs: 750, offMs: 250 }, answer: "", pads: [], fore: 600 });

const SPAN_PLAN: Planned[] = [digits("forward", 3, true), digits("forward", 3), digits("forward", 3, false, 4), digits("forward", 4), digits("forward", 4, false, 5), digits("backward", 2, true), digits("backward", 2), digits("backward", 2, false, 3), digits("backward", 3), digits("backward", 3, false, 2)];

const squares = (size: number, changed: boolean, p = false): Planned => ({
  c: `n${size}`,
  b: size,
  p,
  stim: { t: "squares", cells: Array.from({ length: size }, (_, k) => k * 2), colours: ["#d32f2f", "#1976d2", "#388e3c", "#fbc02d"].slice(0, size), names: ["red", "blue", "green", "yellow"].slice(0, size), changed, changeAt: 0, newColour: "#795548", newName: "brown", studyMs: 500, blankMs: 900 },
  answer: changed ? "changed" : "same",
  pads: ["same", "changed"],
  fore: 500,
});

const spec = (kind: "span" | "change", plan: Planned[]) => ({ id: kind === "span" ? "digit-span" : "change-detection", title: kind === "span" ? "Digit span" : "Spot the change", kind, plans: { default: { seed: 1, plan } } }) as unknown as PracticalSpec;

const wait = async (ms: number) =>
  act(async () => {
    jest.advanceTimersByTime(ms);
  });

describe("digit span rules on the phone", () => {
  it("stops a part after both tries at one length are wrong, and checks reversed answers", () => {
    const rows: TrialRow[] = [];
    rows.push(spanRow(SPAN_PLAN[1]!, "000"));
    expect(spanNext(SPAN_PLAN, rows, 1)).toBe(2);
    rows.push(spanRow(SPAN_PLAN[2]!, "999"));
    // Both tries at 3 wrong: on to the backwards practice.
    expect(spanNext(SPAN_PLAN, rows, 2)).toBe(5);
    expect(spanRow(SPAN_PLAN[6]!, "2 1")).toMatchObject({ ok: true, s: "12", r: "21" });
    expect(spanPause(SPAN_PLAN, 0)?.title).toBe("Part 1: forwards");
    expect(spanPause(SPAN_PLAN, 1)?.title).toBe("Practice over");
    expect(spanPause(SPAN_PLAN, 5)?.title).toBe("Part 2: backwards");
    expect(spanPause(SPAN_PLAN, 2)).toBeNull();
  });

  it("change rows and pauses match the website, and a fresh display keeps its colours and size", () => {
    expect(changeRow(squares(2, true), "changed")).toEqual({ c: "n2", b: 2, ok: true, s: "change", r: "changed" });
    expect(changeRow(squares(4, false, true), "changed")).toEqual({ c: "n4", b: 4, ok: false, s: "same", r: "changed", p: true });
    const plan = [squares(2, true, true), squares(4, false)];
    expect(changePause(plan, 0)?.title).toBe("Practice first");
    expect(changePause(plan, 1)?.title).toBe("Practice over");
    const f = freshSquares(squares(4, true).stim);
    expect(f.t === "squares" && [f.cells.length, [...f.colours].sort().join()]).toEqual([4, ["#d32f2f", "#1976d2", "#388e3c", "#fbc02d"].sort().join()]);
  });
});

describe("the tasks on screen", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("digit span: shows the digits, takes a typed answer and says if it was right", async () => {
    const plan = SPAN_PLAN.slice(0, 2);
    const onFinish = jest.fn();
    await render(<SpanTask spec={spec("span", plan)} plan={plan} untimed={false} onFinish={onFinish} onClose={() => undefined} />);
    await fireEvent.press(screen.getByTestId("lab-p-go"));
    await wait(600);
    expect(screen.getByText("1")).toBeTruthy();
    for (let k = 0; k < 3; k++) {
      await wait(750);
      await wait(250);
    }
    await fireEvent.changeText(screen.getByTestId("lab-p-digits"), "1 2 3");
    await fireEvent.press(screen.getByTestId("lab-p-check"));
    expect(screen.getByText("Right.")).toBeTruthy();
    await wait(1100);
    // Practice over: the pause screen.
    expect(screen.getByText("Practice over")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("lab-p-go"));
    await wait(600);
    for (let k = 0; k < 3; k++) {
      await wait(750);
      await wait(250);
    }
    await fireEvent.changeText(screen.getByTestId("lab-p-digits"), "999");
    await fireEvent.press(screen.getByTestId("lab-p-check"));
    expect(screen.getByText("Not quite. It was 1 2 3.")).toBeTruthy();
    await wait(1100);
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0][0]).toEqual([
      { c: "forward", b: 3, p: true, ok: true, s: "123", r: "123" },
      { c: "forward", b: 3, ok: false, s: "123", r: "999" },
    ]);
  });

  it("change detection: no answer before the second display; the answer is recorded", async () => {
    const plan = [squares(2, true, true), squares(4, false)];
    const onFinish = jest.fn();
    await render(<ChangeTask spec={spec("change", plan)} plan={plan} untimed={false} onFinish={onFinish} onClose={() => undefined} />);
    await fireEvent.press(screen.getByTestId("lab-p-go"));
    await wait(500);
    expect(screen.getByTestId("lab-squares-study")).toBeTruthy();
    await fireEvent(screen.getByTestId("lab-pad-changed"), "pressIn");
    await wait(500);
    await wait(900);
    expect(screen.getByTestId("lab-squares-test")).toBeTruthy();
    await fireEvent(screen.getByTestId("lab-pad-changed"), "pressIn");
    expect(screen.getByText("Right.")).toBeTruthy();
    await wait(900);
    await fireEvent.press(screen.getByTestId("lab-p-go"));
    await wait(500);
    await wait(500);
    await wait(900);
    await fireEvent(screen.getByTestId("lab-pad-same"), "pressIn");
    await wait(300);
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0][0]).toEqual([
      { c: "n2", b: 2, p: true, ok: true, s: "change", r: "changed" },
      { c: "n4", b: 4, ok: true, s: "same", r: "same" },
    ]);
  });

  it("untimed on iPhone: each digit is announced", async () => {
    const os = Platform.OS;
    Object.defineProperty(Platform, "OS", { value: "ios", configurable: true });
    const say = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
    try {
      const plan = SPAN_PLAN.slice(0, 2);
      await render(<SpanTask spec={spec("span", plan)} plan={plan} untimed onFinish={jest.fn()} onClose={() => undefined} />);
      await fireEvent.press(screen.getByTestId("lab-p-go"));
      await fireEvent.press(screen.getByTestId("lab-p-digit"));
      expect(say).toHaveBeenLastCalledWith("1, digit 1 of 3");
      await fireEvent.press(screen.getByTestId("lab-p-digit"));
      expect(say).toHaveBeenLastCalledWith("2, digit 2 of 3");
    } finally {
      Object.defineProperty(Platform, "OS", { value: os, configurable: true });
      say.mockRestore();
    }
  });

  it("untimed on iPhone: each colour list is announced", async () => {
    const os = Platform.OS;
    Object.defineProperty(Platform, "OS", { value: "ios", configurable: true });
    const say = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
    try {
      const cd = [squares(2, true, true)];
      await render(<ChangeTask spec={spec("change", cd)} plan={cd} untimed onFinish={jest.fn()} onClose={() => undefined} />);
      await fireEvent.press(screen.getByTestId("lab-p-go"));
      await wait(500);
      expect(say).toHaveBeenLastCalledWith("2 squares: red, blue.");
      await fireEvent.press(screen.getByTestId("lab-p-ready"));
      await wait(900);
      expect(say).toHaveBeenLastCalledWith("Now: brown, blue.");
    } finally {
      Object.defineProperty(Platform, "OS", { value: os, configurable: true });
      say.mockRestore();
    }
  });
});
