// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ClinicOpdAvailability } from "@/lib/app-api/contract";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined, push: () => undefined }) }));
vi.mock("@/lib/auth/actions", () => ({ logout: async () => undefined }));

import { MUST_FILL, OpdMustFill, missingLine } from "./opd-must-fill";

const a: ClinicOpdAvailability = { shift: null, durationKey: null, durationWeeks: null, away: [], blocked: [], canEdit: true, canEditDetails: true, editableFrom: "2026-12-22", openDates: ["2026-12-22", "2026-12-23"] };

describe("OPD preferences pop-up (website)", () => {
  it("covers the page with the student's own form, says what is missing, and has no close button", () => {
    render(<OpdMustFill a={a} missing={["shift"]} save={async () => ({ ok: true, data: null })} />);
    const d = screen.getByRole("dialog", { name: MUST_FILL.title });
    expect(d.getAttribute("aria-modal")).toBe("true");
    expect(screen.getByText(/Still needed: morning or evening\./)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /close|later|skip/i })).toBeNull();
    expect(screen.getByRole("button", { name: MUST_FILL.signOut })).toBeTruthy();
  });
  it("Escape does not close it", () => {
    render(<OpdMustFill a={a} missing={["shift"]} save={async () => ({ ok: true, data: null })} />);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeNull();
  });
  it("a save without everything says what to fill and stays open", async () => {
    const save = vi.fn(async () => ({ ok: true as const, data: null }));
    render(<OpdMustFill a={a} missing={["shift"]} save={save} />);
    // Save stays off with plain lines saying what is missing: dates (or the tick) and the time.
    expect((screen.getByRole("button", { name: "Save" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByTestId("avail-gaps").textContent).toBe("Mark the dates you cannot come, or tick I can come on all OPD days. Choose morning or evening.");
    fireEvent.click(screen.getByRole("checkbox", { name: "I can come on all OPD days" }));
    expect(screen.getByTestId("avail-gaps").textContent).toBe("Choose morning or evening.");
    expect(save).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeNull();
  });
  it("order on one page: dates first, then the tick, then morning or evening, then Save and the tell the admin link", () => {
    render(<OpdMustFill a={a} missing={["shift"]} save={async () => ({ ok: true, data: null })} tellAdmin={async () => ({ error: null })} />);
    const html = screen.getByTestId("opd-must-fill").innerHTML;
    const at = (id: string) => html.indexOf(`data-testid="${id}"`);
    expect(at("avail-sec-away")).toBeLessThan(at("avail-all-days"));
    expect(at("avail-all-days")).toBeLessThan(at("avail-sec-time"));
    expect(at("avail-sec-time")).toBeLessThan(at("avail-save"));
    expect(at("avail-save")).toBeLessThan(at("opd-tell-admin"));
  });
  it("Problem filling this? sends the admin a private note with what the student wrote", async () => {
    const tell = vi.fn(async () => ({ error: null }));
    render(<OpdMustFill a={a} missing={["shift"]} save={async () => ({ ok: true, data: null })} tellAdmin={tell} />);
    fireEvent.click(screen.getByText("Problem filling this? Tell the admin"));
    fireEvent.change(screen.getByLabelText("What went wrong?"), { target: { value: "The calendar does not open" } });
    fireEvent.click(screen.getByText("Send to the admin"));
    expect(await screen.findByText("Sent. The admin replies in Doubts.")).toBeTruthy();
    expect(tell).toHaveBeenCalledWith("The calendar does not open");
  });
  it("never asks the internship length", () => {
    render(<OpdMustFill a={a} missing={["shift"]} save={async () => ({ ok: true, data: null })} />);
    expect(screen.queryByText(/internship/i)).toBeNull();
    expect(screen.queryByRole("button", { name: "2 months" })).toBeNull();
  });
  it("goes away the moment the save is done", async () => {
    const save = vi.fn(async () => ({ ok: true as const, data: null }));
    render(<OpdMustFill a={a} missing={["shift"]} save={save} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "I can come on all OPD days" }));
    fireEvent.click(screen.getByRole("button", { name: "Morning" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ shift: "morning" }));
    expect(save.mock.calls[0]).not.toEqual([expect.objectContaining({ durationKey: expect.anything() })]);
  });
  it("missing words have no dashes", () => {
    expect(missingLine(["durationWeeks"])).toBe("Still needed: how many weeks your internship is.");
    expect(missingLine([])).toBeNull();
  });
});
