// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stroop } from "@/lib/lab/practicals/stroop";
import { ReportStage } from "./report-stage";

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe("the lab report", () => {
  const summary = stroop.summarise(stroop.sampleRows(1), "sample");

  it("is written one section at a time, with the numbers where they are needed", () => {
    const onChecked = vi.fn();
    render(<ReportStage title="Stroop" practical={stroop} summary={summary} onChecked={onChecked} />);
    expect(screen.getAllByRole("textbox")).toHaveLength(1);
    expect(screen.queryByText("Your numbers")).toBeNull();
    fireEvent.change(screen.getByLabelText("Aim"), { target: { value: "My aim" } });
    fireEvent.click(screen.getByRole("button", { name: "Next: Method" }));
    fireEvent.click(screen.getByRole("button", { name: "Next: Results" }));
    expect(screen.getByText("Your numbers")).toBeInTheDocument();
    expect(screen.getByText("The results name the statistic")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next: Discussion" }));
    fireEvent.click(screen.getByRole("button", { name: "Check my report" }));
    expect(onChecked).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/of 7 met/)).toBeInTheDocument();
    // What was written is still there, and any section opens in one press.
    fireEvent.click(screen.getByRole("button", { name: /^Aim/ }));
    expect(screen.getByLabelText("Aim")).toHaveValue("My aim");
  });
});
