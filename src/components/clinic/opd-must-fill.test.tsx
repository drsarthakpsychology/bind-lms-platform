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
    render(<OpdMustFill a={a} missing={["durationKey", "shift"]} save={async () => ({ ok: true, data: null })} />);
    const d = screen.getByRole("dialog", { name: MUST_FILL.title });
    expect(d.getAttribute("aria-modal")).toBe("true");
    expect(screen.getByText(/Still needed: how long your internship is and which time suits you\./)).toBeTruthy();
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
    render(<OpdMustFill a={a} missing={["durationKey", "shift"]} save={save} />);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Choose how long your internship is.")).toBeTruthy();
    expect(save).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeNull();
  });
  it("goes away the moment the save is done", async () => {
    const save = vi.fn(async () => ({ ok: true as const, data: null }));
    render(<OpdMustFill a={a} missing={["durationKey", "shift"]} save={save} />);
    fireEvent.click(screen.getByRole("button", { name: "2 months" }));
    fireEvent.click(screen.getByRole("button", { name: "Morning" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ durationKey: "2m", shift: "morning" }));
  });
  it("missing words have no dashes", () => {
    expect(missingLine(["durationWeeks"])).toBe("Still needed: how many weeks your internship is.");
    expect(missingLine([])).toBeNull();
  });
});
