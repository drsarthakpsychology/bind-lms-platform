// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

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

/** jsdom has no layout: the form scrolls and focuses on every step. */
beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
  window.localStorage.clear();
});

const press = (name: string | RegExp) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));
/** What do you need? Then on to its first question. */
const need = async (name: RegExp) => {
  fireEvent.click(screen.getByRole("radio", { name }));
  await press("Next");
};
/** Other, in the student's own words. */
const write = (value: string) => {
  fireEvent.click(screen.getByRole("radio", { name: "Other" }));
  fireEvent.change(screen.getByRole("textbox"), { target: { value } });
};

/** A day on the leave calendar (a button only when it has a session to ask for). */
const day = (d: string) => document.querySelector<HTMLButtonElement>(`[data-testid="leave-cal"] button[data-date="${d}"]`);

async function fill() {
  await need(/^Leave I will miss/);
  fireEvent.click(day("2026-12-20")!);
  await press("Next");
  write("Fever");
  await press("Check answers");
  await press("Send request");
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
    expect(screen.queryByText("What do you need?")).toBeNull();
    expect(screen.queryByRole("button", { name: "Send request" })).toBeNull();
  });
});

describe("asking for leave", () => {
  it("sends a client id, the same again after a failure", async () => {
    const first = deferred<{ ok: false; error: string }>();
    const ask = vi.fn<(b: { clientId?: string }) => Promise<{ ok: true; data: ClinicLeaveRequest } | { ok: false; error: string }>>(() => first.promise);
    const actions = { request: ask, early: vi.fn(), cancel: vi.fn() } as unknown as LeaveActions;
    render(<LeaveAsk data={data()} upcoming={[session("s1"), session("s2")]} actions={actions} send={send} asked={new Set()} />);
    await fill();
    await act(async () => first.resolve({ ok: false, error: "Request timed out." }));
    ask.mockImplementation(async () => ({ ok: true as const, data: request("real-1") }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send request" })));
    const ids = ask.mock.calls.map((c) => c[0].clientId);
    expect(ids[0]).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
    expect(ids[1]).toBe(ids[0]);
  });

  it("leave early: session, time, why; the same client id again after a failure", async () => {
    const first = deferred<{ ok: false; error: string }>();
    const early = vi.fn<(b: { clientId?: string }) => Promise<{ ok: true; data: ClinicLeaveRequest } | { ok: false; error: string }>>(() => first.promise);
    const actions = { request: vi.fn(), early, cancel: vi.fn() } as unknown as LeaveActions;
    render(<LeaveAsk data={data()} upcoming={[session("s1")]} actions={actions} send={send} asked={new Set()} />);
    await need(/^Leave early/);
    fireEvent.click(screen.getByRole("radio", { name: /Ward round s1/ }));
    await press("Next");
    fireEvent.change(screen.getByLabelText(/When will you leave/), { target: { value: "11:00" } });
    await press("Next");
    write("Doctor");
    expect(screen.getByRole("textbox")).toHaveAttribute("maxlength", "180");
    await press("Check answers");
    await press("Send request");
    await act(async () => first.resolve({ ok: false, error: "Request timed out." }));
    expect(screen.getByRole("alert").textContent).toBe("Not sent. Request timed out.");
    early.mockImplementation(async () => ({ ok: true as const, data: request("real-1") }));
    await press("Send request");
    expect(early.mock.calls[0][0]).toEqual({ sessionId: "s1", leaveAt: "11:00", reason: "Doctor", clientId: expect.stringMatching(/^lv-[A-Za-z0-9_-]{5,61}$/) });
    expect(early.mock.calls[1][0]).toEqual(early.mock.calls[0][0]);
    expect(screen.getByText("Sent")).toBeInTheDocument();
  });
});

describe("no leaves left, and one place for every day", () => {
  const daysOff = { ranges: [], editableFrom: "2026-12-22", today: "2026-12-20", maxDays: 31, reasonMax: 300 };
  const none = (): ClinicMyLeave => ({ v: 1, cohortId: "c", balance: { allowance: 2, used: 2, pending: 0, left: 0 }, requests: [] });

  it("with no leaves left a session request still goes to the admin, and the reason may be long", async () => {
    const actions: LeaveActions = { request: vi.fn(async () => ({ ok: true as const, data: request("x") })), early: vi.fn(), cancel: vi.fn() };
    render(<LeaveAsk data={none()} upcoming={[session("s1")]} actions={actions} send={send} asked={new Set()} />);
    await need(/^Leave I will miss/);
    fireEvent.click(day("2026-12-20")!);
    await press("Next");
    // The reason may be long: up to 500 letters with the tapped word.
    write("Fever");
    expect(screen.getByRole("textbox")).toHaveAttribute("maxlength", "480");
    await press("Check answers");
    await press("Send request");
    expect(actions.request).toHaveBeenCalledWith(expect.objectContaining({ sessionIds: ["s1"], reason: "Fever" }));
  });

  it("every day with a class or OPD can be tapped whichever leave was picked, also one marked present too early, sent as one request", async () => {
    const opd = { ...session("o1", "2026-12-22"), kind: "opd_morning" } as ClinicMySession;
    const actions: LeaveActions = { request: vi.fn(async () => ({ ok: true as const, data: request("x") })), early: vi.fn(), cancel: vi.fn(), daysOff: { add: vi.fn(), remove: vi.fn() } };
    render(<LeaveAsk data={{ ...none(), daysOff }} upcoming={[{ ...session("s1", "2099-12-20"), my: { status: "present", leaveId: null } } as unknown as ClinicMySession, { ...opd, date: "2099-12-22" }]} actions={actions} send={send} asked={new Set()} />);
    await need(/^OPD leave/);
    fireEvent.click(day("2099-12-22")!);
    fireEvent.click(day("2099-12-20")!);
    await press("Next");
    write("Fever");
    await press("Check answers");
    expect(screen.getByText("20 Dec, 22 Dec")).toBeInTheDocument();
    await press("Send request");
    expect(actions.request).toHaveBeenCalledWith({ sessionIds: ["s1", "o1"], reason: "Fever", clientId: expect.stringMatching(/^lv-/) });
  });
});

describe("a reason by tap, and a day already picked", () => {
  const opd = () => ({ ...session("o1", "2027-02-05"), kind: "opd_morning" }) as ClinicMySession;
  const acts = (): LeaveActions => ({ request: vi.fn(async () => ({ ok: true as const, data: request("x") })), early: vi.fn(), cancel: vi.fn() });

  it("I can't come on a day: the reason comes first, one tap, then Send", async () => {
    const a = acts();
    render(<LeaveAsk data={data()} upcoming={[session("s1"), opd()]} actions={a} send={send} asked={new Set()} day="2027-02-05" />);
    fireEvent.click(screen.getByRole("radio", { name: "Exam or college" }));
    await press("Check answers");
    expect(screen.getByText("OPD leave")).toBeInTheDocument();
    expect(screen.getByText("5 Feb")).toBeInTheDocument();
    await press("Send request");
    expect(a.request).toHaveBeenCalledWith({ sessionIds: ["o1"], reason: "Exam or college", clientId: expect.stringMatching(/^lv-/) });
  });

  it("words are needed only for Other, and join the tapped one otherwise", async () => {
    const a = acts();
    render(<LeaveAsk data={data()} upcoming={[session("s1")]} actions={a} send={send} asked={new Set()} day="2026-12-20" />);
    await press("Check answers");
    expect(screen.getByRole("alert").textContent).toBe("Pick a reason.");
    fireEvent.click(screen.getByRole("radio", { name: "Other" }));
    await press("Check answers");
    expect(screen.getByRole("alert").textContent).toBe("Write a short reason.");
    fireEvent.click(screen.getByRole("radio", { name: "Family" }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "My sister's wedding" } });
    await press("Check answers");
    await press("Send request");
    expect(a.request).toHaveBeenCalledWith(expect.objectContaining({ sessionIds: ["s1"], reason: "Family. My sister's wedding" }));
  });

  it("a day with nothing to ask for opens the form from the start", () => {
    render(<LeaveAsk data={data()} upcoming={[session("s1")]} actions={acts()} send={send} asked={new Set()} day="2027-01-01" />);
    expect(screen.getByRole("radiogroup", { name: /What do you need/ })).toBeInTheDocument();
  });
});

describe("answers kept when the page closes", () => {
  it("come back on the next visit, and go once sent", async () => {
    const actions: LeaveActions = { request: vi.fn(async () => ({ ok: true as const, data: request("x") })), early: vi.fn(), cancel: vi.fn() };
    const page = () => render(<LeaveAsk data={data()} upcoming={[session("s1")]} actions={actions} send={send} asked={new Set()} draftKey="leave:u1" />);
    const first = page();
    await need(/^Leave I will miss/);
    fireEvent.click(day("2026-12-20")!);
    first.unmount();
    page();
    expect(screen.getByText("Your answers from before are back.")).toBeInTheDocument();
    await press("Next");
    expect(day("2026-12-20")!.getAttribute("aria-pressed")).toBe("true");
    await press("Next");
    write("Fever");
    await press("Check answers");
    await press("Send request");
    expect(actions.request).toHaveBeenCalledWith(expect.objectContaining({ sessionIds: ["s1"], reason: "Fever" }));
    expect(window.localStorage.length).toBe(0);
  });
});

describe("ask for leave on the calendar", async () => {
  // Wed 13, Thu 14, Fri 15 Jan; Wed 20 Jan has two sessions; Fri 22 Jan.
  const jan = () => [session("s13", "2027-01-13"), session("s14", "2027-01-14"), session("s15", "2027-01-15"), session("s20", "2027-01-20"), { ...session("s20b", "2027-01-20"), start: "15:00" } as ClinicMySession, session("s22", "2027-01-22")];
  const actions = (): LeaveActions => ({ request: vi.fn(async () => ({ ok: true as const, data: request("new") })), early: vi.fn(), cancel: vi.fn() });
  const count = () => screen.getByTestId("leave-count").textContent;
  const spanMode = () => fireEvent.click(screen.getByRole("radio", { name: "Several days in a row" }));

  const renderAsk = async (upcoming: ClinicMySession[], a: LeaveActions = actions()) => {
    render(<LeaveAsk data={data()} upcoming={upcoming} actions={a} send={send} asked={new Set()} />);
    await need(/^Leave I will miss/);
  };
  const sendWith = async (why: string) => {
    await press("Next");
    write(why);
    await press("Check answers");
    await press("Send request");
  };

  it("only days with a session can be tapped; the others are greyed", async () => {
    await renderAsk(jan());
    expect(screen.getByText("January 2027")).toBeInTheDocument();
    expect(day("2027-01-13")).not.toBeNull();
    expect(day("2027-01-16")).toBeNull();
    expect(day("2027-01-21")).toBeNull();
    expect(count()).toBe("");
    expect(screen.getByTestId("leave-help").textContent).toBe("Tap the days you will miss. Tap again to undo.");
  });

  it("separate single days: listed, counted one leave per session, tap again to undo", async () => {
    await renderAsk(jan());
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

  it("several days in a row: tap the first day, then the last (13 to 15 Jan)", async () => {
    await renderAsk(jan());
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
    await renderAsk(jan(), a);
    spanMode();
    fireEvent.click(day("2027-01-13")!);
    fireEvent.click(day("2027-01-22")!);
    expect(count()).toBe("This uses 6 leaves. You have 3 left.");
    expect(screen.getByTestId("leave-over").textContent).toBe("You have 3 leaves left. You can still ask. If the admin approves, your attendance is not cut.");
    await sendWith("Family wedding");
    expect(a.request).toHaveBeenCalledWith(expect.objectContaining({ sessionIds: ["s13", "s14", "s15", "s20", "s20b", "s22"] }));
  });

  it("a stretch and single days together, one removed: sends the session ids of the days left, earliest first", async () => {
    const a = actions();
    await renderAsk(jan(), a);
    spanMode();
    fireEvent.click(day("2027-01-15")!);
    fireEvent.click(day("2027-01-13")!);
    fireEvent.click(screen.getByRole("radio", { name: "One day at a time" }));
    fireEvent.click(day("2027-01-22")!);
    fireEvent.click(day("2027-01-20")!);
    expect(count()).toBe("This uses 6 leaves. You have 3 left.");
    fireEvent.click(screen.getByRole("button", { name: "Remove 20 Jan" }));
    expect(count()).toBe("This uses 4 leaves. You have 3 left.");
    await sendWith("Exams");
    expect(a.request).toHaveBeenCalledWith({ sessionIds: ["s13", "s14", "s15", "s22"], reason: "Exams", clientId: expect.stringMatching(/^lv-/) });
  });

  it("no day picked: asks for one, sends nothing", async () => {
    const a = actions();
    await renderAsk(jan(), a);
    await press("Next");
    expect(screen.getByRole("alert").textContent).toBe("Pick at least one day.");
    expect(a.request).not.toHaveBeenCalled();
  });

  it("one month at a time, with arrows to the next month", async () => {
    await renderAsk([...jan(), session("f1", "2027-02-03")]);
    expect(screen.getByTestId("leave-month").textContent).toBe("January 2027");
    expect(day("2027-02-03")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByTestId("leave-month").textContent).toBe("February 2027");
    expect(day("2027-02-03")).not.toBeNull();
  });
});
