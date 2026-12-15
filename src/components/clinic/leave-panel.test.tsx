// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

import type { ClinicLeaveRequest, ClinicMyLeave, ClinicMySession } from "@/lib/clinic/types";
import { LeavePanel, applyLeaveChange, draftRequest, type LeaveActions } from "./leave-panel";

const session = (id: string): ClinicMySession =>
  ({
    id,
    date: "2026-12-20",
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

function fill() {
  fireEvent.click(screen.getByRole("checkbox", { name: /Ward round s1/ }));
  fireEvent.change(screen.getAllByRole("textbox", { name: "Reason" })[0], { target: { value: "Fever" } });
  fireEvent.click(screen.getByRole("button", { name: "Send request" }));
}

describe("asking for leave answers on the tap", () => {
  it("the request shows at once with Sent, before the server answers; kept when it says yes", async () => {
    const answer = deferred<{ ok: true; data: ClinicLeaveRequest }>();
    const actions: LeaveActions = { request: vi.fn(() => answer.promise), early: vi.fn(), cancel: vi.fn() };
    render(<LeavePanel data={data()} upcoming={[session("s1"), session("s2")]} actions={actions} />);
    await act(async () => fill());
    // Before the answer: in My requests, out of the picker, the band says Sent.
    expect(screen.getByText("Sent")).toBeInTheDocument();
    expect(screen.queryByText("No requests yet.")).toBeNull();
    expect(screen.queryByRole("checkbox", { name: /Ward round s1/ })).toBeNull();
    await act(async () => answer.resolve({ ok: true, data: request("real-1") }));
    expect(refresh).toHaveBeenCalled();
    expect(screen.getByText("Sent")).toBeInTheDocument();
    expect(screen.queryByText("No requests yet.")).toBeNull();
  });

  it("a failure takes it back and says why, with the form filled again", async () => {
    const answer = deferred<{ ok: false; error: string }>();
    const actions: LeaveActions = { request: vi.fn(() => answer.promise), early: vi.fn(), cancel: vi.fn() };
    render(<LeavePanel data={data()} upcoming={[session("s1")]} actions={actions} />);
    await act(async () => fill());
    expect(screen.queryByText("No requests yet.")).toBeNull();
    await act(async () => answer.resolve({ ok: false, error: "Leave is closed for this week." }));
    expect(screen.getByRole("alert").textContent).toBe("Not sent. Leave is closed for this week.");
    expect(screen.getByText("No requests yet.")).toBeInTheDocument();
    expect(screen.queryByText("Sent")).toBeNull();
    expect((screen.getByRole("checkbox", { name: /Ward round s1/ }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getAllByRole("textbox", { name: "Reason" })[0] as HTMLTextAreaElement).value).toBe("Fever");
  });

  it("sending again after a failure uses the same client id; a new form after success gets a new one", async () => {
    const first = deferred<{ ok: false; error: string }>();
    const ask = vi.fn<(b: { clientId?: string }) => Promise<{ ok: true; data: ClinicLeaveRequest } | { ok: false; error: string }>>(() => first.promise);
    const actions = { request: ask, early: vi.fn(), cancel: vi.fn() } as unknown as LeaveActions;
    render(<LeavePanel data={data()} upcoming={[session("s1"), session("s2")]} actions={actions} />);
    await act(async () => fill());
    await act(async () => first.resolve({ ok: false, error: "Request timed out." }));
    ask.mockImplementation(async () => ({ ok: true as const, data: request("real-1") }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send request" })));
    const ids = ask.mock.calls.map((c) => c[0].clientId);
    expect(ids[0]).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
    expect(ids[1]).toBe(ids[0]);
    await act(async () => {
      fireEvent.click(screen.getByRole("checkbox", { name: /Ward round s2/ }));
      fireEvent.change(screen.getAllByRole("textbox", { name: "Reason" })[0], { target: { value: "Exam" } });
      fireEvent.click(screen.getByRole("button", { name: "Send request" }));
    });
    expect(ask.mock.calls[2]![0].clientId).not.toBe(ids[0]);
  });

  it("leave early sends a client id, the same again after a failure", async () => {
    const first = deferred<{ ok: false; error: string }>();
    const early = vi.fn<(b: { clientId?: string }) => Promise<{ ok: true; data: ClinicLeaveRequest } | { ok: false; error: string }>>(() => first.promise);
    const actions = { request: vi.fn(), early, cancel: vi.fn() } as unknown as LeaveActions;
    render(<LeavePanel data={data()} upcoming={[session("s1")]} actions={actions} />);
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

  it("withdraw shows at once, and goes back with words when it fails", async () => {
    const answer = deferred<{ ok: false; error: string }>();
    const actions: LeaveActions = { request: vi.fn(), early: vi.fn(), cancel: vi.fn(() => answer.promise) };
    render(<LeavePanel data={data([request("r1")])} upcoming={[]} actions={actions} />);
    expect(screen.getByRole("button", { name: "Withdraw" })).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Withdraw" })));
    expect(screen.queryByRole("button", { name: "Withdraw" })).toBeNull();
    await act(async () => answer.resolve({ ok: false, error: "Already decided." }));
    expect(screen.getByRole("button", { name: "Withdraw" })).toBeInTheDocument();
    expect(screen.getByRole("alert").textContent).toBe("Not withdrawn. Already decided.");
  });
});
