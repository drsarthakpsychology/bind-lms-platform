// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ClinicOpdAvailability } from "@/lib/app-api/contract";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined, push: () => undefined }) }));
vi.mock("@/lib/auth/actions", () => ({ logout: async () => undefined }));

import { MUST_FILL, OpdMustFill, missingLine } from "./opd-must-fill";

const a: ClinicOpdAvailability = { shift: null, durationKey: null, durationWeeks: null, away: [], blocked: [], canEdit: true, canEditDetails: true, editableFrom: "2026-12-22", openDates: ["2026-12-22", "2026-12-23"] };
const ok = async () => ({ ok: true as const, data: null });

describe("OPD preferences pop-up (website)", () => {
  it("covers the page with the one OPD form, says what is missing, and has no close button", () => {
    render(<OpdMustFill a={a} missing={["shift"]} actions={{ save: ok }} />);
    const d = screen.getByRole("dialog", { name: MUST_FILL.title });
    expect(d.getAttribute("aria-modal")).toBe("true");
    expect(screen.getByText(/Still needed: morning or evening\./)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /close|later|skip/i })).toBeNull();
    expect(screen.getByRole("button", { name: MUST_FILL.signOut })).toBeTruthy();
    expect(screen.getByTestId("opd-form-steps").getAttribute("data-step")).toBe("time");
    expect(screen.getByTestId("opd-form-step-line").textContent).toBe("Step 1 of 3");
  });
  it("Escape does not close it", () => {
    render(<OpdMustFill a={a} missing={["shift"]} actions={{ save: ok }} />);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeNull();
  });
  it("Next without an answer says what to fill and stays on the step", () => {
    const save = vi.fn(ok);
    render(<OpdMustFill a={a} missing={["shift"]} actions={{ save }} />);
    fireEvent.click(screen.getByTestId("opd-form-next"));
    expect(screen.getByTestId("opd-form-gap").textContent).toBe("Choose morning or evening.");
    fireEvent.click(screen.getByRole("radio", { name: "Morning" }));
    fireEvent.click(screen.getByTestId("opd-form-next"));
    expect(screen.getByTestId("opd-form-steps").getAttribute("data-step")).toBe("dates");
    fireEvent.click(screen.getByTestId("opd-form-next"));
    expect(screen.getByTestId("opd-form-gap").textContent).toBe("Mark the dates you cannot come, or tick I can come on all OPD days.");
    expect(save).not.toHaveBeenCalled();
  });
  it("Problem filling this? sends the admin a private note with what the student wrote", async () => {
    const tell = vi.fn(async () => ({ error: null }));
    render(<OpdMustFill a={a} missing={["shift"]} actions={{ save: ok, tellAdmin: tell }} />);
    fireEvent.click(screen.getByText("Problem filling this? Tell the admin"));
    fireEvent.change(screen.getByLabelText("What went wrong?"), { target: { value: "The calendar does not open" } });
    fireEvent.click(screen.getByText("Send to the admin"));
    expect(await screen.findByText("Sent. The admin replies in Doubts.")).toBeTruthy();
    expect(tell).toHaveBeenCalledWith("The calendar does not open");
  });
  it("never asks the internship length", () => {
    render(<OpdMustFill a={a} missing={["shift"]} actions={{ save: ok }} />);
    expect(screen.queryByText(/internship/i)).toBeNull();
  });
  it("goes away the moment Submit is done", async () => {
    const save = vi.fn(ok);
    render(<OpdMustFill a={a} missing={["shift"]} actions={{ save }} />);
    fireEvent.click(screen.getByRole("radio", { name: "Morning" }));
    fireEvent.click(screen.getByTestId("opd-form-next"));
    fireEvent.click(screen.getByRole("checkbox", { name: "I can come on all OPD days" }));
    fireEvent.click(screen.getByTestId("opd-form-next"));
    fireEvent.click(screen.getByTestId("opd-form-submit"));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ shift: "morning", away: [] }));
  });
  it("missing words have no dashes", () => {
    expect(missingLine(["durationWeeks"])).toBe("Still needed: how many weeks your internship is.");
    expect(missingLine([])).toBeNull();
  });
});
