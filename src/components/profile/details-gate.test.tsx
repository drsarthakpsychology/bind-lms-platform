// @vitest-environment jsdom
import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const submit = vi.fn(async (_d: unknown, _ok: boolean): Promise<{ error: string | null; errors?: Record<string, string> }> => ({ error: null }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/app/(dashboard)/details-actions", () => ({ submitMyDetails: (d: unknown, ok: boolean) => submit(d, ok) }));

import { checkDetails } from "@/lib/profile-details/fields";
import { DetailsGate } from "./details-gate";

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
  submit.mockClear();
});

const press = (name: string | RegExp) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));
const put = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

async function fill() {
  put(/^Full name/, "Asha Rao");
  put(/^State/, "Gujarat");
  await press("Next");
  put(/^City/, "Ahmedabad");
  put(/^Mobile/, "98765 43210");
  put(/^Highest qualification/, "Bachelor's degree");
  await press("Next");
  put(/^College or workplace/, "LD Arts College");
  await press("Next");
  fireEvent.click(screen.getByRole("radio", { name: "Student" }));
  await press("Check answers");
}

describe("DetailsGate", () => {
  it("says what is wrong on the screen it is on, with the server's own rules", async () => {
    render(<DetailsGate initial={{ full_name: "Ananya" }} />);
    await press("Next");
    expect(screen.getByLabelText(/^Full name/)).toHaveAccessibleDescription("Write your first and last name.");
    expect(screen.getByLabelText(/^State/)).toHaveAccessibleDescription("Pick your state.");
    expect(submit).not.toHaveBeenCalled();
  });

  it("sends the same eight answers, only after the tick, and the server's check passes them", async () => {
    render(<DetailsGate initial={{}} />);
    await fill();
    await press("Submit");
    expect(screen.getByRole("alert")).toHaveTextContent("Tick the box first.");
    expect(submit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("checkbox"));
    await press("Submit");
    const [sent, ok] = submit.mock.calls[0]!;
    expect(ok).toBe(true);
    expect(checkDetails(sent as never)).toEqual({ ok: true, value: { full_name: "Asha Rao", phone: "9876543210", city: "Ahmedabad", state: "Gujarat", country: "India", qualification: "Bachelor's degree", institution: "LD Arts College", occupation: "Student" } });
    expect(screen.getByText("Thank you")).toBeInTheDocument();
  });

  it("asks for the country only outside India", async () => {
    render(<DetailsGate initial={{ full_name: "Asha Rao", country: "India" }} />);
    put(/^State/, "Outside India");
    await press("Next");
    expect(screen.getByLabelText(/^Country \(/)).toHaveValue("");
  });

  it("keeps Tab inside the form, which cannot be closed", () => {
    render(<DetailsGate initial={{}} />);
    const dialog = screen.getByRole("dialog");
    const next = screen.getByRole("button", { name: "Next" });
    next.focus();
    fireEvent.keyDown(next, { key: "Tab" });
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).not.toBe(next);
  });
});
