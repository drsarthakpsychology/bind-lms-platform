import { fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";

import { OptionList } from "@/ds";
import { stepFromPick } from "@/practise/player/adapt";
import { optionOrder } from "@/study/option-order";
import { render } from "./utils";

const options = ["one", "two", "three", "four", "five"];
// A question id whose order really moves things.
const mix = ["q1", "q2", "q3", "q4"].find((k) => optionOrder(options, "", k)[0] !== 0)!;
const labels = () => screen.getAllByRole("radio").map((r) => String(r.props.accessibilityLabel));

describe("mixed options", () => {
  it("shows them mixed, the same each time, and hands back the original place", async () => {
    const onPick = jest.fn();
    await render(<OptionList options={options} mix={mix} picked={null} onPick={onPick} />);
    const want = optionOrder(options, "", mix).map((i) => options[i]);
    expect(labels()).toEqual(want);
    expect(want).not.toEqual(options);
    await fireEvent.press(screen.getByLabelText("four"));
    expect(onPick).toHaveBeenCalledWith(3);
  });

  it("marks the right words after checking", async () => {
    await render(<OptionList options={options} mix={mix} picked={0} checked answer={3} onPick={() => undefined} />);
    expect(screen.getByLabelText("four. Right answer")).toBeTruthy();
    expect(screen.getByLabelText("one. Your answer")).toBeTruthy();
  });

  it("a prep question keeps each option's own id, and another day mixes afresh", () => {
    const days = Array.from({ length: 8 }, (_, d) => stepFromPick("p1", "Which?", options, `2026-12-0${d + 1}:0`).options);
    for (const day of days) for (const o of day) expect(options[Number(o.id)]).toBe(o.text);
    expect(new Set(days.map((d) => d.map((o) => o.id).join())).size).toBeGreaterThan(5);
  });
});
