// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { ClinicMyVisitCases, ClinicVisitCase } from "@/lib/app-api/contract";
import { PATIENT_DETAILS } from "./format";
import { forgetRoad, roads } from "./paper-upload";
import { VisitSend } from "./visit-send";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

const day: ClinicVisitCase = { assignmentId: "a1", date: "2026-12-21", batch: "morning", start: null, end: null, state: "to_send", cases: null, paperId: null, fileName: null, sentAt: null, note: null, canSend: true };
const data: ClinicMyVisitCases = { v: 1, ready: true, cohortId: "c1", maxBytes: 1e7, visits: [day] };
const pdf = (name: string) => new File(["%PDF-1.7 a page"], name, { type: "application/pdf" });

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});
beforeEach(() => {
  forgetRoad();
  localStorage.clear();
});
const one: ClinicMyVisitCases = { ...data, visits: [{ ...day, cases: 1 }] };

describe("sending an OPD day", () => {
  it("nothing is uploaded until the student ticks that the patient's details are removed; a new file needs a new tick", async () => {
    const start = vi.fn(async () => ({ ok: true as const, data: { paperId: "p1", uploadUrl: "https://r2/x", method: "PUT" as const, headers: {}, expiresAt: "", maxBytes: 1e7 } }));
    const send = vi.fn(async () => ({ ok: true as const, data: { ...day, state: "waiting" as const, cases: 1, paperId: "p1" } }));
    const { container } = render(<VisitSend data={one} actions={{ start, send, link: vi.fn() }} put={async () => 200} />);
    const choose = (f: File) => act(async () => void fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [f] } }));
    const go = () => act(async () => void fireEvent.submit(container.querySelector("form")!));
    const tick = () => screen.getByRole<HTMLInputElement>("checkbox", { name: new RegExp(PATIENT_DETAILS.tick) });

    expect(screen.getByText(PATIENT_DETAILS.remind)).toBeTruthy();
    await choose(pdf("a.pdf"));
    await go();
    expect(screen.getAllByRole("alert").map((e) => e.textContent)).toContain(PATIENT_DETAILS.missing);
    expect(start).not.toHaveBeenCalled();
    fireEvent.click(tick());
    await choose(pdf("b.pdf"));
    expect(tick().checked).toBe(false);
    fireEvent.click(tick());
    await go();
    expect(send).toHaveBeenCalledWith("a1", { paperIds: ["p1"], cases: 1, detailsRemoved: true });
    expect(start).toHaveBeenCalledWith("a1", { clientId: expect.any(String), bytes: 15, name: "b.pdf", caseNo: 1 });
    expect(screen.getByRole("status").textContent).toContain("Sent");
  });

  it("patient details inside the PDF: says what, and false alarm sends the same upload", async () => {
    const start = vi.fn(async () => ({ ok: true as const, data: { paperId: "p1", uploadUrl: "https://r2/x", method: "PUT" as const, headers: {}, expiresAt: "", maxBytes: 1e7 } }));
    const send = vi.fn(async (_id: string, b: { falseAlarm?: true }) => (b.falseAlarm ? { ok: true as const, data: { ...day, state: "waiting" as const, cases: 1, paperId: "p1" } } : { ok: false as const, error: "x", patient: ["phone" as const] }));
    const { container } = render(<VisitSend data={one} actions={{ start, send, link: vi.fn() }} put={async () => 200} />);
    await act(async () => void fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [pdf("a.pdf")] } }));
    fireEvent.click(screen.getByRole("checkbox", { name: new RegExp(PATIENT_DETAILS.tick) }));
    await act(async () => void fireEvent.submit(container.querySelector("form")!));
    expect(screen.getByRole("alert").textContent).toBe("Take out a phone number. Patients must not be named in your work.");
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "False alarm, send it" })));
    expect(start).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenLastCalledWith("a1", { paperIds: ["p1"], cases: 1, detailsRemoved: true, falseAlarm: true });
    expect(screen.getByRole("status").textContent).toMatch(/^Sent/);
  });

  it("one box for each case; it says which PDF is missing and sends them all together", async () => {
    let n = 0;
    const start = vi.fn(async () => ({ ok: true as const, data: { paperId: `p${++n}`, uploadUrl: "https://r2/x", method: "PUT" as const, headers: {}, expiresAt: "", maxBytes: 1e7 } }));
    const send = vi.fn(async () => ({ ok: true as const, data: { ...day, state: "waiting" as const, cases: 2, paperId: "p1" } }));
    const { container } = render(<VisitSend data={data} actions={{ start, send, link: vi.fn() }} put={async () => 200} />);
    const boxes = () => container.querySelectorAll('input[type="file"]');
    const choose = (i: number, f: File) => act(async () => void fireEvent.change(boxes()[i]!, { target: { files: [f] } }));
    const go = () => act(async () => void fireEvent.submit(container.querySelector("form")!));
    expect(boxes()).toHaveLength(2);
    await choose(0, pdf("a.pdf"));
    fireEvent.click(screen.getByRole("checkbox", { name: new RegExp(PATIENT_DETAILS.tick) }));
    await go();
    expect(screen.getAllByRole("alert").map((e) => e.textContent).join(" ")).toContain("Add the PDF of case 2.");
    expect(start).not.toHaveBeenCalled();
    await choose(1, pdf("b.pdf"));
    fireEvent.click(screen.getByRole("checkbox", { name: new RegExp(PATIENT_DETAILS.tick) }));
    await go();
    expect(start.mock.calls.map((c) => (c as unknown as [string, { caseNo: number }])[1].caseNo)).toEqual([1, 2]);
    expect(send).toHaveBeenCalledWith("a1", { paperIds: ["p1", "p2"], cases: 2, detailsRemoved: true });
  });

  it("the storage cannot be reached: the file goes through the website in pieces, and is handed in", async () => {
    const start = vi.fn(async () => ({ ok: true as const, data: { paperId: "p1", uploadUrl: "https://r2/x", method: "PUT" as const, headers: {}, expiresAt: "", maxBytes: 1e7, backup: { path: "/api/papers/part?paper=p1", partBytes: 10 } } }));
    const send = vi.fn(async () => ({ ok: true as const, data: { ...day, state: "waiting" as const, cases: 1, paperId: "p1" } }));
    const went: string[] = [];
    roads.stallMs = 5;
    // The direct road never answers, like a blocked network.
    const put = vi.fn((url: string, _f: Blob, _h: Record<string, string>, _p: (n: number) => void, signal: AbortSignal) => {
      went.push(url);
      return url.startsWith("https://r2") ? new Promise<number>((_r, no) => signal.addEventListener("abort", () => no(new Error("aborted")))) : Promise.resolve(200);
    });
    const { container } = render(<VisitSend data={one} actions={{ start, send, link: vi.fn() }} put={put} />);
    await act(async () => void fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [pdf("a.pdf")] } }));
    fireEvent.click(screen.getByRole("checkbox", { name: new RegExp(PATIENT_DETAILS.tick) }));
    await act(async () => {
      fireEvent.submit(container.querySelector("form")!);
      await new Promise((r) => setTimeout(r, 60));
    });
    expect(went).toEqual(["https://r2/x", "/api/papers/part?paper=p1&part=0&of=2", "/api/papers/part?paper=p1&part=1&of=2"]);
    expect(send).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status").textContent).toMatch(/^Sent/);
  });
});
