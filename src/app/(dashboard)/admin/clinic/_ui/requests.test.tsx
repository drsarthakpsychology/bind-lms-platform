// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PATIENT_DETAILS } from "@/components/clinic/format";
import { PAPER_REASONS, paperSentence } from "@/lib/admin/decision-words";
import type { ClinicAdminVisitCase, ClinicAdminVisitCases, ClinicRequestItem, ClinicRequests } from "@/lib/app-api/contract";
import { Requests, leavesLine } from "./requests";
import { VisitCases } from "./visit-cases";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined, push }) }));
const push = vi.hoisted(() => vi.fn());
const toastMock = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn(), warning: vi.fn() }));
vi.mock("sonner", () => ({ toast: toastMock }));
beforeEach(() => vi.clearAllMocks());

const item = (o: Partial<ClinicRequestItem>): ClinicRequestItem => ({ id: "l1", section: "leave", source: "leave", userId: "u1", name: "Asha Rao", roll: null, what: "Case discussion, Sat 26 Dec, 10:00", reason: "Family", status: "waiting", note: null, createdAt: "x", decidedAt: null, leaves: { uses: 1, left: 0, over: true }, ...o });
const data = (o: Partial<ClinicRequests["sections"]> = {}, canWrite = true): ClinicRequests => ({ v: 1, cohorts: [], cohortId: "c1", canWrite, sections: { leave: { waiting: [], decided: [] }, opd: { waiting: [], decided: [] }, online: { waiting: [], decided: [] }, ...o } });

describe("Requests page", () => {
  it("says what it costs", () => {
    expect(leavesLine(null)).toBeNull();
    expect(leavesLine({ uses: 1, left: 2, over: false })).toBe("Uses 1 leave, 2 left");
    expect(leavesLine({ uses: 2, left: 0, over: true })).toBe("Uses 2 leaves, none left");
  });

  it("three parts; Approve acts at once and Undo takes it back", async () => {
    const decide = vi.fn(async (b: { decision: string }) => ({ ok: true as const, data: { ok: true as const, status: b.decision === "approve" ? ("approved" as const) : ("waiting" as const), message: "Accepted. The student is told." } }));
    render(<Requests data={data({ leave: { waiting: [item({})], decided: [] } })} decide={decide} />);
    expect(screen.getByText("More than allowed")).toBeTruthy();
    expect(screen.getByText("No OPD leave waiting.")).toBeTruthy();
    expect(screen.getByText("No online requests waiting.")).toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /^Accept/ })));
    expect(decide).toHaveBeenCalledWith({ source: "leave", id: "l1", decision: "approve" });
    const undo = toastMock.success.mock.calls.at(-1)![1].action;
    expect(undo.label).toBe("Take it back");
    await act(async () => undo.onClick());
    expect(decide).toHaveBeenLastCalledWith({ source: "leave", id: "l1", decision: "take_back" });
  });

  it("Decline takes an optional reason; a decided one has Take back; View Admin only reads", async () => {
    const decide = vi.fn(async () => ({ ok: true as const, data: { ok: true as const, status: "declined" as const, message: "Declined." } }));
    const d = { online: { waiting: [item({ id: "o1", source: "online", section: "online", leaves: null })], decided: [item({ id: "o2", source: "online", section: "online", status: "approved", leaves: null })] } };
    const { unmount } = render(<Requests data={data(d)} decide={decide} />);
    fireEvent.click(screen.getByRole("button", { name: /^Decline/ }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Come in person" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Decline" })));
    expect(decide).toHaveBeenCalledWith({ source: "online", id: "o1", decision: "decline", note: "Come in person" });
    await act(async () => fireEvent.click(screen.getByText("Take back")));
    expect(decide).toHaveBeenLastCalledWith({ source: "online", id: "o2", decision: "take_back" });
    unmount();
    render(<Requests data={data(d, false)} decide={decide} />);
    expect(screen.queryByRole("button", { name: /Accept|Decline/ })).toBeNull();
    expect(screen.queryByText("Take back")).toBeNull();
  });
});

describe("Requests page, OPD days", () => {
  const change = (o: Partial<ClinicRequestItem> = {}) => item({ id: "c1", section: "opd", source: "change", what: "Move to the evening", leaves: null, partners: { names: "Ravi", note: "Ravi asked for the morning." }, ...o });

  it("travel partners: one Approve that moves them together, and it says who", async () => {
    const decide = vi.fn(async () => ({ ok: true as const, data: { ok: true as const, status: "approved" as const, message: "Accepted. The student is told." } }));
    render(<Requests data={data({ opd: { waiting: [change()], decided: [] } })} decide={decide} />);
    expect(screen.getByText("Travels with Ravi, so they move together. Ravi asked for the morning.")).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /^Accept/ })).toHaveLength(1);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /^Accept/ })));
    expect(decide).toHaveBeenCalledWith({ source: "change", id: "c1", decision: "approve", partners: "together" });
  });

  it("a day that could not be put back: said plainly, with the way to give one", async () => {
    const decide = vi.fn(async () => ({ ok: true as const, data: { ok: true as const, status: "waiting" as const, message: "It is waiting again. But the OPD day on Mon, 21 Dec could not be put back. Give the student a day.", giveDay: { userId: "u1", dates: ["2026-12-21"] } } }));
    render(<Requests data={data({ opd: { waiting: [], decided: [change({ status: "approved" })] } })} decide={decide} />);
    await act(async () => fireEvent.click(screen.getByText("Take back")));
    expect(toastMock.success.mock.calls.at(-1)![0]).toContain("could not be put back");
    expect(toastMock.warning).toHaveBeenCalledWith("Asha Rao needs an OPD day.", expect.anything());
    toastMock.warning.mock.calls.at(-1)![1].action.onClick();
    expect(push).toHaveBeenCalledWith("/admin/clinic/opd-day?cohort=c1&student=u1");
  });

  it("a student who needs a day stays as a row, and it opens the picker with them picked", () => {
    render(<Requests data={{ ...data({}), needsDay: [{ userId: "u1", name: "Asha Rao", dates: ["2026-12-21"] }] }} decide={vi.fn()} />);
    expect(screen.getByRole("link", { name: "Give Asha Rao a day" }).getAttribute("href")).toBe("/admin/clinic/opd-day?cohort=c1&student=u1");
  });

  it("a cancelled OPD: says so, with the suggested day, and opens the picker on it", () => {
    render(<Requests data={{ ...data({}), needsDay: [{ userId: "u1", name: "Asha Rao", dates: ["2026-12-21"], cancelled: ["2026-12-21"], suggested: { date: "2026-12-24", batch: "morning" } }] }} decide={vi.fn()} />);
    expect(screen.getByText(/^OPD cancelled on .*21 Dec.*Suggested: .*24 Dec.*, morning$/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Give Asha Rao a day" }).getAttribute("href")).toBe("/admin/clinic/opd-day?cohort=c1&student=u1&date=2026-12-24&batch=morning");
  });
});

describe("Case PDFs", () => {
  const v: ClinicAdminVisitCase = { assignmentId: "a1", date: "2026-12-21", batch: "morning", start: null, end: null, state: "waiting", cases: 2, paperId: "p1", fileName: null, sentAt: null, note: null, canSend: false, userId: "u1", name: "Asha Rao", roll: null, attendance: "none" };
  const list = (o: Partial<ClinicAdminVisitCases>): ClinicAdminVisitCases => ({ v: 1, ready: true, cohorts: [], cohortId: "c1", waiting: [], sentBack: [], accepted: [], notSent: [], ...o });

  it("Accept is one tap with Undo; Send back needs what to fix", async () => {
    const decide = vi.fn(async () => ({ ok: true as const, data: { state: "accepted" as const, message: "Accepted. 2 cases counted. Marked present." } }));
    render(<VisitCases data={list({ waiting: [v] })} actions={{ decide, link: vi.fn() }} write />);
    const row = within(screen.getByRole("list", { name: "Case PDFs to accept" }));
    expect(row.getByText("2 cases")).toBeTruthy();
    await act(async () => fireEvent.click(row.getByRole("button", { name: /^Accept/ })));
    expect(decide).toHaveBeenCalledWith("p1", { decision: "accept", cases: 2 });
    await act(async () => toastMock.success.mock.calls.at(-1)![1].action.onClick());
    expect(decide).toHaveBeenLastCalledWith("p1", { decision: "take_back" });
    fireEvent.click(row.getByRole("button", { name: "Send back" }));
    await act(async () => fireEvent.click(row.getByRole("button", { name: "Send back" })));
    expect(row.getByRole("alert").textContent).toBe("Write what the student has to fix.");
    fireEvent.change(row.getByRole("textbox"), { target: { value: "Page 2 is missing" } });
    await act(async () => fireEvent.click(row.getByRole("button", { name: "Send back" })));
    expect(decide).toHaveBeenLastCalledWith("p1", { decision: "send_back", note: "Page 2 is missing" });
  });

  it("the app's ready reasons write the sentence; words of his own are left alone", async () => {
    const decide = vi.fn(async () => ({ ok: true as const, data: { state: "sent_back" as const, message: "Sent back." } }));
    render(<VisitCases data={list({ waiting: [v] })} actions={{ decide, link: vi.fn() }} write />);
    expect(screen.getByText(PATIENT_DETAILS.check)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Send back" }));
    fireEvent.click(screen.getByRole("button", { name: "Patient name is visible" }));
    fireEvent.click(screen.getByRole("button", { name: "Pages are missing" }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send back" })));
    expect(decide).toHaveBeenCalledWith("p1", { decision: "send_back", note: paperSentence([PAPER_REASONS[1]!, PAPER_REASONS[2]!], v.date) });
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "My own words" } });
    expect(screen.getByRole("button", { name: "Wrong case" })).toBeDisabled();
    expect(screen.getByRole("textbox")).toHaveValue("My own words");
  });

  it("without the permission: Open PDF only", () => {
    render(<VisitCases data={list({ waiting: [v] })} actions={{ decide: vi.fn(), link: vi.fn() }} write={false} />);
    expect(screen.queryByRole("button", { name: /Accept|Send back/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Open PDF" })).toBeTruthy();
  });
});
