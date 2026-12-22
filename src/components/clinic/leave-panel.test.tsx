// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

import type { ClinicLeaveRequest, ClinicMyLeave, ClinicMySession } from "@/lib/clinic/types";
import { LeaveAsk, LeaveBalance, applyLeaveChange, draftRequest, type LeaveActions, type LeaveSend } from "./leave-panel";

// s1 on Sun 20 Dec, s2 on Mon 21 Dec (each session its own day unless a date is given).
const DATES: Record<string, string> = { s1: "2026-12-20", s2: "2026-12-21" };
const session = (id: string, date = DATES[id] ?? "2026-12-20"): ClinicMySession =>
  ({
    id,
    date,
    start: "10:00",
    end: "12:00",
    title: `Ward round ${id}`,
    kind: "class",
    required: true,
    status: "scheduled",
    my: { status: "upcoming", leaveId: null },
  }) as unknown as ClinicMySession;

const request = (id: string, over: Partial<ClinicLeaveRequest> = {}): ClinicLeaveRequest => ({ ...draftRequest("leave", [session("s1")], "Fever"), id, ...over });

const data = (requests: ClinicLeaveRequest[] = []): ClinicMyLeave => ({ v: 1, cohortId: "c", balance: { allowance: 4, used: 1, pending: 0, left: 3 }, requests });

/** The forms' `send`: call the action and answer with its error (the optimistic list is tested on the Leave page). */
const send: LeaveSend = (c, call) => call().then((res) => (res.ok ? null : (res.error || "Could not reach the server.")));

function deferred<T>() {
  let resolve!: (v: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
}

describe("leave changes on the screen", () => {
  it("adds a request once and marks a waiting one withdrawn; decided ones stay as they are", () => {
    const a = request("a");
    expect(applyLeaveChange([], { type: "add", request: a })).toEqual([a]);
    expect(applyLeaveChange([a], { type: "add", request: a })).toHaveLength(1);
    expect(applyLeaveChange([a], { type: "cancel", id: "a" })[0].status).toBe("cancelled");
    const done = request("b", { status: "approved" });
    expect(applyLeaveChange([done], { type: "cancel", id: "b" })[0].status).toBe("approved");
  });

  it("a draft has the picked sessions, waits, and costs a leave per session (early leave costs none)", () => {
    const d = draftRequest("leave", [session("s1"), session("s2")], "Exam");
    expect(d.status).toBe("pending");
    expect(d.cost).toBe(2);
    expect(d.sessions.map((s) => s.id)).toEqual(["s1", "s2"]);
    expect(draftRequest("early", [session("s1")], "Doctor", "11:00").cost).toBe(0);
  });
});

/** A day on the leave calendar (a button only when it has a session to ask for). */
const day = (d: string) => document.querySelector<HTMLButtonElement>(`[data-testid="leave-cal"] button[data-date="${d}"]`);

function fill() {
  fireEvent.click(day("2026-12-20")!);
  fireEvent.change(screen.getAllByRole("textbox", { name: "Reason" })[0], { target: { value: "Fever" } });
  fireEvent.click(screen.getByRole("button", { name: "Send request" }));
}

describe("the leave-balance line", () => {
  it("says leaves left, allowed, used, and waiting", () => {
    render(<LeaveBalance balance={{ allowance: 4, used: 1, pending: 2, left: 3 }} waiting={2} />);
    expect(screen.getByText(/3/)).toBeInTheDocument();
    expect(screen.getByText(/Allowed 4 · Used 1 · Waiting 2/)).toBeInTheDocument();
  });

  it("with no leaves left says so plainly", () => {
    render(<LeaveBalance balance={{ allowance: 2, used: 2, pending: 0, left: 0 }} waiting={0} />);
    expect(screen.getByText(/^No leaves left\. You can still ask\. If the admin approves, your attendance is not cut\./)).toBeInTheDocument();
  });
});

describe("an ended batch", () => {
  it("shows the plain line instead of the forms", () => {
    const actions: LeaveActions = { request: vi.fn(), early: vi.fn(), cancel: vi.fn() };
    render(<LeaveAsk data={data()} upcoming={[session("s1")]} actions={actions} send={send} asked={new Set()} ended="Your batch has ended." />);
    expect(screen.getByText("Your batch has ended.")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Ask for leave" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Send request" })).toBeNull();
  });
});

describe("asking for leave", () => {
  it("sends a client id, the same again after a failure", async () => {
    const first = deferred<{ ok: false; error: string }>();
    const ask = vi.fn<(b: { clientId?: string }) => Promise<{ ok: true; data: ClinicLeaveRequest } | { ok: false; error: string }>>(() => first.promise);
    const actions = { request: ask, early: vi.fn(), cancel: vi.fn() } as unknown as LeaveActions;
    render(<LeaveAsk data={data()} upcoming={[session("s1"), session("s2")]} actions={actions} send={send} asked={new Set()} />);
    await act(async () => fill());
    await act(async () => first.resolve({ ok: false, error: "Request timed out." }));
    ask.mockImplementation(async () => ({ ok: true as const, data: request("real-1") }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send request" })));
    const ids = ask.mock.calls.map((c) => c[0].clientId);
    expect(ids[0]).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
    expect(ids[1]).toBe(ids[0]);
  });

  it("leave early sends a client id, the same again after a failure", async () => {
    const first = deferred<{ ok: false; error: string }>();
    const early = vi.fn<(b: { clientId?: string }) => Promise<{ ok: true; data: ClinicLeaveRequest } | { ok: false; error: string }>>(() => first.promise);
    const actions = { request: vi.fn(), early, cancel: vi.fn() } as unknown as LeaveActions;
    render(<LeaveAsk data={data()} upcoming={[session("s1")]} actions={actions} send={send} asked={new Set()} />);
    const fillEarly = () => {
      fireEvent.change(screen.getByLabelText("Session"), { target: { value: "s1" } });
      fireEvent.change(screen.getByLabelText("Leave at"), { target: { value: "11:00" } });
      fireEvent.change(screen.getAllByRole("textbox", { name: "Reason" }).at(-1)!, { target: { value: "Doctor" } });
      fireEvent.click(screen.getByRole("button", { name: "Ask to leave early" }));
    };
    await act(async () => fillEarly());
    await act(async () => first.resolve({ ok: false, error: "Request timed out." }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Ask to leave early" })));
    const ids = early.mock.calls.map((c) => c[0].clientId);
    expect(ids[0]).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
    expect(ids[1]).toBe(ids[0]);
  });
});

describe("no leaves left and days off OPD, from the Leave view", () => {
  const daysOff = { ranges: [], editableFrom: "2026-12-22", today: "2026-12-20", maxDays: 31, reasonMax: 300 };
  const none = (): ClinicMyLeave => ({ v: 1, cohortId: "c", balance: { allowance: 2, used: 2, pending: 0, left: 0 }, requests: [] });

  it("with no leaves left a session request still goes to the admin, and the reason may be long", async () => {
    const actions: LeaveActions = { request: vi.fn(async () => ({ ok: true as const, data: request("x") })), early: vi.fn(), cancel: vi.fn() };
    render(<LeaveAsk data={none()} upcoming={[session("s1")]} actions={actions} send={send} asked={new Set()} />);
    // The reason may be long: up to 500 letters.
    expect(screen.getAllByRole("textbox", { name: /Reason/ })[0]).toHaveAttribute("maxlength", "500");
    await act(async () => fill());
    expect(actions.request).toHaveBeenCalledWith(expect.objectContaining({ sessionIds: ["s1"], reason: "Fever" }));
  });

  it("no days off choice when the server sends none (no OPD yet, or an older server)", () => {
    const actions: LeaveActions = { request: vi.fn(), early: vi.fn(), cancel: vi.fn(), daysOff: { add: vi.fn(), remove: vi.fn() } };
    render(<LeaveAsk data={data()} upcoming={[session("s1")]} actions={actions} send={send} asked={new Set()} />);
    expect(screen.queryByRole("radio", { name: "Days off OPD" })).toBeNull();
  });

  it("days off: picks dates and a reason, says the admin decides when it starts soon, and sends ask", async () => {
    const add = vi.fn(async () => ({ ok: true as const, data: { range: { id: "g1", from: "2026-12-21", to: "2026-12-24", days: 4, status: "pending" as const, reason: "Fever", byAdmin: false, createdAt: "2026-12-20T05:00:00Z" } } }));
    const actions: LeaveActions = { request: vi.fn(), early: vi.fn(), cancel: vi.fn(), daysOff: { add, remove: vi.fn() } };
    render(<LeaveAsk data={{ ...none(), daysOff }} upcoming={[session("s1")]} actions={actions} send={send} asked={new Set()} />);
    fireEvent.click(screen.getByRole("radio", { name: "Days off OPD" }));
    fireEvent.change(screen.getByLabelText("First day off"), { target: { value: "2026-12-21" } });
    fireEvent.change(screen.getByLabelText("Last day off"), { target: { value: "2026-12-24" } });
    expect(screen.getByText(/so the admin decides\. It does not use a leave\./)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Send request" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Write the reason, so the admin can decide.");
    fireEvent.change(screen.getAllByRole("textbox", { name: /Reason/ })[0], { target: { value: "Fever since last night" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send request" })));
    expect(add).toHaveBeenCalledWith({ from: "2026-12-21", to: "2026-12-24", reason: "Fever since last night", ask: true });
    expect(screen.getByText(/The admin reads your reason and decides/)).toBeInTheDocument();
  });
});

describe("ask for leave on the calendar", () => {
  // Wed 13, Thu 14, Fri 15 Jan; Wed 20 Jan has two sessions; Fri 22 Jan.
  const jan = () => [session("s13", "2027-01-13"), session("s14", "2027-01-14"), session("s15", "2027-01-15"), session("s20", "2027-01-20"), { ...session("s20b", "2027-01-20"), start: "15:00" } as ClinicMySession, session("s22", "2027-01-22")];
  const actions = (): LeaveActions => ({ request: vi.fn(async () => ({ ok: true as const, data: request("new") })), early: vi.fn(), cancel: vi.fn() });
  const count = () => screen.getByTestId("leave-count").textContent;
  const spanMode = () => fireEvent.click(screen.getByRole("radio", { name: "Several days in a row" }));

  const renderAsk = (upcoming: ClinicMySession[], a: LeaveActions = actions()) => render(<LeaveAsk data={data()} upcoming={upcoming} actions={a} send={send} asked={new Set()} />);

  it("only days with a session can be tapped; the others are greyed", () => {
    renderAsk(jan());
    expect(screen.getByText("January 2027")).toBeInTheDocument();
    expect(day("2027-01-13")).not.toBeNull();
    expect(day("2027-01-16")).toBeNull();
    expect(day("2027-01-21")).toBeNull();
    expect(count()).toBe("No days picked yet.");
    expect(screen.getByTestId("leave-help").textContent).toBe("Tap the days you will miss. Tap again to undo.");
  });

  it("separate single days: listed, counted one leave per session, tap again to undo", () => {
    renderAsk(jan());
    fireEvent.click(day("2027-01-13")!);
    expect(count()).toBe("This uses 1 leave. You have 3 left.");
    fireEvent.click(day("2027-01-20")!);
    expect(screen.getByRole("button", { name: "Remove 13 Jan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove 20 Jan" })).toBeInTheDocument();
    expect(screen.getByText("2 sessions")).toBeInTheDocument();
    expect(count()).toBe("This uses 3 leaves. You have 3 left.");
    expect(screen.queryByTestId("leave-over")).toBeNull();
    fireEvent.click(day("2027-01-13")!);
    expect(count()).toBe("This uses 2 leaves. You have 3 left.");
  });

  it("several days in a row: tap the first day, then the last (13 to 15 Jan)", () => {
    renderAsk(jan());
    spanMode();
    expect(screen.getByTestId("leave-help").textContent).toBe("Tap the first day you will miss.");
    fireEvent.click(day("2027-01-13")!);
    expect(screen.getByTestId("leave-help").textContent).toBe("Now tap the last day.");
    fireEvent.click(day("2027-01-15")!);
    expect(screen.getByRole("button", { name: "Remove 13 to 15 Jan" })).toBeInTheDocument();
    expect(screen.getByText("3 days")).toBeInTheDocument();
    expect(count()).toBe("This uses 3 leaves. You have 3 left.");
  });

  it("over the limit: says so plainly and still lets the student ask", async () => {
    const a = actions();
    renderAsk(jan(), a);
    spanMode();
    fireEvent.click(day("2027-01-13")!);
    fireEvent.click(day("2027-01-22")!);
    expect(count()).toBe("This uses 6 leaves. You have 3 left.");
    expect(screen.getByTestId("leave-over").textContent).toBe("You have 3 leaves left. You can still ask. If the admin approves, your attendance is not cut.");
    fireEvent.change(screen.getAllByRole("textbox", { name: "Reason" })[0], { target: { value: "Family wedding" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send request" })));
    expect(a.request).toHaveBeenCalledWith(expect.objectContaining({ sessionIds: ["s13", "s14", "s15", "s20", "s20b", "s22"] }));
  });

  it("a stretch and single days together, one removed: sends the session ids of the days left, earliest first", async () => {
    const a = actions();
    renderAsk(jan(), a);
    spanMode();
    fireEvent.click(day("2027-01-15")!);
    fireEvent.click(day("2027-01-13")!);
    fireEvent.click(screen.getByRole("radio", { name: "One day at a time" }));
    fireEvent.click(day("2027-01-22")!);
    fireEvent.click(day("2027-01-20")!);
    expect(count()).toBe("This uses 6 leaves. You have 3 left.");
    fireEvent.click(screen.getByRole("button", { name: "Remove 20 Jan" }));
    expect(count()).toBe("This uses 4 leaves. You have 3 left.");
    fireEvent.change(screen.getAllByRole("textbox", { name: "Reason" })[0], { target: { value: "Exams" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send request" })));
    expect(a.request).toHaveBeenCalledWith({ sessionIds: ["s13", "s14", "s15", "s22"], reason: "Exams", clientId: expect.stringMatching(/^lv-/) });
  });

  it("no day picked: asks for one, sends nothing", () => {
    const a = actions();
    renderAsk(jan(), a);
    fireEvent.change(screen.getAllByRole("textbox", { name: "Reason" })[0], { target: { value: "Exams" } });
    fireEvent.click(screen.getByRole("button", { name: "Send request" }));
    expect(screen.getByRole("alert").textContent).toBe("Pick at least one day.");
    expect(a.request).not.toHaveBeenCalled();
  });

  it("one month at a time, with arrows to the next month", () => {
    renderAsk([...jan(), session("f1", "2027-02-03")]);
    expect(screen.getByTestId("leave-month").textContent).toBe("January 2027");
    expect(day("2027-02-03")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByTestId("leave-month").textContent).toBe("February 2027");
    expect(day("2027-02-03")).not.toBeNull();
  });
});
