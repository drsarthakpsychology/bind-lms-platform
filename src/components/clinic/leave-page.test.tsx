// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

import type { ClinicLeaveRequest, ClinicMyLeave, ClinicMyOnline, ClinicMySession, ClinicOnlineRequest } from "@/lib/clinic/types";
import { LeavePage } from "./leave-page";
import { draftRequest, type LeaveActions } from "./leave-panel";
import type { OnlineActions } from "./online-panel";

beforeEach(() => {
  refresh.mockClear();
  vi.spyOn(window.history, "replaceState").mockImplementation(() => undefined);
});

const session = (id: string, date = "2026-12-20"): ClinicMySession =>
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

const onlineRequest = (id: string, over: Partial<ClinicOnlineRequest> = {}): ClinicOnlineRequest => ({
  id,
  userId: "",
  cohortId: "c",
  session: { id: "oc1", date: "2026-12-20", start: "10:00", end: "12:00", title: "Ward round", kind: "class" },
  reason: null,
  status: "pending",
  decidedAt: null,
  decisionNote: null,
  createdAt: "2026-12-19T05:00:00Z",
  canWithdraw: true,
  ...over,
});

const onlineData = (): ClinicMyOnline => ({
  v: 1,
  ready: true,
  cohortId: "c",
  choices: [{ id: "oc1", date: "2026-12-20", start: "10:00", end: "12:00", title: "Ward round", kind: "class", askUntil: "2026-12-22T00:00:00Z", past: false }],
  requests: [],
});

const leaveActions = (): LeaveActions => ({ request: vi.fn(async () => ({ ok: true as const, data: request("new") })), early: vi.fn(), cancel: vi.fn() });
const onlineActions = (): OnlineActions => ({ request: vi.fn(async () => ({ ok: true as const, data: { requests: [onlineRequest("on-new")] } })), withdraw: vi.fn(async () => ({ ok: true as const, data: { withdrawn: true } })) });

function deferred<T>() {
  let resolve!: (v: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
}

const day = (d: string) => document.querySelector<HTMLButtonElement>(`[data-testid="leave-cal"] button[data-date="${d}"]`);

function renderPage(over: Partial<Parameters<typeof LeavePage>[0]> = {}) {
  return render(
    <LeavePage
      data={data()}
      upcoming={[session("s1"), session("s2")]}
      actions={leaveActions()}
      onlineActions={onlineActions()}
      initialView="leave"
      {...over}
    />,
  );
}

describe("the Leave page views", () => {
  it("shows the balance line and three tabs, opening on I can't come", () => {
    renderPage();
    expect(screen.getByText("leaves left")).toBeInTheDocument();
    expect(screen.getByText(/Allowed 4 · Used 1/)).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "I can't come" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("heading", { name: "Which day can't you come?" })).toBeInTheDocument();
  });

  it("switches to My requests and shows the history; the leave form stays mounted", () => {
    renderPage({ data: data([request("r1", { createdAt: "2026-12-01T00:00:00Z" })]) });
    fireEvent.click(screen.getByRole("tab", { name: "My requests" }));
    expect(screen.getByRole("heading", { name: "My requests" })).toBeInTheDocument();
    expect(screen.getByText("1 leave")).toBeInTheDocument();
  });

  it("opens the requests view from a deep link (view=requests)", () => {
    renderPage({ data: data([request("r1", { createdAt: "2026-12-01T00:00:00Z" })]), initialView: "requests" });
    expect(screen.getByRole("tab", { name: "My requests" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("1 leave")).toBeInTheDocument();
  });

  it("opens the online view from a deep link when online is switched on", () => {
    renderPage({ online: onlineData(), initialView: "online" });
    expect(screen.getByRole("tab", { name: "Attend online" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("heading", { name: "Attend online" })).toBeInTheDocument();
  });

  it("keeps a draft when switching away and back", () => {
    renderPage();
    fireEvent.change(screen.getAllByRole("textbox", { name: "Reason" })[0], { target: { value: "Family wedding" } });
    fireEvent.click(screen.getByRole("tab", { name: "My requests" }));
    fireEvent.click(screen.getByRole("tab", { name: "I can't come" }));
    expect((screen.getAllByRole("textbox", { name: "Reason" })[0] as HTMLTextAreaElement).value).toBe("Family wedding");
  });

  it("says online is not switched on when the server sends none", () => {
    renderPage();
    fireEvent.click(screen.getByRole("tab", { name: "Attend online" }));
    expect(screen.getByText("Online attendance is not switched on yet.")).toBeInTheDocument();
  });
});

describe("an ended batch on the Leave page", () => {
  it("shows the ended line, no forms, and keeps the history", () => {
    renderPage({ data: data([request("r1", { createdAt: "2026-12-01T00:00:00Z" })]), ended: "Your batch has ended, so new leave and online attendance requests are closed. Your history stays here." });
    expect(screen.getByText("Your batch has ended, so new leave and online attendance requests are closed. Your history stays here.")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Which day can't you come?" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Send request" })).toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: "My requests" }));
    expect(screen.getByText("1 leave")).toBeInTheDocument();
  });
});

describe("asking for leave answers on the tap", () => {
  it("the request shows at once with Sent, before the server answers; kept when it says yes", async () => {
    const answer = deferred<{ ok: true; data: ClinicLeaveRequest }>();
    const a = leaveActions();
    a.request = vi.fn(() => answer.promise);
    renderPage({ actions: a });
    fireEvent.click(day("2026-12-20")!);
    fireEvent.change(screen.getAllByRole("textbox", { name: "Reason" })[0], { target: { value: "Fever" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send request" })));
    expect(screen.getByText("Sent")).toBeInTheDocument();
    expect(day("2026-12-20")).toBeNull();
    await act(async () => answer.resolve({ ok: true, data: request("real-1") }));
    expect(refresh).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("tab", { name: "My requests" }));
    expect(screen.getByText("1 leave")).toBeInTheDocument();
  });

  it("a failure takes it back and says why, with the form filled again", async () => {
    const answer = deferred<{ ok: false; error: string }>();
    const a = leaveActions();
    a.request = vi.fn(() => answer.promise);
    renderPage({ actions: a });
    fireEvent.click(day("2026-12-20")!);
    fireEvent.change(screen.getAllByRole("textbox", { name: "Reason" })[0], { target: { value: "Fever" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send request" })));
    await act(async () => answer.resolve({ ok: false, error: "Leave is closed for this week." }));
    expect(screen.getByRole("alert").textContent).toBe("Not sent. Leave is closed for this week.");
    expect(day("2026-12-20")!.getAttribute("aria-pressed")).toBe("true");
    expect((screen.getAllByRole("textbox", { name: "Reason" })[0] as HTMLTextAreaElement).value).toBe("Fever");
  });
});

describe("withdraw from My requests", () => {
  it("shows at once, and goes back with words when it fails", async () => {
    const answer = deferred<{ ok: false; error: string }>();
    const a = leaveActions();
    a.cancel = vi.fn(() => answer.promise);
    renderPage({ data: data([request("r1")]), actions: a, initialView: "requests" });
    fireEvent.click(screen.getByRole("button", { name: "Withdraw" }));
    expect(screen.queryByRole("button", { name: "Withdraw" })).toBeNull();
    await act(async () => answer.resolve({ ok: false, error: "Already decided." }));
    expect(screen.getByRole("button", { name: "Withdraw" })).toBeInTheDocument();
    expect(screen.getByRole("alert").textContent).toBe("Not withdrawn. Already decided.");
  });

  it("days off show in My requests and a waiting one can be taken back", async () => {
    const remove = vi.fn(async () => ({ ok: true as const, data: {} }));
    const daysOff = { ranges: [{ id: "g1", from: "2026-12-28", to: "2027-01-02", days: 6, status: "pending" as const, reason: "Exams at college", byAdmin: false, createdAt: "2026-12-20T05:00:00Z" }], editableFrom: "2026-12-22", today: "2026-12-20", maxDays: 31, reasonMax: 300 };
    const a = leaveActions();
    a.daysOff = { add: vi.fn(), remove };
    renderPage({ data: { ...data(), daysOff }, actions: a, initialView: "requests" });
    expect(screen.getByText("Days off OPD", { selector: "span" })).toBeInTheDocument();
    expect(screen.getByText("Exams at college")).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Take back" })));
    expect(remove).toHaveBeenCalledWith("g1");
  });

  it("online requests join My requests and a waiting one can be withdrawn", async () => {
    const oa = onlineActions();
    const answer = deferred<{ ok: true; data: { withdrawn: true } }>();
    oa.withdraw = vi.fn(() => answer.promise);
    renderPage({ online: { ...onlineData(), requests: [onlineRequest("on-r1")] }, onlineActions: oa, initialView: "requests" });
    expect(screen.getByText("Ward round")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Withdraw" }));
    expect(screen.queryByRole("button", { name: "Withdraw" })).toBeNull();
    await act(async () => answer.resolve({ ok: true, data: { withdrawn: true } }));
    expect(refresh).toHaveBeenCalled();
  });
});

describe("attend online request", () => {
  it("picks a class, sends, and the request lands in My requests", async () => {
    const oa = onlineActions();
    renderPage({ online: onlineData(), onlineActions: oa, initialView: "online" });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Send request" }));
    expect(oa.request).toHaveBeenCalledWith(expect.objectContaining({ sessionIds: ["oc1"] }));
    expect(await screen.findByText("Sent")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "My requests" }));
    expect(screen.getByText("Ward round")).toBeInTheDocument();
  });
});
