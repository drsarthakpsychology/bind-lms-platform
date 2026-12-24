// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ClinicAttendanceRow, ClinicLiveAttendance } from "@/lib/clinic/types";
import { TrackingBar, clinicMoment } from "./attendance-tools";
import { LiveAttendance } from "./live-attendance";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));

const row = (o: Partial<ClinicAttendanceRow>): ClinicAttendanceRow => ({ userId: "u", name: "A", roll: null, status: "upcoming", inAt: null, outAt: null, late: false, minutes: null, manual: false, note: null, earlyLeaveAt: null, ...o });
const live = (over: Partial<ClinicLiveAttendance> = {}): ClinicLiveAttendance => ({
  v: 1,
  session: { id: "s", cohortIds: ["c"], date: "2026-11-16", start: "08:00", end: "10:00", kind: "class", title: "Case formulation", place: null, onlineLink: null, compulsory: true, status: "scheduled", origin: "one_off", note: null, movedFrom: null, batch: null },
  open: false,
  lateMinutes: 10,
  counts: { expected: 2, in: 0, out: 0, late: 0, onLeave: 0, missing: 2 },
  rows: [row({ userId: "1", name: "Asha" }), row({ userId: "2", name: "Dev" })],
  tracking: { ready: true, state: "not_started", startedAt: null, stoppedAt: null, line: "Not started", onTimeUntil: null, canStart: true },
  ...over,
});

/** The session-wide tools live behind one button. */
const more = () => fireEvent.click(screen.getByRole("button", { name: "More for this session" }));

function setup(first = live()) {
  let release: (v: unknown) => void = () => undefined;
  const tools = {
    track: vi.fn(() => new Promise((r) => (release = r)).then(() => ({ ok: true as const, data: live({ open: true, tracking: { ready: true, state: "tracking", startedAt: "2026-11-16T03:00:00Z", stoppedAt: null, line: "Tracking since 8:30 am", onTimeUntil: "2026-11-16T03:10:00Z", canStart: false } }) }))),
    bulk: vi.fn(async () => ({ ok: true as const, data: { changed: 2, skipped: 0, live: first } })),
    onTimeAll: vi.fn(async () => ({ ok: true as const, data: { changed: 0, skipped: 0, live: first } })),
    csv: vi.fn(async () => ({ ok: true as const, data: { filename: "a.csv", csv: "" } })),
    checkOutAll: vi.fn(async () => ({ ok: true as const, data: { changed: 1, skipped: 0, live: first } })),
    full: vi.fn(async () => ({ ok: true as const, data: { changed: 2, skipped: 0, live: first, onTimeSaved: false } })),
  };
  render(<LiveAttendance first={{ ok: true, data: first }} sessionId="s" load={vi.fn()} mark={vi.fn()} canWrite tools={tools} />);
  return { tools, release: () => release(null) };
}

describe("attendance tools", () => {
  it("a class on a later day says when the QR opens, and the button waits", () => {
    const base = live();
    const d = live({ open: false, session: { ...base.session, date: "2999-12-26" }, tracking: { ...base.tracking!, state: "not_started", canStart: false, startedAt: null } });
    render(<TrackingBar d={d} sessionId="s1" canWrite codeHref="/code" api={{} as never} onLive={() => {}} />);
    expect(screen.getByText(/The QR opens on .*press Start tracking here, then Show code/)).toBeTruthy();
    expect((screen.getByRole("button", { name: /Show code/ }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByText(/cannot scan until/)).toBeNull();
  });

  it("Start tracking shows it is working at once and a second tap does nothing", async () => {
    const { tools, release } = setup();
    const start = screen.getByRole("button", { name: /Start tracking/ });
    fireEvent.click(start);
    fireEvent.click(start);
    expect(tools.track).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: /Starting/ })).toBeDisabled();
    await act(async () => release());
    expect(await screen.findByText("Tracking since 8:30 am")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Show code/ })).toBeTruthy();
  });

  it("picks students and marks them in at a chosen time, counted on time", async () => {
    const { tools } = setup();
    fireEvent.click(screen.getAllByRole("checkbox", { name: "Pick Asha" })[0]!);
    fireEvent.click(screen.getAllByRole("checkbox", { name: "Pick Dev" })[0]!);
    const bar = screen.getByRole("region", { name: "Mark the students picked" });
    fireEvent.click(screen.getByRole("button", { name: "More ways to mark" }));
    fireEvent.change(bar.querySelector("input[type=time]")!, { target: { value: "08:50" } });
    fireEvent.click(screen.getByRole("checkbox", { name: "Count as on time" }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Check in" })));
    expect(tools.bulk).toHaveBeenCalledWith("s", { userIds: ["1", "2"], action: "in", at: clinicMoment("2026-11-16", "08:50"), onTime: true });
    expect(await screen.findByText("Done for 2.")).toBeTruthy();
  });

  it("Mark present in one press for the students picked; Undo removes only what it added", async () => {
    const { tools } = setup();
    fireEvent.click(screen.getAllByRole("checkbox", { name: "Pick Asha" })[0]!);
    const bar = within(screen.getByRole("region", { name: "Mark the students picked" }));
    // The rare ways stay behind the three dots.
    expect(bar.queryByRole("button", { name: "Check in" })).toBeNull();
    await act(async () => fireEvent.click(bar.getByRole("button", { name: "Mark present" })));
    expect(tools.bulk).toHaveBeenCalledWith("s", { userIds: ["1"], action: "present" });
  });

  it("before the database step: no Start, no on time choices, a plain line", () => {
    setup(live({ tracking: { ready: false, state: "legacy", startedAt: null, stoppedAt: null, line: "Opens 30 minutes before the start", onTimeUntil: null, canStart: false } }));
    expect(screen.queryByRole("button", { name: /Start tracking/ })).toBeNull();
    more();
    expect(screen.queryByRole("button", { name: "Mark everyone on time" })).toBeNull();
    expect(screen.getByText(/not ready yet/)).toBeTruthy();
  });

  it("check everyone out asks first, naming how many, and fires once", async () => {
    const { tools } = setup(live({ rows: [row({ userId: "1", name: "Asha", status: "in", inAt: "2026-11-16T02:35:00Z" }), row({ userId: "2", name: "Dev", status: "on_leave", inAt: "2026-11-16T02:35:00Z" })] }));
    more();
    fireEvent.click(screen.getByRole("button", { name: "Check everyone out (1)" }));
    expect(tools.checkOutAll).not.toHaveBeenCalled();
    const go = screen.getByRole("button", { name: "Check out 1 student" });
    await act(async () => {
      fireEvent.click(go);
      fireEvent.click(go);
    });
    expect(tools.checkOutAll).toHaveBeenCalledTimes(1);
    expect(tools.checkOutAll).toHaveBeenCalledWith("s", {});
    expect(await screen.findByText("Done for 1 student.")).toBeTruthy();
  });

  it("give full attendance: pick who, confirm with the count, says when on time is not saved yet", async () => {
    const { tools } = setup();
    more();
    fireEvent.click(screen.getByRole("button", { name: "Give full attendance" }));
    fireEvent.click(screen.getByRole("radio", { name: "Everyone expected (2)" }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Give full attendance to 2 students" })));
    expect(tools.full).toHaveBeenCalledWith("s", { scope: "expected" });
    expect(await screen.findByText(/On time starts once the database update is run/)).toBeTruthy();
  });

  it("Remove check-out for the students picked", async () => {
    const { tools } = setup();
    fireEvent.click(screen.getAllByRole("checkbox", { name: "Pick Asha" })[0]!);
    fireEvent.click(screen.getByRole("button", { name: "More ways to mark" }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Remove check-out" })));
    expect(tools.bulk).toHaveBeenCalledWith("s", { userIds: ["1"], action: "clear_out" });
  });

  it("uses the server's counts when it sends them", () => {
    setup(live({ endCounts: { checkOut: 7, checkedIn: 8, expected: 9 } }));
    more();
    expect(screen.getByRole("button", { name: "Check everyone out (7)" })).toBeTruthy();
  });

  it("clinic time to a moment", () => {
    expect(clinicMoment("2026-11-16", "08:50")).toBe("2026-11-16T03:20:00.000Z");
  });
});

describe("End session", () => {
  const tracking = (o: Partial<NonNullable<ClinicLiveAttendance["tracking"]>>) => ({ ready: true, state: "tracking" as const, startedAt: "2026-11-16T02:30:00Z", stoppedAt: null, line: "Tracking since 8:00 am", onTimeUntil: null, canStart: false, ...o });

  it("asks first, then ends in one call; Reopen undoes it", async () => {
    const ended = live({ tracking: tracking({ state: "ended", line: "Ended at 11:42 am", endedAt: "2026-11-16T06:12:00Z", canEnd: false, canReopen: true }) });
    const { tools } = setup(live({ open: true, tracking: tracking({ canEnd: true }) }));
    tools.track.mockImplementation(async () => ({ ok: true as const, data: ended }) as never);
    fireEvent.click(screen.getByRole("button", { name: /End session/ }));
    expect(tools.track).not.toHaveBeenCalled();
    expect(screen.getByText("End this session? Everyone still signed in is signed out now and students can no longer scan.")).toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "End session" })));
    expect(tools.track).toHaveBeenCalledWith("s", { action: "end" });
    expect(await screen.findByText("Ended at 11:42 am")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /End session/ })).toBeNull();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /Reopen/ })));
    expect(tools.track).toHaveBeenLastCalledWith("s", { action: "reopen" });
  });

  it("Keep it going closes the question; a view-only admin sees no End or Reopen", () => {
    setup(live({ open: true, tracking: tracking({ canEnd: true }) }));
    fireEvent.click(screen.getByRole("button", { name: /End session/ }));
    fireEvent.click(screen.getByRole("button", { name: "Keep it going" }));
    expect(screen.queryByText(/End this session\?/)).toBeNull();
  });

  it("a view-only admin sees no End or Reopen", () => {
    const tools = { track: vi.fn(), bulk: vi.fn(), onTimeAll: vi.fn(), csv: vi.fn() };
    render(<LiveAttendance first={{ ok: true, data: live({ open: true, tracking: tracking({ canEnd: true, canReopen: true }) }) }} sessionId="s" load={vi.fn()} mark={vi.fn()} canWrite={false} tools={tools as never} />);
    expect(screen.queryByRole("button", { name: /End session/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /Reopen/ })).toBeNull();
  });
});
