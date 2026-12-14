// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ClinicSession } from "@/lib/clinic/types";
import { WeekSessions } from "./timetable";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));
vi.mock("@/lib/haptics", () => ({ haptic: () => undefined }));

const session = (o: Partial<ClinicSession> = {}): ClinicSession => ({ id: "s1", cohortIds: ["c"], date: "2026-12-15", start: "09:00", end: "11:00", kind: "class", title: "DAY 1", place: null, onlineLink: null, compulsory: true, status: "scheduled", origin: "timetable", note: null, movedFrom: null, batch: null, slotId: null, ...o });
const ok = <T,>(data: T) => ({ ok: true as const, data });

afterEach(() => vi.restoreAllMocks());

describe("Cancel session asks first (website)", () => {
  it("nothing is sent on the first click; Yes cancels, Keep it does not", async () => {
    const patchSession = vi.fn(async () => ok(session({ status: "cancelled" })));
    const actions = { saveSlot: vi.fn(), deleteSlot: vi.fn(), apply: vi.fn(), addSession: vi.fn(), patchSession, saveNote: vi.fn() };
    render(<WeekSessions cohortId="c" from="2026-12-14" sessions={[session()]} notes={[]} actions={actions as never} canWrite weekHref="/x?from=" />);
    fireEvent.click(screen.getByRole("button", { name: "Cancel session" }));
    expect(patchSession).not.toHaveBeenCalled();
    expect(screen.getByText(/Cancel DAY 1 on .*Students get a notification\./)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Keep it" }));
    expect(screen.getByRole("button", { name: "Cancel session" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cancel session" }));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Yes, cancel it" }));
    });
    expect(patchSession).toHaveBeenCalledTimes(1);
    expect(patchSession).toHaveBeenCalledWith("s1", { status: "cancelled", notify: true });
  });

  it("Restore needs no confirm", async () => {
    const patchSession = vi.fn(async () => ok(session()));
    const actions = { saveSlot: vi.fn(), deleteSlot: vi.fn(), apply: vi.fn(), addSession: vi.fn(), patchSession, saveNote: vi.fn() };
    render(<WeekSessions cohortId="c" from="2026-12-14" sessions={[session({ status: "cancelled" })]} notes={[]} actions={actions as never} canWrite weekHref="/x?from=" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Restore session" }));
    });
    expect(patchSession).toHaveBeenCalledWith("s1", { status: "scheduled", notify: true });
  });
});
