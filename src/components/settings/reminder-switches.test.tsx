// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ReminderPrefs } from "@/lib/app-api/contract";

type Answer = { ok: true; prefs: ReminderPrefs; synced: boolean } | { ok: false; error: string };
const pending: ((a: Answer) => void)[] = [];
vi.mock("@/app/(dashboard)/settings/reminder-actions", () => ({
  saveReminders: vi.fn(() => new Promise<Answer>((r) => pending.push(r))),
}));

import { ReminderSwitches } from "./reminder-switches";

const prefs: ReminderPrefs = { opdDay: true, sessionSoon: true, scanOut: true, caseLog: true, leaveLow: true };
const sw = (name: string) => screen.getByRole("switch", { name: new RegExp(name) });

describe("reminder switches answer on the tap", () => {
  it("a switch flips at once, stays flipped when saved, and flips back with words when the save fails", async () => {
    render(<ReminderSwitches initial={prefs} />);
    await act(async () => fireEvent.click(sw("OPD day")));
    expect(sw("OPD day").getAttribute("aria-checked")).toBe("false");
    await act(async () => pending.shift()!({ ok: true, prefs: { ...prefs, opdDay: false }, synced: true }));
    expect(sw("OPD day").getAttribute("aria-checked")).toBe("false");

    await act(async () => fireEvent.click(sw("Send your cases")));
    expect(sw("Send your cases").getAttribute("aria-checked")).toBe("false");
    await act(async () => pending.shift()!({ ok: false, error: "Too many changes. Wait a minute." }));
    expect(sw("Send your cases").getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe("Too many changes. Wait a minute.");
    // The earlier, saved change is untouched by the failed one.
    expect(sw("OPD day").getAttribute("aria-checked")).toBe("false");
  });
});
