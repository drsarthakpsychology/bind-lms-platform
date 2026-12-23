// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ClinicAttendanceRow, ClinicBulkMarkBody, ClinicBulkUndoBody, ClinicLiveAttendance, ClinicTeamsView, ClinicTrackerRow } from "@/lib/app-api/contract";
import { addDays, localDate } from "@/lib/clinic/time";
import { NotDoingOpd } from "./not-doing-opd";
import { OpdAttendance, cameLine } from "./opd-attendance";
import { TeamsAdmin } from "./teams";
import { cohortTotals } from "./tracker-logic";
import { Trackers } from "./trackers";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));
const T = vi.hoisted(() => ({ calls: [] as { text: string; undo?: () => void }[] }));
vi.mock("sonner", () => {
  const say = (text: string, o?: { action?: { onClick: () => void } }) => void T.calls.push({ text, undo: o?.action?.onClick });
  return { toast: Object.assign(say, { success: say, error: say }) };
});
beforeEach(() => {
  T.calls = [];
});

const today = localDate(Date.now());
const r = (userId: string, name: string, over: Partial<ClinicAttendanceRow> = {}) => ({ userId, name, roll: null, status: "upcoming", inAt: null, outAt: null, late: false, minutes: null, manual: false, note: null, earlyLeaveAt: null, ...over }) as ClinicAttendanceRow;
const live = (rows: ClinicAttendanceRow[], date = today, start = "00:00") => ({ v: 1, session: { id: "s", date, start, end: "23:59", kind: "opd_morning", title: "OPD Morning", status: "scheduled" }, open: false, lateMinutes: 10, rows, counts: {}, tracking: { ready: true, state: "closed", canStart: false } }) as unknown as ClinicLiveAttendance;

/** A small server: keeps the marks, skips approved leave, and undoes its last press. */
function server(first: ClinicAttendanceRow[]) {
  let rows = first;
  let was = first;
  const bulk = vi.fn(async (_id: string, b: ClinicBulkMarkBody | ClinicBulkUndoBody) => {
    if (b.action === "undo") {
      rows = was;
      return { ok: true as const, data: { changed: 1, skipped: 0, live: live(rows) } };
    }
    was = rows;
    const onLeave = b.overrideLeave ? [] : rows.filter((x) => b.userIds.includes(x.userId) && x.status === "on_leave").map((x) => x.userId);
    rows = rows.map((x) => (!b.userIds.includes(x.userId) || onLeave.includes(x.userId) ? x : b.action === "present" ? { ...x, status: "present" as const, inAt: "a", outAt: "b", markedAbsent: undefined } : { ...x, inAt: null, outAt: null, markedAbsent: true }));
    const changed = b.userIds.length - onLeave.length;
    return { ok: true as const, data: { changed, skipped: onLeave.length, live: live(rows), onLeave, ...(changed ? { undoId: "2026-12-28T06:00:00.000Z" } : {}) } };
  });
  return bulk;
}
const csv = async () => ({ ok: true as const, data: { filename: "a.csv", csv: "" } });
const press = async (el: HTMLElement) => act(async () => void fireEvent.click(el));
const group = (name: string) => within(screen.getByRole("group", { name: `Mark ${name}` }));

describe("OPD attendance (admin)", () => {
  it("shows the list at once with Present and Absent, and nothing to start or scan", async () => {
    const bulk = server([r("1", "Asha"), r("2", "Dev")]);
    const { container } = render(<OpdAttendance first={live([r("1", "Asha"), r("2", "Dev")])} sessionId="s" canWrite bulk={bulk} csv={csv} />);
    expect(container.textContent).not.toMatch(/scan|Start tracking/i);
    expect(screen.getByRole("status").textContent).toBe("0 of 2 came. 2 not marked.");
    await press(group("Asha").getByRole("button", { name: "Absent" }));
    expect(bulk).toHaveBeenLastCalledWith("s", { userIds: ["1"], action: "absent" });
    expect(group("Asha").getByRole("button", { name: "Absent" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("status").textContent).toBe("0 of 2 came. 1 not marked.");
  });

  it("asks before the start time, and pressing the chosen answer again takes it away", async () => {
    const bulk = server([r("1", "Asha", { markedAbsent: true })]);
    // It starts at the last minute of the day, so it has not started yet.
    const { unmount } = render(<OpdAttendance first={live([r("1", "Asha")], today, "23:59")} sessionId="s" canWrite bulk={bulk} csv={csv} />);
    await press(screen.getByRole("button", { name: "Everyone came, morning" }));
    expect(bulk).not.toHaveBeenCalled();
    expect(screen.getByText("It starts at 11:59 pm. Mark now?")).toBeTruthy();
    await press(screen.getByRole("button", { name: "Mark now" }));
    expect(bulk).toHaveBeenLastCalledWith("s", { userIds: ["1"], action: "present" });
    unmount();
    render(<OpdAttendance first={live([r("1", "Asha", { markedAbsent: true })])} sessionId="s" canWrite bulk={bulk} csv={csv} />);
    await press(group("Asha").getByRole("button", { name: "Absent" }));
    expect(bulk).toHaveBeenLastCalledWith("s", { userIds: ["1"], action: "clear" });
  });

  it("Everyone came marks the rest, and Undo puts each one back as they were", async () => {
    const first = [r("1", "Asha", { markedAbsent: true }), r("2", "Dev"), r("3", "Zoya", { inAt: "x", outAt: "y", status: "present" }), r("4", "Mira", { status: "on_leave" })];
    const bulk = server(first);
    render(<OpdAttendance first={live(first)} sessionId="s" canWrite bulk={bulk} csv={csv} />);
    await press(screen.getByRole("button", { name: "Everyone came, morning" }));
    expect(bulk).toHaveBeenLastCalledWith("s", { userIds: ["1", "2"], action: "present" });
    expect(screen.getByRole("status").textContent).toBe("3 of 3 came.");
    expect(screen.getByText("On leave")).toBeTruthy();
    await act(async () => T.calls.at(-1)!.undo!());
    // The server is asked to undo that press; the screen never guesses what was there.
    expect(bulk.mock.calls.slice(1).map((c) => c[1])).toEqual([{ action: "undo", undoId: "2026-12-28T06:00:00.000Z" }]);
    expect(screen.getByRole("status").textContent).toBe("1 of 3 came. 1 not marked.");
  });

  it("a student on approved leave is marked only after Mark anyway", async () => {
    const first = [r("4", "Mira", { status: "on_leave" })];
    const bulk = server(first);
    render(<OpdAttendance first={live(first)} sessionId="s" canWrite bulk={bulk} csv={csv} />);
    expect(screen.queryByRole("button", { name: "Present" })).toBeNull();
    expect((screen.getByRole("button", { name: "Everyone came, morning" }) as HTMLButtonElement).disabled).toBe(true);
    await press(screen.getByRole("button", { name: "Mark Mira anyway" }));
    await press(group("Mira").getByRole("button", { name: "Present" }));
    expect(bulk).toHaveBeenLastCalledWith("s", { userIds: ["4"], action: "present", overrideLeave: true });
  });

  it("no buttons before the day, or for a view-only admin", () => {
    const rows = [r("1", "Asha")];
    const { unmount } = render(<OpdAttendance first={live(rows, addDays(today, 3))} sessionId="s" canWrite bulk={server(rows)} csv={csv} />);
    expect(screen.getByText(/You can mark this OPD on/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Everyone came, morning" })).toBeNull();
    unmount();
    render(<OpdAttendance first={live(rows)} sessionId="s" canWrite={false} bulk={server(rows)} csv={csv} />);
    expect(screen.queryByRole("button", { name: "Present" })).toBeNull();
    expect(screen.getByText("Not marked")).toBeTruthy();
  });

  it("a missed day counted as leave still counts as due", () => {
    expect(cameLine([r("1", "A", { status: "on_leave", missedOpd: true }), r("2", "B", { status: "on_leave" })])).toBe("0 of 1 came. 1 not marked.");
  });
});

const track = (userId: string, name: string, opd?: false): ClinicTrackerRow =>
  ({ userId, name, roll: null, batch: opd === false ? null : "morning", attendance: { percent: 80, absent: 0, noScanOut: 0 }, leave: { allowance: 5, used: 0, pending: 0, left: 5 }, cases: { base: 8, extras: [], total: opd === false ? 0 : 8, done: 2, pending: 6 }, visits: { planned: opd === false ? 0 : 4, done: 0, absent: 0, missed: 0, due: 0 }, ...(opd === false ? { opd } : {}) }) as unknown as ClinicTrackerRow;

describe("students not doing OPD", () => {
  it("Trackers: out of the case totals and the list, in one group with Add to OPD", async () => {
    const add = vi.fn(async () => ({ ok: true as const, data: null }));
    const data = { v: 1 as const, cohortId: "c1", rows: [track("1", "Asha"), track("2", "Dev", false)] };
    expect(cohortTotals(data.rows)).toMatchObject({ casesDone: 2, casesTotal: 8 });
    render(<Trackers data={data} addToOpd={add} />);
    expect(within(screen.getByRole("table")).queryByText("Dev")).toBeNull();
    expect(screen.getByText("Not doing OPD (1)")).toBeTruthy();
    fireEvent.click(screen.getByText("Not doing OPD (1)"));
    await press(screen.getByRole("button", { name: "Add Dev to OPD" }));
    expect(add).toHaveBeenCalledWith({ cohortId: "c1", onList: true, userIds: ["2"] });
    // Found by name they still show, with no "0 of 8".
    fireEvent.change(screen.getByRole("textbox", { name: "Find a student" }), { target: { value: "dev" } });
    const row = within(screen.getByRole("table"));
    expect(row.getAllByText("Not doing OPD").length).toBeGreaterThan(0);
    expect(row.queryByText(/of 8/)).toBeNull();
  });

  it("Teams: one quiet group, no new students to place", () => {
    const time = { start: "11:00", end: "14:00" };
    const data = { v: 1, ready: true, cohortId: "c1", times: { morning: time, evening: time }, rule: { min: 1, target: 6, max: 9 }, teams: [], students: [], waiting: [{ batch: "morning", count: 0, suggestedLeads: 0, leadsNeeded: 0, hasTeams: false }], notDoing: [{ userId: "2", name: "Dev", roll: null }] } as unknown as ClinicTeamsView;
    render(<TeamsAdmin data={data} actions={{ make: vi.fn(), change: vi.fn(), saveTimes: vi.fn(), message: vi.fn() }} canWrite />);
    expect(screen.getByText("Not doing OPD (1)")).toBeTruthy();
    expect(screen.queryByText(/new student/)).toBeNull();
  });

  it("nobody: no group at all", () => {
    const { container } = render(<NotDoingOpd cohortId="c1" people={[]} />);
    expect(container.textContent).toBe("");
  });
});
