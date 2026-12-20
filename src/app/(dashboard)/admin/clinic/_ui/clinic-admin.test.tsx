// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ClinicAttendanceRow, ClinicLeaveQueue, ClinicPlan, ClinicSlot, ClinicTrackerRow } from "@/lib/clinic/types";
import { bulkBody } from "./allowances";
import { LeaveQueue, bulkLine } from "./leave-queue";
import { filterRows, sortRows } from "./live-attendance";
import { OpdPlan } from "./opd";
import { holidaysFrom, planRows, planSummary, seatsFrom } from "./opd-logic";
import { nextDelay, spaced } from "./show-code";
import { defaultCompulsory, slotsByDay } from "./timetable";
import { cohortTotals } from "./tracker-logic";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));
const toastMock = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast: toastMock }));

const row = (o: Partial<ClinicAttendanceRow>): ClinicAttendanceRow => ({ userId: "u", name: "A", roll: null, status: "upcoming", inAt: null, outAt: null, late: false, minutes: null, manual: false, note: null, earlyLeaveAt: null, ...o });

describe("live attendance", () => {
  const rows = [
    row({ userId: "1", name: "Zoya", status: "present", inAt: "x", outAt: "y" }),
    row({ userId: "2", name: "Aarav", status: "in", inAt: "x" }),
    row({ userId: "3", name: "Meera", status: "upcoming" }),
    row({ userId: "4", name: "Kabir", status: "on_leave" }),
    row({ userId: "5", name: "Dev", status: "late", inAt: "x", late: true }),
  ];
  it("missing means no scan in and not on leave", () => {
    expect(filterRows(rows, "missing").map((r) => r.userId)).toEqual(["3"]);
    expect(filterRows(rows, "in").map((r) => r.userId)).toEqual(["2", "5"]);
    expect(filterRows(rows, "late").map((r) => r.userId)).toEqual(["5"]);
    expect(filterRows(rows, "out").map((r) => r.userId)).toEqual(["1"]);
  });
  it("orders by name, so a row never moves when its state changes", () => {
    expect(sortRows(rows).map((r) => r.name)).toEqual(["Aarav", "Dev", "Kabir", "Meera", "Zoya"]);
    expect(filterRows(rows, "leave").map((r) => r.userId)).toEqual(["4"]);
  });
});

describe("show code", () => {
  it("splits the code for reading aloud and asks again just after the window ends", () => {
    expect(spaced("K7M4QX")).toBe("K7M 4QX");
    expect(nextDelay(12_000)).toBe(12_150);
    expect(nextDelay(0)).toBe(1000);
    expect(nextDelay(90_000)).toBe(30_000);
  });
});

describe("leaves allowed", () => {
  it("no ticks means the whole cohort", () => {
    expect(bulkBody("c1", [], "set", 5, "")).toEqual({ cohortId: "c1", set: 5 });
    expect(bulkBody("c1", ["u1"], "add", 1, " illness ")).toEqual({ cohortId: "c1", userIds: ["u1"], add: 1, note: "illness" });
  });
});

describe("OPD", () => {
  it("reads the seat grid and holidays", () => {
    expect(seatsFrom({ "1": { morning: "3", evening: "" }, "6": { morning: "0", evening: "" }, "5": { morning: "", evening: "2" } })).toEqual({ "1": { morning: 3 }, "5": { evening: 2 } });
    expect(holidaysFrom("2026-12-25, 2026-12-25\n2026-01-26 nonsense 2026-13-40")).toEqual(["2026-01-26", "2026-12-25"]);
  });

  const plan: ClinicPlan = {
    v: 1,
    cohortId: "c1",
    state: "draft",
    hasDraft: true,
    from: "2026-11-18",
    to: "2026-11-30",
    days: [
      { date: "2026-11-18", weekday: 3, morning: { seats: 3, people: [{ assignmentId: "a1", userId: "u1", name: "Aarav Mehta", source: "new" }] }, evening: { seats: 0, people: [] } },
      { date: "2026-11-21", weekday: 6, morning: { seats: 0, people: [] }, evening: { seats: 0, people: [] } },
    ],
    short: [],
    noBatch: [],
  };
  it("shows only days with seats or people", () => {
    expect(planRows(plan).map((d) => d.date)).toEqual(["2026-11-18"]);
    expect(planSummary(plan)).toBe("1 visit over 1 day");
  });
  it("View Admin sees the calendar without Generate, Publish or move buttons", () => {
    const a = { generate: vi.fn(), move: vi.fn(), publish: vi.fn(), discard: vi.fn() };
    render(<OpdPlan plan={plan} actions={a} canWrite={false} />);
    expect(screen.getByText("Aarav Mehta")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Publish|Generate/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /Aarav Mehta/ })).toBeNull();
  });
  it("a Super Admin can pick a name to move it", () => {
    const a = { generate: vi.fn(), move: vi.fn(), publish: vi.fn(), discard: vi.fn() };
    render(<OpdPlan plan={plan} actions={a} canWrite />);
    expect(screen.getByRole("button", { name: "Publish" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Aarav Mehta/ }));
    expect(screen.getByRole("status")).toHaveTextContent("Moving Aarav Mehta");
  });
  it("in team mode: one line and a link to OPD teams, no Generate", () => {
    const a = { generate: vi.fn(), move: vi.fn(), publish: vi.fn(), discard: vi.fn() };
    render(<OpdPlan plan={{ ...plan, byTeams: true }} actions={a} canWrite />);
    expect(screen.getByText(/plans OPD by teams/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open OPD teams" })).toHaveAttribute("href", "/admin/clinic/teams?cohort=c1");
    expect(screen.queryByRole("button", { name: /Publish|Generate/ })).toBeNull();
  });
});

describe("timetable", () => {
  const sl = (id: string, weekday: number, start: string): ClinicSlot => ({ id, cohortIds: ["c1"], weekday, start, end: "23:00", kind: "class", title: "x", place: null, onlineLink: null, compulsory: true, validFrom: null, validTo: null, active: true });
  it("Monday first, Sunday last, by start time", () => {
    expect(slotsByDay([sl("a", 0, "09:00"), sl("b", 1, "17:00"), sl("c", 1, "08:00")]).map((d) => [d.weekday, d.slots.map((s) => s.id)])).toEqual([
      [1, ["c", "b"]],
      [0, ["a"]],
    ]);
  });
  it("OPD is not for everyone, classes are", () => {
    expect(defaultCompulsory("opd_evening")).toBe(false);
    expect(defaultCompulsory("class")).toBe(true);
  });
});

describe("leave queue", () => {
  const q: ClinicLeaveQueue = {
    v: 1,
    requests: [
      { id: "r1", userId: "u1", cohortId: "c1", kind: "leave", sessions: [{ id: "s", date: "2026-11-21", start: "10:00", title: "Saturday class" }], leaveAt: null, reason: "Family", status: "pending", overLimit: true, cost: 1, decidedAt: null, decisionNote: null, createdAt: "x", name: "Zoya Qureshi", roll: null, balance: { allowance: 5, used: 5, pending: 1, left: 0 }, overLimitNow: true },
    ],
  };
  it("a long queue gets a finder; a short one stays plain", () => {
    const many: ClinicLeaveQueue = { v: 1, requests: Array.from({ length: 9 }, (_, i) => ({ ...q.requests[0], id: `r${i}`, name: i === 4 ? "Asha Rao" : `Student ${i}`, overLimit: i === 4, overLimitNow: i === 4, kind: i === 2 ? ("early" as const) : ("leave" as const) })) };
    const { unmount } = render(<LeaveQueue data={q} decide={vi.fn()} canWrite={false} />);
    expect(screen.queryByRole("textbox", { name: "Find a student" })).toBeNull();
    unmount();
    render(<LeaveQueue data={many} decide={vi.fn()} canWrite={false} />);
    expect(screen.getByRole("button", { name: "Beyond allowance 1" })).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Find a student" }), { target: { value: "ash" } });
    expect(screen.getByRole("status").textContent).toBe("1 of 9");
    expect(screen.getByRole("link", { name: "Asha Rao" }).getAttribute("href")).toBe("/admin/students/u1?tab=clinic&cohort=c1");
  });
  it("marks beyond allowance and hides Approve for View Admin", () => {
    render(<LeaveQueue data={q} decide={vi.fn()} canWrite={false} />);
    expect(screen.getByText("Beyond allowance")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
  });
  it("Super Admin gets Approve and Reject", () => {
    render(<LeaveQueue data={q} decide={vi.fn()} canWrite />);
    expect(screen.getByRole("button", { name: "Approve" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reject" })).toBeInTheDocument();
  });
  it("Approve shows on the row at once; a refusal puts Waiting back and says why", async () => {
    let answer!: (v: { ok: false; error: string }) => void;
    const decide = vi.fn(() => new Promise<{ ok: false; error: string }>((r) => (answer = r)));
    render(<LeaveQueue data={q} decide={decide} canWrite />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Approve" })));
    expect(screen.getByText("Approved")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
    await act(async () => answer({ ok: false, error: "Already decided." }));
    expect(screen.getByRole("button", { name: "Approve" })).toBeInTheDocument();
    expect(screen.getByRole("alert").textContent).toBe("Not saved. Already decided.");
  });
  it("an accepted decision stays on the row and says Saved", async () => {
    const decide = vi.fn(async () => ({ ok: true as const, data: null }));
    render(<LeaveQueue data={q} decide={decide} canWrite />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Reject" })));
    expect(screen.getByText("Not approved")).toBeInTheDocument();
    expect(screen.getByText("Saved")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reject" })).toBeNull();
  });
  const decided: ClinicLeaveQueue = { v: 1, requests: [{ ...q.requests[0]!, status: "approved", overLimit: false, overLimitNow: false, decidedAt: "2026-11-20T00:00:00Z" }] };
  it("a decided leave can be changed with a note; View Admin cannot", async () => {
    const { unmount } = render(<LeaveQueue data={decided} decide={vi.fn()} canWrite={false} />);
    expect(screen.queryByRole("button", { name: "Change to not approved" })).toBeNull();
    unmount();
    const decide = vi.fn(async () => ({ ok: true as const, data: null }));
    render(<LeaveQueue data={decided} decide={decide} canWrite />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Change to not approved" })));
    expect(screen.getByText(/gives the leave back/)).toBeInTheDocument();
    // No note: said plainly, nothing sent.
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Change it" })));
    expect(decide).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe("Write a short note for the student: why it changed.");
    fireEvent.change(screen.getByPlaceholderText("Note to the student"), { target: { value: "Wrong date" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Change it" })));
    expect(decide).toHaveBeenCalledWith("r1", { decision: "reject", note: "Wrong date", change: true });
    expect(screen.getByText("Not approved")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Change to approved" })).toBeInTheDocument();
  });
});

describe("leave queue: beyond allowance, bulk, Undo, days off in the same list", () => {
  const base = { userId: "u1", cohortId: "c1", kind: "leave" as const, sessions: [{ id: "s", date: "2026-12-21", start: "10:00", title: "Ward round" }], leaveAt: null, reason: "Family", status: "pending" as const, overLimit: true, cost: 1, decidedAt: null, decisionNote: null, roll: null, balance: { allowance: 2, used: 2, pending: 2, left: 0 }, overLimitNow: true };
  const two: ClinicLeaveQueue = { v: 1, requests: [{ ...base, id: "a1", name: "Asha Rao", createdAt: "2026-12-19T01:00:00Z" }, { ...base, id: "b2", userId: "u2", name: "Bina Shah", createdAt: "2026-12-19T02:00:00Z" }] };
  const daysOff = [{ id: "g1", userId: "u3", cohortId: "c1", name: "Chitra Iyer", roll: "R3", from: "2026-12-21", to: "2026-12-24", days: 4, status: "pending" as const, reason: "Fever since last night", byAdmin: false, createdAt: "2026-12-20T01:00:00Z" }];

  it("tick all, Approve together; Undo puts them back to waiting", async () => {
    const decideMany = vi.fn(async (b: { ids: string[]; decision: string }) => ({ ok: true as const, data: { done: b.ids.map((id) => ({ ...two.requests.find((r) => r.id === id)!, status: b.decision === "undo" ? ("pending" as const) : ("approved" as const) })), failed: [] } }));
    render(<LeaveQueue data={two} decide={vi.fn()} decideMany={decideMany} canWrite />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Tick all waiting" }));
    expect(screen.getByRole("status").textContent).toBe("2 ticked");
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Approve 2" })));
    expect(decideMany).toHaveBeenCalledWith({ ids: ["a1", "b2"], decision: "approve" });
    expect(toastMock.success).toHaveBeenCalledWith("Approved: 2 requests.", expect.objectContaining({ action: expect.objectContaining({ label: "Undo" }) }));
    const undo = toastMock.success.mock.calls.at(-1)![1].action.onClick as () => void;
    await act(async () => undo());
    expect(decideMany).toHaveBeenLastCalledWith({ ids: ["a1", "b2"], decision: "undo" });
  });

  it("a bulk where some could not be changed says how many and why", () => {
    expect(bulkLine("reject", { done: [two.requests[0]!], failed: [{ id: "b2", message: "This request was already decided." }] })).toEqual({ done: "Not approved: 1 request.", failed: "1 not changed. This request was already decided." });
  });

  it("no ticks for View Admin or a page without bulk", () => {
    const { unmount } = render(<LeaveQueue data={two} decide={vi.fn()} decideMany={vi.fn()} canWrite={false} />);
    expect(screen.queryByRole("checkbox")).toBeNull();
    unmount();
    render(<LeaveQueue data={two} decide={vi.fn()} canWrite />);
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("a single Approve has Undo too", async () => {
    const decideMany = vi.fn(async () => ({ ok: true as const, data: { done: [], failed: [] } }));
    render(<LeaveQueue data={{ v: 1, requests: [two.requests[0]!] }} decide={vi.fn(async () => ({ ok: true as const, data: null }))} decideMany={decideMany} canWrite />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Approve" })));
    expect(toastMock.success).toHaveBeenLastCalledWith("Approved: Asha Rao.", expect.objectContaining({ action: expect.objectContaining({ label: "Undo" }) }));
    await act(async () => (toastMock.success.mock.calls.at(-1)![1].action.onClick as () => void)());
    expect(decideMany).toHaveBeenCalledWith({ ids: ["a1"], decision: "undo" });
  });

  it("a long reason shows in full with Read all, never cut off for good", () => {
    const long = "My grandmother is in hospital in Jaipur. ".repeat(10).trim();
    render(<LeaveQueue data={{ v: 1, requests: [{ ...two.requests[0]!, reason: long }] }} decide={vi.fn()} canWrite={false} />);
    expect(screen.getByText(long)).toBeInTheDocument();
    const more = screen.getByRole("button", { name: "Read all" });
    fireEvent.click(more);
    expect(screen.getByRole("button", { name: "Show less" })).toHaveAttribute("aria-expanded", "true");
  });

  it("days off OPD sit in the same list with their reason; Approve has Undo back to waiting", async () => {
    const patchRange = vi.fn(async (_id: string, b: { status?: string }) => ({ ok: true as const, data: { range: { ...daysOff[0]!, status: (b.status ?? "pending") as "pending" } } }));
    render(<LeaveQueue data={{ ...two, daysOff }} decide={vi.fn()} decideMany={vi.fn()} patchRange={patchRange} canWrite />);
    expect(screen.getByRole("link", { name: "Chitra Iyer" })).toBeInTheDocument();
    expect(screen.getByText("Fever since last night")).toBeInTheDocument();
    expect(screen.getByText("Days off OPD")).toBeInTheDocument();
    const rows = screen.getAllByRole("button", { name: "Approve" });
    await act(async () => fireEvent.click(rows[rows.length - 1]!));
    expect(patchRange).toHaveBeenCalledWith("g1", { cohortId: "c1", status: "approved" });
    await act(async () => (toastMock.success.mock.calls.at(-1)![1].action.onClick as () => void)());
    expect(patchRange).toHaveBeenLastCalledWith("g1", { cohortId: "c1", status: "pending" });
  });
});

describe("trackers", () => {
  it("averages attendance over students with any sessions due", () => {
    const r = (p: number | null, due: number): ClinicTrackerRow => ({ userId: "u", name: null, roll: null, batch: null, attendance: { required: 1, attended: 1, late: 0, onLeave: 0, absent: 0, noScanOut: 0, percent: p, minutes: 0, counted: 1, countedPresent: 1, present: 1, leftEarly: 0 }, leave: { allowance: 5, used: 5, pending: 0, left: 0 }, cases: { base: 8, extras: [], total: 8, done: 2, pending: 6 }, visits: { planned: 4, done: 1, absent: 0, missed: 0, due } });
    expect(cohortTotals([r(80, 1), r(100, 0), r(null, 2)])).toEqual({ attendance: 90, casesDone: 6, casesTotal: 24, logsDue: 3, noLeaves: 3 });
  });
});
