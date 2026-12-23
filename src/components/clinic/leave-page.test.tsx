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
  Element.prototype.scrollIntoView = vi.fn();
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

const press = (name: string | RegExp) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));
const reason = () => screen.getByRole<HTMLTextAreaElement>("textbox");
/** A whole leave request, up to and with the send button. */
async function ask() {
  fireEvent.click(screen.getByRole("radio", { name: /^Leave I will miss/ }));
  await press("Next");
  fireEvent.click(day("2026-12-20")!);
  await press("Next");
  fireEvent.click(screen.getByRole("radio", { name: "Not well" }));
  await press("Check answers");
  await press("Send request");
}

describe("the Leave page views", () => {
  it("one start: what do you need; the balance waits in My requests", () => {
    renderPage();
    expect(screen.getByText("leaves left")).toBeInTheDocument();
    expect(screen.getByText(/Allowed 4 · Used 1/)).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Ask" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("radiogroup", { name: /What do you need/ })).toBeInTheDocument();
    expect(screen.queryByRole("radio", { name: /^Online/ })).toBeNull();
  });

  it("switches to My requests and shows the history; the leave form stays mounted", () => {
    renderPage({ data: data([request("r1", { createdAt: "2026-12-01T00:00:00Z" })]) });
    fireEvent.click(screen.getByRole("tab", { name: "What I asked for" }));
    expect(screen.getByRole("heading", { name: "What I asked for" })).toBeInTheDocument();
    expect(screen.getByText("1 leave")).toBeInTheDocument();
  });

  it("opens the requests view from a deep link (view=requests)", () => {
    renderPage({ data: data([request("r1", { createdAt: "2026-12-01T00:00:00Z" })]), initialView: "requests" });
    expect(screen.getByRole("tab", { name: "What I asked for" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("1 leave")).toBeInTheDocument();
  });

  it("a link to online opens on which class, with online already picked", async () => {
    renderPage({ online: onlineData(), initialView: "online" });
    expect(screen.getByRole("tab", { name: "Ask" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("group", { name: /Which class/ })).toBeInTheDocument();
    await press("Back");
    expect(screen.getByRole<HTMLInputElement>("radio", { name: /^Online/ }).checked).toBe(true);
  });

  it("keeps the answers when switching to My requests and back", async () => {
    renderPage();
    fireEvent.click(screen.getByRole("radio", { name: /^Leave I will miss/ }));
    await press("Next");
    fireEvent.click(day("2026-12-20")!);
    await press("Next");
    fireEvent.click(screen.getByRole("radio", { name: "Other" }));
    fireEvent.change(reason(), { target: { value: "Family wedding" } });
    fireEvent.click(screen.getByRole("tab", { name: "What I asked for" }));
    fireEvent.click(screen.getByRole("tab", { name: "Ask" }));
    expect(reason().value).toBe("Family wedding");
  });
});

describe("an ended batch on the Leave page", () => {
  it("shows the ended line, no forms, and keeps the history", () => {
    renderPage({ data: data([request("r1", { createdAt: "2026-12-01T00:00:00Z" })]), ended: "Your batch has ended, so new leave and online attendance requests are closed. Your history stays here." });
    expect(screen.getByText("Your batch has ended, so new leave and online attendance requests are closed. Your history stays here.")).toBeInTheDocument();
    expect(screen.queryByText("What do you need?")).toBeNull();
    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: "What I asked for" }));
    expect(screen.getByText("1 leave")).toBeInTheDocument();
  });
});

describe("asking for leave", () => {
  it("says Sending, then Sent; the request is in My requests", async () => {
    const answer = deferred<{ ok: true; data: ClinicLeaveRequest }>();
    const a = leaveActions();
    a.request = vi.fn(() => answer.promise);
    renderPage({ actions: a });
    await ask();
    expect(screen.getByRole("button", { name: "Sending…" })).toBeInTheDocument();
    await act(async () => answer.resolve({ ok: true, data: request("real-1") }));
    expect(screen.getByText("Sent")).toBeInTheDocument();
    expect(refresh).toHaveBeenCalled();
    await press("See my requests");
    expect(screen.getByText("1 leave")).toBeInTheDocument();
  });

  it("a failure says why, with every answer still there", async () => {
    const a = leaveActions();
    a.request = vi.fn(async () => ({ ok: false as const, error: "Leave is closed for this week." }));
    renderPage({ actions: a });
    await ask();
    expect(screen.getByRole("alert").textContent).toBe("Not sent. Leave is closed for this week.");
    expect(screen.getByText("20 Dec")).toBeInTheDocument();
    expect(screen.getByText("Not well")).toBeInTheDocument();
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
    await press("Next");
    await press("Check answers");
    await press("Send request");
    expect(oa.request).toHaveBeenCalledWith({ sessionIds: ["oc1"], reason: undefined, clientId: expect.stringMatching(/^on-/) });
    expect(await screen.findByText("Sent")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "What I asked for" }));
    expect(screen.getByText("Ward round")).toBeInTheDocument();
  });
});
