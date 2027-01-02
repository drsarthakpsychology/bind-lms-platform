// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ClinicAttendanceRow, ClinicBulkMarkBody, ClinicBulkUndoBody, ClinicLiveAttendance, ClinicTeamsView, ClinicTrackerRow, ClinicVisitDecideBody } from "@/lib/app-api/contract";
import { addDays, localDate } from "@/lib/clinic/time";
import { NotDoingOpd } from "./not-doing-opd";
import { OpdAttendance } from "./opd-attendance";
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
const menu = async (label: string, item: string) => {
  await act(async () => void fireEvent.keyDown(screen.getByRole("button", { name: label }), { key: "Enter" }));
  await act(async () => void fireEvent.click(await screen.findByRole("menuitem", { name: new RegExp(`^${item}`) })));
};
const sent = (n = 2, over: object = {}) => ({ visit: { state: "waiting", cases: n, paperId: `p${n}`, sentAt: "x", note: null, files: [], ...over } }) as Partial<ClinicAttendanceRow>;

/** The papers side: approve, send back, take back, over the same rows. */
function desk(first: ClinicAttendanceRow[]) {
  let rows = first;
  const set = (paperId: string, over: Partial<ClinicAttendanceRow>, state: string) => void (rows = rows.map((x) => (x.visit?.paperId === paperId ? { ...x, ...over, visit: { ...x.visit!, state } as ClinicAttendanceRow["visit"] } : x)));
  const decide = vi.fn(async (paperId: string, b: ClinicVisitDecideBody) => {
    if (b.decision === "accept") set(paperId, { inAt: "a", outAt: "b", status: "present", markedAbsent: undefined }, "accepted");
    else if (b.decision === "take_back") set(paperId, { inAt: null, outAt: null, status: "upcoming" }, "waiting");
    else set(paperId, b.decision === "absent" ? { inAt: null, outAt: null, status: "absent", markedAbsent: true } : {}, "sent_back");
    return { ok: true as const, data: { state: "accepted" as const, message: "Done." } };
  });
  return { decide, load: vi.fn(async () => ({ ok: true as const, data: live(rows) })), link: vi.fn(async () => ({ ok: true as const, data: { url: "https://x" } as never })) };
}

describe("OPD attendance (admin): one session, one place", () => {
  it("shows reached, left and late beside the marks, one word for each, and who was planned before", async () => {
    const taps = (over: object) => ({ day: { reached: null, left: null, late: null, notThere: false, ...over } });
    const at = (t: string) => ({ at: `2026-12-22T${t}:00+05:30`, arrivedAt: "" });
    const rows = [r("1", "Asha"), r("2", "Dev", { inAt: "x", outAt: "y", status: "present" }), r("3", "Zoya"), r("4", "Mira")];
    const life = { dayReady: true, papersFirst: false, people: { "1": taps({ reached: at("09:10") }), "2": taps({ reached: at("09:05"), left: at("13:05") }), "3": taps({ late: { minutes: 20, newTime: "09:30", reason: null, at: "" } }) }, gone: [{ userId: "9", name: "Kiran", to: { date: "2027-01-12", batch: "evening" } }] };
    const first = { ...live(rows), life } as ClinicLiveAttendance;
    const { unmount } = render(<OpdAttendance first={first} sessionId="s" canWrite bulk={server(rows)} csv={csv} />);
    for (const w of ["Reached 9:10 am", "Came", "Reached 9:05 am, left 1:05 pm", "Late, comes at 9:30 am", "Moved", "To Tue 12 Jan, evening"]) expect(screen.getByText(w)).toBeTruthy();
    expect(screen.getAllByText("Coming")).toHaveLength(2);
    // A mark by hand keeps what the students said.
    await menu("More for Mira", "Present without a PDF");
    expect(screen.getByText("Reached 9:10 am")).toBeTruthy();
    unmount();
    render(<OpdAttendance first={{ ...first, session: { ...first.session, status: "cancelled" } }} sessionId="s" canWrite bulk={server(rows)} csv={csv} />);
    expect(screen.getAllByText("Cancelled")).toHaveLength(4);
  });
  it("an admin marks that a student has reached, with a way back; it is never a present mark", async () => {
    const rows = [r("1", "Asha")];
    const first = { ...live(rows), life: { dayReady: true, papersFirst: false, people: {} } } as unknown as ClinicLiveAttendance;
    (first.session as { cohortIds: string[] }).cohortIds = ["c1"];
    const none = { reached: null, left: null, late: null, notThere: false };
    const reached = vi.fn(async (_b: object, back: boolean) => ({ ok: true as const, data: { day: back ? none : { ...none, reached: { at: `${today}T09:10:00+05:30`, arrivedAt: "", byAdmin: true as const } } } }));
    const view = render(<OpdAttendance first={first} sessionId="s" canWrite bulk={server(rows)} csv={csv} reached={reached} />);
    await menu("More for Asha", "Has reached");
    expect(reached).toHaveBeenCalledWith({ cohortId: "c1", userId: "1", date: today }, false);
    expect(screen.getByText("Reached 9:10 am")).toBeTruthy();
    expect(screen.getByText("Reached 9:10 am, marked by an admin")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("0 of 1 present");
    await menu("More for Asha", "Take back reached");
    expect(screen.getByText("Coming")).toBeTruthy();
    view.unmount();
    render(<OpdAttendance first={first} sessionId="s" canWrite={false} canApprove bulk={server(rows)} csv={csv} reached={reached} />);
    await act(async () => void fireEvent.keyDown(screen.queryByRole("button", { name: "More for Asha" }) ?? document.body, { key: "Enter" }));
    expect(screen.queryByText("Has reached")).toBeNull();
    cleanup();
    // Not switched on yet: the choice is not there, the others are.
    render(<OpdAttendance first={{ ...first, life: { ...first.life!, reachedOff: true } }} sessionId="s" canWrite bulk={server(rows)} csv={csv} reached={reached} />);
    await act(async () => void fireEvent.keyDown(screen.getByRole("button", { name: "More for Asha" }), { key: "Enter" }));
    expect(screen.getByText("Present without a PDF")).toBeTruthy();
    expect(screen.queryByText("Has reached")).toBeNull();
  });
  it("says where each student stands; Accept makes them present in one tap, with Undo", async () => {
    const rows = [r("1", "Asha", sent(3)), r("2", "Dev"), r("3", "Zoya", { inAt: "x", outAt: "y", status: "present" }), r("4", "Mira", { status: "on_leave" })];
    const d = desk(rows);
    const { container } = render(<OpdAttendance first={live(rows)} sessionId="s" canWrite bulk={server(rows)} csv={csv} {...d} />);
    expect(container.textContent).not.toMatch(/scan|Start tracking/i);
    expect(screen.getByRole("status").textContent).toBe("1 of 3 present. 1 to check. 1 not sent yet.");
    for (const w of ["Cases sent", "3 cases, only 1 PDF", "Coming", "Came", "On leave"]) expect(screen.getByText(w)).toBeTruthy();
    // One waiting: no "Accept all"; the backup is out of sight.
    expect(screen.queryByRole("button", { name: /Accept all|Everyone came/ })).toBeNull();
    await press(screen.getByRole("button", { name: "Accept Asha" }));
    expect(d.decide).toHaveBeenLastCalledWith("p3", { decision: "accept", cases: 3 });
    expect(screen.getByRole("status").textContent).toBe("2 of 3 present. 1 not sent yet.");
    await act(async () => T.calls.at(-1)!.undo!());
    expect(d.decide).toHaveBeenLastCalledWith("p3", { decision: "take_back" });
  });

  it("the next one opens by itself and takes no Accept at first; one opened with a tap does at once", async () => {
    const clock = vi.spyOn(Date, "now");
    let now = Date.now();
    clock.mockImplementation(() => now);
    try {
      const rows = [r("1", "Asha", sent(1)), r("2", "Bela", sent(2)), r("3", "Chitra", sent(3)), r("4", "Dev", sent(4))];
      const d = desk(rows);
      render(<OpdAttendance first={live(rows)} sessionId="s" canWrite bulk={server(rows)} csv={csv} {...d} />);
      await press(screen.getByRole("button", { name: "Accept Asha" }));
      now += 300;
      await press(screen.getByRole("button", { name: "Accept Bela" }));
      expect(d.decide.mock.calls.map((c) => c[0])).toEqual(["p1"]);
      now += 600;
      await press(screen.getByRole("button", { name: "Accept Bela" }));
      expect(d.decide.mock.calls.map((c) => c[0])).toEqual(["p1", "p2"]);
      // Chitra opened by itself; Dev is opened by hand.
      await press(screen.getByRole("button", { name: /^Dev/ }));
      await press(screen.getByRole("button", { name: "Accept Dev" }));
      expect(d.decide.mock.calls.map((c) => c[0])).toEqual(["p1", "p2", "p4"]);
    } finally {
      clock.mockRestore();
    }
  });

  it("Accept all takes the ones who sent, never one marked Absent; that one asks first", async () => {
    const rows = [r("1", "Asha", sent(1)), r("2", "Dev", sent(2)), r("3", "Zoya", { ...sent(4), markedAbsent: true, status: "absent" })];
    const d = desk(rows);
    render(<OpdAttendance first={live(rows)} sessionId="s" canWrite bulk={server(rows)} csv={csv} {...d} />);
    // The first that waits is open, the others only when pressed: one main button at a time.
    expect(screen.getAllByRole("button", { name: /^Accept/ })).toHaveLength(1);
    await press(screen.getByRole("button", { name: /^Dev/ }));
    expect(screen.getByRole("button", { name: /^Accept/ }).getAttribute("aria-label")).toBe("Accept Dev");
    await menu("More for this session", "Accept all 2");
    expect(d.decide.mock.calls.map((c) => c[0])).toEqual(["p1", "p2"]);
    // Zoya opened by itself: her Accept works after a moment.
    const later = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 1000);
    await press(screen.getByRole("button", { name: "Accept Zoya" }));
    later.mockRestore();
    expect(d.decide).toHaveBeenCalledTimes(2);
    await press(within(screen.getByRole("dialog")).getByRole("button", { name: "Accept" }));
    expect(d.decide).toHaveBeenLastCalledWith("p4", { decision: "accept", cases: 4, present: true });
  });

  describe("on a computer (1280 and up)", () => {
    beforeEach(() => void vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("80rem"), addEventListener: () => undefined, removeEventListener: () => undefined })));
    afterEach(() => vi.unstubAllGlobals());
    const three = () => [r("a", "Asha", sent(1)), r("b", "Bela", sent(2)), r("c", "Chitra", sent(3))];
    const shown = () => screen.queryByRole("region", { name: /^Cases of/ })?.getAttribute("aria-label") ?? null;

    it("shows the PDF beside the names through the private link; J and K move; the next one opens after Accept", async () => {
      const rows = three();
      const d = desk(rows);
      const link = vi.fn(async (id: string) => ({ ok: true as const, data: { url: `https://files.test/${id}`, expiresAt: "x" } }));
      await act(async () => void render(<OpdAttendance first={live(rows)} sessionId="s" canWrite bulk={server(rows)} csv={csv} {...d} link={link} />));
      expect(shown()).toBe("Cases of Asha");
      expect(screen.getByTitle("The PDF of Asha").getAttribute("src")).toBe("https://files.test/p1");
      await act(async () => void fireEvent.keyDown(document.body, { key: "j" }));
      expect(shown()).toBe("Cases of Bela");
      await act(async () => void fireEvent.keyDown(document.body, { key: "k" }));
      expect(shown()).toBe("Cases of Asha");
      await press(within(screen.getByRole("region", { name: "Cases of Asha" })).getByRole("button", { name: "Accept" }));
      expect(shown()).toBe("Cases of Bela");
      expect(link.mock.calls.map((c) => c[0])).toEqual(["p1", "p2", "p1", "p2"]);
    });
    it("locks only the row being saved", async () => {
      const rows = three();
      const d = desk(rows);
      let finish = () => undefined as void;
      const slow = vi.fn((id: string, b: ClinicVisitDecideBody) => (id === "p1" ? new Promise<Awaited<ReturnType<typeof d.decide>>>((ok) => void (finish = () => void d.decide(id, b).then(ok))) : d.decide(id, b)));
      const link = vi.fn(async (id: string) => ({ ok: true as const, data: { url: `https://files.test/${id}`, expiresAt: "x" } }));
      await act(async () => void render(<OpdAttendance first={live(rows)} sessionId="s" canWrite bulk={server(rows)} csv={csv} {...d} decide={slow} link={link} />));
      await press(screen.getByRole("button", { name: "Accept" }));
      expect((screen.getByRole("button", { name: "Accepting" }) as HTMLButtonElement).disabled).toBe(true);
      await press(screen.getByRole("button", { name: /^Bela/ }));
      await press(screen.getByRole("button", { name: "Accept" }));
      expect(slow).toHaveBeenCalledTimes(2);
      await act(async () => finish());
      expect(shown()).toBe("Cases of Chitra");
    });
  });

  it("Send back needs a reason", async () => {
    const rows = [r("1", "Asha", sent(2))];
    const d = desk(rows);
    render(<OpdAttendance first={live(rows)} sessionId="s" canWrite bulk={server(rows)} csv={csv} {...d} />);
    await press(screen.getByRole("button", { name: "Send back to Asha" }));
    await press(screen.getByRole("button", { name: "Send back" }));
    expect(screen.getByRole("alert").textContent).toMatch(/what the student has to fix/);
    fireEvent.change(screen.getByLabelText("What to fix"), { target: { value: "Page 2 is cut" } });
    await press(screen.getByRole("button", { name: "Send back" }));
    expect(d.decide).toHaveBeenLastCalledWith("p2", { decision: "send_back", note: "Page 2 is cut" });
  });

  it("Absent on an approved student asks what happens to the cases", async () => {
    const rows = [r("1", "Asha", { inAt: "x", outAt: "y", status: "present", ...sent(2, { state: "accepted" }) })];
    const d = desk(rows);
    const bulk = server(rows);
    render(<OpdAttendance first={live(rows)} sessionId="s" canWrite bulk={bulk} csv={csv} {...d} />);
    await menu("More for Asha", "Absent");
    expect(bulk).not.toHaveBeenCalled();
    await press(screen.getByRole("button", { name: "Absent, take the cases back" }));
    expect(d.decide).toHaveBeenLastCalledWith("p2", { decision: "absent" });
    expect(screen.getByText("Did not come")).toBeTruthy();
  });

  it("by hand: the next day the opened row has the two buttons, Everyone came is under the dots and undone as it was", async () => {
    const yesterday = addDays(today, -1);
    const first = [r("1", "Asha", { markedAbsent: true }), r("2", "Dev"), r("4", "Mira", { status: "on_leave" })];
    const bulk = server(first);
    render(<OpdAttendance first={live(first, yesterday)} sessionId="s" canWrite bulk={bulk} csv={csv} />);
    expect(screen.queryByRole("group")).toBeNull();
    await press(screen.getByRole("button", { name: "Dev" }));
    const dev = within(screen.getByRole("group", { name: "Mark Dev" }));
    await press(dev.getByRole("button", { name: "Present without a PDF" }));
    expect(bulk).toHaveBeenLastCalledWith("s", { userIds: ["2"], action: "present" });
    await act(async () => T.calls.at(-1)!.undo!());
    expect(bulk.mock.calls.at(-1)![1]).toEqual({ action: "undo", undoId: "2026-12-28T06:00:00.000Z" });
    await menu("More for this session", "Everyone came, morning");
    expect(bulk).toHaveBeenLastCalledWith("s", { userIds: ["1", "2"], action: "present" });
  });

  it("before the start time a mark by hand asks once; before the day there are no buttons, nor for a view-only admin", async () => {
    const rows = [r("1", "Asha")];
    const bulk = server(rows);
    const l = live(rows);
    l.session.start = "23:59";
    const a = render(<OpdAttendance first={l} sessionId="s" canWrite bulk={bulk} csv={csv} />);
    await menu("More for Asha", "Present without a PDF");
    expect(bulk).not.toHaveBeenCalled();
    await press(screen.getByRole("button", { name: "Mark now" }));
    expect(bulk).toHaveBeenCalledTimes(1);
    a.unmount();
    const b = render(<OpdAttendance first={live(rows, addDays(today, 3))} sessionId="s" canWrite bulk={server(rows)} csv={csv} />);
    expect(screen.getByText(/You can mark this OPD on/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "More for Asha" })).toBeNull();
    b.unmount();
    render(<OpdAttendance first={live(rows)} sessionId="s" canWrite={false} bulk={server(rows)} csv={csv} />);
    expect(screen.getByText("Coming")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "More for Asha" })).toBeNull();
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
