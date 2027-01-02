// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ClinicAdminVisitCase, ClinicAttendanceRow, ClinicLiveAttendance } from "@/lib/app-api/contract";
import { VisitSend } from "@/components/clinic/visit-send";
import { localDate } from "@/lib/clinic/time";
import { OpdAttendance, cameLine } from "./opd-attendance";
import { VisitCases } from "./visit-cases";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));
vi.mock("sonner", () => ({ toast: Object.assign(() => undefined, { success: () => undefined, error: () => undefined }) }));
Element.prototype.scrollIntoView = vi.fn();
afterEach(() => {
  cleanup();
  localStorage.clear();
});
const press = (name: string | RegExp) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));
const ok = async () => ({ ok: true as const, data: { state: "accepted" as const, message: "Done." } });

const mine = (o: object = {}) => ({ assignmentId: "a1", date: "2026-12-21", batch: "morning" as const, start: null, end: null, state: "to_send" as const, cases: null, paperId: null, fileName: null, sentAt: null, note: null, canSend: true, files: [], ...o });
const page = (v: object) => ({ v: 1 as const, ready: true, cohortId: "c1", maxBytes: 1e7, visits: [v as never] });
const acts = () => ({ start: vi.fn(), send: vi.fn(), link: vi.fn(), noCase: vi.fn(async () => ({ ok: true as const, data: mine() as never })), takeBackNoCase: vi.fn(async () => ({ ok: true as const, data: mine() as never })) });

describe("I didn't get a case, the student's page", () => {
  it("a quiet second way under the button: one line that may stay empty, and Send", async () => {
    const a = acts();
    render(<VisitSend data={page(mine({ canNoCase: true }))} actions={a} />);
    await press("I didn't get a case");
    expect(document.querySelector('input[type="file"]')).toBeNull();
    await act(async () => void fireEvent.submit(document.querySelector("form")!));
    expect(a.noCase).toHaveBeenCalledWith("a1", {});
    expect(screen.getByRole("status").textContent).toContain("you went and got no case. Kavya checks it");
  });
  it("is not offered for a day it cannot be sent for", () => {
    render(<VisitSend data={page(mine())} actions={acts()} />);
    expect(screen.queryByText("I didn't get a case")).toBeNull();
  });
  it("while it waits: the words, take it back, or a case PDF in its place", async () => {
    const a = acts();
    render(<VisitSend data={page(mine({ state: "waiting", cases: 0, noCase: { note: "Nobody came" } }))} actions={a} />);
    expect(screen.getByText("You went and got no case")).toBeTruthy();
    expect(screen.getByText("Nobody came")).toBeTruthy();
    expect(screen.queryByText(/Open PDF|0 cases/)).toBeNull();
    await press("Take it back");
    expect(a.takeBackNoCase).toHaveBeenCalledWith("a1");
    await press("Send a case PDF");
    expect(document.querySelectorAll('input[type="file"]')).toHaveLength(1);
  });
});

const visit = (o: object = {}) => ({ state: "waiting", cases: 0, paperId: "d1", sentAt: "x", note: null, files: [], noCase: { note: "Nobody came" }, ...o });
const row = (o: object = {}) => ({ userId: "1", name: "Asha", roll: null, status: "upcoming", inAt: null, outAt: null, late: false, minutes: null, manual: false, note: null, earlyLeaveAt: null, visit: visit(), ...o }) as unknown as ClinicAttendanceRow;
const live = (rows: ClinicAttendanceRow[]) => ({ v: 1, session: { id: "s", date: localDate(Date.now()), start: "00:00", end: "23:59", kind: "opd_morning", title: "OPD Morning", status: "scheduled" }, open: false, lateMinutes: 10, rows, counts: {}, life: { dayReady: true, papersFirst: false, people: {}, gone: [] }, tracking: { ready: true, state: "closed", canStart: false } }) as unknown as ClinicLiveAttendance;
const csv = async () => ({ ok: true as const, data: { filename: "a.csv", csv: "" } });

describe("Went, got no case, the admin's pages", () => {
  it.each([false, true])("the OPD session (computer: %s): the words, reached, Accept and Send back, and nothing to open", async (wide) => {
    window.matchMedia = ((q: string) => ({ matches: wide, media: q, addEventListener: () => undefined, removeEventListener: () => undefined })) as never;
    const decide = vi.fn(ok);
    render(<OpdAttendance first={live([row()])} sessionId="s" canWrite bulk={vi.fn()} csv={csv} decide={decide} link={vi.fn()} load={async () => ({ ok: true, data: live([row()]) })} />);
    for (const t of ["Went, got no case", "Nobody came", "Did not tap reached", "No case"]) expect(screen.getByText(t)).toBeTruthy();
    expect(screen.queryByText(/Open PDF/)).toBeNull();
    expect(document.querySelector("iframe")).toBeNull();
    await press(/^Send back/);
    expect(screen.queryByText("Page is blurry")).toBeNull();
    await act(async () => void fireEvent.change(screen.getByRole("textbox"), { target: { value: "Say more" } }));
    await act(async () => void fireEvent.submit(document.querySelector("form")!));
    expect(decide).toHaveBeenLastCalledWith("d1", { decision: "send_back", note: "Say more" });
    await press(/^Accept/);
    expect(decide).toHaveBeenLastCalledWith("d1", { decision: "accept", cases: 0 });
  });
  it("accepted it is done: counted as present, not as not sent", () => {
    expect(cameLine([row({ inAt: "a", outAt: "b", visit: visit({ state: "accepted" }) })])).toBe("1 of 1 present.");
  });
  it("the list of papers of a day without a session", async () => {
    const decide = vi.fn(ok);
    const v = { ...mine({ ...visit(), noCase: { note: null, reachedAt: null } }), userId: "1", name: "Asha", roll: null, attendance: "none", sessionId: null } as unknown as ClinicAdminVisitCase;
    render(<VisitCases data={{ v: 1, ready: true, cohorts: [], cohortId: "c", waiting: [v], sentBack: [], accepted: [], notSent: [] }} write actions={{ decide, link: vi.fn() }} />);
    expect(screen.getByText("Went, got no case")).toBeTruthy();
    expect(screen.queryByText("Open PDF")).toBeNull();
    await press(/^Accept/);
    expect(decide).toHaveBeenCalledWith("d1", { decision: "accept", cases: 0 });
  });
});
