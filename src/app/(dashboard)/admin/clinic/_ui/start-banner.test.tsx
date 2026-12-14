// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ClinicSession, ClinicTracking } from "@/lib/clinic/types";
import { instant } from "@/lib/clinic/time";
import { StartBanner } from "./start-banner";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh, push: vi.fn() }) }));

const TODAY = "2026-12-14";
const tracking = (o: Partial<ClinicTracking> = {}): ClinicTracking => ({ ready: true, state: "not_started", startedAt: null, stoppedAt: null, line: "Not started", onTimeUntil: null, canStart: true, ...o });
const session = (o: Partial<ClinicSession> = {}): ClinicSession => ({ id: "s1", cohortIds: ["c"], date: TODAY, start: "10:00", end: "13:00", kind: "class", title: "Case formulation", place: null, onlineLink: null, compulsory: true, status: "scheduled", origin: "one_off", note: null, movedFrom: null, batch: null, slotId: null, tracking: tracking(), ...o });
const ok = { ok: true as const, data: {} as never };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
  vi.setSystemTime(instant(TODAY, "10:30"));
  refresh.mockClear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("the Clinic banner on the website", () => {
  it("shows the line and Start tracking for a session that started and is not tracked", async () => {
    const track = vi.fn(async () => ok);
    render(<StartBanner sessions={[session()]} today={TODAY} canWrite track={track} q="?cohort=c" />);
    expect(screen.getByText("Session started. Attendance is not being tracked yet.")).toBeTruthy();
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: /Start tracking/ })));
    expect(track).toHaveBeenCalledWith("s1", { action: "start" });
    expect(screen.getByRole("link", { name: "Open the session" }).getAttribute("href")).toBe("/admin/clinic/session/s1?cohort=c");
  });

  it("is not there before the start, after the end, once tracked, when cancelled, or before the database step", () => {
    const sessions = [
      session({ id: "later", start: "11:00", end: "12:00" }),
      session({ id: "over", start: "08:00", end: "10:00" }),
      session({ id: "going", tracking: tracking({ state: "tracking", startedAt: "2026-12-14T04:31:00Z" }) }),
      session({ id: "off", status: "cancelled" }),
      session({ id: "old", tracking: tracking({ ready: false, state: "legacy" }) }),
      session({ id: "none", tracking: undefined }),
    ];
    render(<StartBanner sessions={sessions} today={TODAY} canWrite track={vi.fn()} q="" />);
    expect(screen.queryByTestId("clinic-start-banner")).toBeNull();
  });

  it("shows itself when the clock reaches the planned start", () => {
    vi.setSystemTime(instant(TODAY, "09:59"));
    render(<StartBanner sessions={[session()]} today={TODAY} canWrite track={vi.fn()} q="" />);
    expect(screen.queryByTestId("clinic-start-banner")).toBeNull();
    act(() => void vi.advanceTimersByTime(60_000));
    expect(screen.getByTestId("clinic-start-banner")).toBeTruthy();
  });

  it("a View Admin sees it but has no Start button", () => {
    render(<StartBanner sessions={[session()]} today={TODAY} canWrite={false} track={vi.fn()} q="" />);
    expect(screen.queryByRole("button", { name: /Start tracking/ })).toBeNull();
    expect(screen.getByText("Ask a Super Admin to press Start tracking.")).toBeTruthy();
  });
});
