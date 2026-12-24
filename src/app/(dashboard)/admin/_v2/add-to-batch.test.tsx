// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const add = vi.fn();
vi.mock("../cohorts/actions", () => ({ addPeopleToCohort: (...a: unknown[]) => add(...a) }));
import { AddToBatch } from "./add-to-batch";

const cohorts = [{ id: "c1", name: "Cohort 1" }, { id: "c2", name: "Cohort 2" }];
const show = (n: number, onDone = vi.fn()) => {
  render(<AddToBatch open onOpenChange={vi.fn()} onDone={onDone} cohorts={cohorts} people={Array.from({ length: n }, (_, i) => ({ email: `s${i}@example.com` }))} />);
  return onDone;
};
const press = () => fireEvent.click(screen.getByRole("button", { name: /^Add \d+ student/ }));

describe("add ticked students to a batch", () => {
  beforeEach(() => add.mockReset());

  it("asks for a batch before saving", () => {
    show(2);
    press();
    expect(screen.getByRole("alert")).toHaveTextContent("Pick a batch first.");
    expect(add).not.toHaveBeenCalled();
  });
  it("sends no email, and puts them on the OPD list only when ticked", async () => {
    add.mockResolvedValue({ error: null, rows: [], invalid: [], opd: "on" });
    const done = show(2);
    fireEvent.change(screen.getByLabelText("Batch"), { target: { value: "c2" } });
    fireEvent.click(screen.getByLabelText("Also put them on the OPD list"));
    press();
    await waitFor(() => expect(done).toHaveBeenCalled());
    expect(add).toHaveBeenCalledExactlyOnceWith("c2", "s0@example.com\ns1@example.com", { sendEmail: false, scope: "full", opd: true });
  });
  it("splits more than 300 and stops with words when one part fails", async () => {
    add.mockResolvedValueOnce({ error: null, rows: [{ email: "a", outcome: "added", mailed: false }], invalid: [] }).mockResolvedValueOnce({ error: "No.", rows: [], invalid: [] });
    const done = show(301);
    fireEvent.change(screen.getByLabelText("Batch"), { target: { value: "c1" } });
    press();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("No. 1 are done"));
    expect(add).toHaveBeenCalledTimes(2);
    expect(done).not.toHaveBeenCalled();
  });
});
