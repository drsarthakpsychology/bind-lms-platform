// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ClinicAttendanceRow, ClinicLiveAttendance, ClinicSession } from "@/lib/clinic/types";
import { OnTimeQuick } from "./live-attendance";
import { DayControl, NewSession, SessionActions, checkDraft, removeText, repeatLine, repeatTag, stopLine } from "./session-day";

const push = vi.fn();
const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh, push }) }));

/** Sessions are for one day picked on a calendar: the website's day control, New session, and the actions for a mistaken session. */
const session = (o: Partial<ClinicSession> = {}): ClinicSession => ({ id: "s1", cohortIds: ["c"], date: "2026-12-13", start: "09:00", end: "11:00", kind: "class", title: "DAY 1", place: null, onlineLink: null, compulsory: true, status: "scheduled", origin: "timetable", note: null, movedFrom: null, batch: null, slotId: "sl1", ...o });
const ok = <T,>(data: T) => ({ ok: true as const, data });

describe("words", () => {
  it("says one day or repeats weekly, and how a weekly session repeats", () => {
    expect(repeatTag(session())).toBe("Repeats weekly");
    expect(repeatTag(session({ slotId: null, origin: "one_off" }))).toBe("One day");
    // An older answer with no slotId: by where it came from.
    expect(repeatTag({ origin: "timetable" })).toBe("Repeats weekly");
    expect(repeatLine({ weekday: 0, validTo: "2027-02-28", active: true }, "2026-12-13")).toBe("Repeats every Sunday until 28 Feb");
    expect(repeatLine({ weekday: 0, validTo: "2026-12-12", active: true }, "2026-12-13")).toBe("Stopped. Last day 12 Dec");
    expect(repeatLine({ weekday: 0, validTo: null, active: true }, "2026-12-13")).toBe("Repeats every Sunday, no last day");
    expect(stopLine("DAY 1", { removed: 2, kept: 0 })).toBe("DAY 1 stops repeating. 2 sessions still to come are removed. Past sessions and every mark stay.");
    const d = { title: "DAY 3", date: "2026-12-20", start: "09:00", end: "11:00", kind: "class" as const, place: "", onlineLink: "", compulsory: true, repeat: true, until: "" };
    expect(checkDraft(d)).toBe("Pick the last day it repeats.");
    expect(checkDraft({ ...d, until: "2027-01-10" })).toBeNull();
  });
});

describe("remove wording", () => {
  it("never promises the session goes when it will stay as Cancelled, and says so after", async () => {
    expect(removeText("DAY 1.", "repeats")).toBe("DAY 1. Nobody has a mark on it. It stays in the list as Cancelled so it is not made again.");
    expect(removeText("DAY 1.", "open")).toContain("Students can scan for it right now");
    expect(removeText("DAY 1.", null)).toContain("It goes from every list");
    expect(removeText("DAY 1.", undefined)).toContain("it stays in the list as Cancelled instead");
    const api = { removeSession: vi.fn(async () => ok({ removed: false, cancelled: true, keptBecause: "repeats" as const, notified: 0 })), patchSession: vi.fn(), stopRepeating: vi.fn() };
    render(<SessionActions s={session()} removable removeKeeps="repeats" api={api as never} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove this session" }));
    expect(screen.getByText(/It stays in the list as Cancelled so it is not made again\./)).toBeTruthy();
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Yes, remove it" })));
    expect(screen.getByRole("status").textContent).toBe("Cancelled. It stays in the list as Cancelled so it is not made again.");
  });
});

describe("day control", () => {
  it("opens a picked day, shows Today when on another day, and links the days that have sessions", () => {
    push.mockClear();
    render(<DayControl date="2026-12-06" today="2026-12-13" days={["2026-12-06", "2026-12-13"]} base="/admin/clinic?cohort=c&date=" />);
    expect(screen.getAllByRole("link", { name: "Today" }).map((a) => a.getAttribute("href"))).toEqual(["/admin/clinic?cohort=c&date=2026-12-13", "/admin/clinic?cohort=c&date=2026-12-13"]);
    expect(screen.getByRole("navigation", { name: "Days with sessions" }).querySelectorAll("a")).toHaveLength(2);
    fireEvent.change(screen.getByLabelText("Day"), { target: { value: "2026-12-20" } });
    fireEvent.click(screen.getByRole("button", { name: "Show" }));
    expect(push).toHaveBeenCalledWith("/admin/clinic?cohort=c&date=2026-12-20");
  });
});

describe("New session", () => {
  it("sends ONE day with an overlap check; on a clash asks, then adds anyway without the check", async () => {
    const add = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, code: "conflict", reason: "overlap", error: "DAY 1, 9:00 to 11:00, is already on this day. Add anyway?" })
      .mockResolvedValueOnce(ok(session({ id: "new", slotId: null })));
    render(<NewSession cohortId="c" date="2026-12-13" add={add} startOpen />);
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "DAY 2" } });
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Save for this day" })));
    expect(add.mock.calls[0]![0]).toMatchObject({ cohortIds: ["c"], date: "2026-12-13", title: "DAY 2", checkOverlap: true });
    expect(add.mock.calls[0]![0].repeatUntil).toBeUndefined();
    expect(screen.getByText("DAY 1, 9:00 to 11:00, is already on this day. Add anyway?")).toBeTruthy();
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Add anyway" })));
    expect(add.mock.calls[1]![0].checkOverlap).toBeUndefined();
    expect(screen.getByRole("status").textContent).toContain("Added for Sunday 13 Dec");
  });

  it("repeats only when ticked, naming the weekday, and needs a last day", async () => {
    const add = vi.fn(async () => ok(session()));
    render(<NewSession cohortId="c" date="2026-12-13" add={add} startOpen />);
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Seminar" } });
    fireEvent.click(screen.getByLabelText("Repeat every week, every Sunday"));
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Save, every Sunday" })));
    expect(add).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe("Pick the last day it repeats.");
    fireEvent.change(screen.getByLabelText("Last Sunday"), { target: { value: "2027-02-28" } });
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Save, every Sunday" })));
    expect(add).toHaveBeenCalledTimes(1);
    expect((add.mock.calls[0] as unknown[])[0]).toMatchObject({ repeatUntil: "2027-02-28", date: "2026-12-13" });
  });
});

describe("Add next session", () => {
  it("opens the form filled from the last session: next title, a week later, same times, one day; chips change the date", async () => {
    const add = vi.fn<(b: Record<string, unknown>) => Promise<ReturnType<typeof ok<ClinicSession>>>>(async () => ok(session({ id: "new", slotId: null })));
    const last = session({ title: "DAY 2", date: "2026-12-13", start: "10:00", end: "13:00", place: "Room 2", slotId: null, origin: "one_off" });
    render(<NewSession cohortId="c" date="2026-12-14" today="2026-12-14" last={last} add={add} />);
    fireEvent.click(screen.getByRole("button", { name: "Add next session" }));
    expect((screen.getByLabelText("Title") as HTMLInputElement).value).toBe("DAY 3");
    expect((screen.getByLabelText("Date") as HTMLInputElement).value).toBe("2026-12-20");
    expect((screen.getByLabelText("Starts") as HTMLInputElement).value).toBe("10:00");
    expect((screen.getByLabelText("Ends") as HTMLInputElement).value).toBe("13:00");
    expect((screen.getByLabelText("Repeat every week, every Sunday") as HTMLInputElement).checked).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: /^Tomorrow/ }));
    expect((screen.getByLabelText("Date") as HTMLInputElement).value).toBe("2026-12-15");
    fireEvent.click(screen.getByRole("button", { name: /^Next Sunday/ }));
    expect((screen.getByLabelText("Date") as HTMLInputElement).value).toBe("2026-12-20");
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Save for this day" })));
    expect(add.mock.calls[0]![0]).toMatchObject({ title: "DAY 3", date: "2026-12-20", start: "10:00", end: "13:00", place: "Room 2", checkOverlap: true });
    expect(add.mock.calls[0]![0].repeatUntil).toBeUndefined();
  });

  it("no last session: no Add next session button", () => {
    render(<NewSession cohortId="c" date="2026-12-14" today="2026-12-14" add={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Add next session" })).toBeNull();
  });
});

describe("mistaken sessions", () => {
  const api = () => ({ removeSession: vi.fn(async () => ok({ removed: true as const, notified: 0 })), patchSession: vi.fn(async () => ok(session())), stopRepeating: vi.fn(async (_id: string, b: { dryRun?: boolean }) => ok({ dryRun: !!b.dryRun, removed: 3, kept: 1, endsOn: "2027-01-03" })) });

  it("Remove asks first, then removes once", async () => {
    const a = api();
    render(<SessionActions s={session({ slotId: null, origin: "one_off" })} removable api={a} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove this session" }));
    expect(a.removeSession).not.toHaveBeenCalled();
    const yes = screen.getByRole("button", { name: "Yes, remove it" });
    await act(async () => {
      fireEvent.click(yes);
      fireEvent.click(yes);
    });
    expect(a.removeSession).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Stop repeating" })).toBeNull();
  });

  it("with marks it offers Cancel, never Remove; Stop repeating names how many go", async () => {
    const a = api();
    render(<SessionActions s={session()} removable={false} api={a} />);
    expect(screen.queryByRole("button", { name: "Remove this session" })).toBeNull();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeTruthy();
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Stop repeating" })));
    expect(a.stopRepeating).toHaveBeenCalledWith("sl1", { dryRun: true });
    expect(screen.getByText(/3 sessions still to come are removed\. 1 session with marks stays/)).toBeTruthy();
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Yes, stop repeating" })));
    expect(a.stopRepeating).toHaveBeenLastCalledWith("sl1", {});
  });
});

describe("Count as on time", () => {
  const row = (o: Partial<ClinicAttendanceRow>): ClinicAttendanceRow => ({ userId: "u", name: "Asha", roll: null, status: "late", inAt: "2026-12-13T03:11:00Z", outAt: null, late: true, minutes: null, manual: false, note: null, earlyLeaveAt: null, ...o });
  it("one tap on a late row, Undo on one counted on time; hidden with no check-in", async () => {
    const live = { rows: [] } as unknown as ClinicLiveAttendance;
    const bulk = vi.fn(async () => ok({ changed: 1, skipped: 0, live }));
    const onLive = vi.fn();
    const api = { bulk } as never;
    const { rerender } = render(<OnTimeQuick r={row({})} sessionId="s" api={api} onLive={onLive} />);
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Count as on time" })));
    expect(bulk).toHaveBeenCalledWith("s", { userIds: ["u"], action: "on_time" });
    expect(onLive).toHaveBeenCalledWith(live);
    rerender(<OnTimeQuick r={row({ late: false, onTime: true, onTimeBy: "Owner" })} sessionId="s" api={api} onLive={onLive} />);
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Undo" })));
    expect(bulk).toHaveBeenLastCalledWith("s", { userIds: ["u"], action: "late_rule" });
    rerender(<OnTimeQuick r={row({ inAt: null })} sessionId="s" api={api} onLive={onLive} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
