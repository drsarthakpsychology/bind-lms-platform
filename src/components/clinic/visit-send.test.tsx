// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import type { ClinicMyVisitCases, ClinicVisitCase } from "@/lib/app-api/contract";
import { PATIENT_DETAILS } from "./format";
import { VisitSend } from "./visit-send";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

const day: ClinicVisitCase = { assignmentId: "a1", date: "2026-12-21", batch: "morning", start: null, end: null, state: "to_send", cases: null, paperId: null, fileName: null, sentAt: null, note: null, canSend: true };
const data: ClinicMyVisitCases = { v: 1, ready: true, cohortId: "c1", maxBytes: 1e7, visits: [day] };
const pdf = (name: string) => new File(["%PDF-1.7 a page"], name, { type: "application/pdf" });

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

describe("sending an OPD day", () => {
  it("nothing is uploaded until the student ticks that the patient's details are removed; a new file needs a new tick", async () => {
    const start = vi.fn(async () => ({ ok: true as const, data: { paperId: "p1", uploadUrl: "https://r2/x", method: "PUT" as const, headers: {}, expiresAt: "", maxBytes: 1e7 } }));
    const send = vi.fn(async () => ({ ok: true as const, data: { ...day, state: "waiting" as const, cases: 2, paperId: "p1" } }));
    const { container } = render(<VisitSend data={data} actions={{ start, send, link: vi.fn() }} put={async () => 200} />);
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
    expect(send).toHaveBeenCalledWith("a1", { paperId: "p1", cases: 2, detailsRemoved: true });
    expect(start).toHaveBeenCalledWith("a1", { clientId: expect.any(String), bytes: 15, name: "b.pdf" });
    expect(screen.getByRole("status").textContent).toContain("Sent");
  });

  it("patient details inside the PDF: says what, and false alarm sends the same upload", async () => {
    const start = vi.fn(async () => ({ ok: true as const, data: { paperId: "p1", uploadUrl: "https://r2/x", method: "PUT" as const, headers: {}, expiresAt: "", maxBytes: 1e7 } }));
    const send = vi.fn(async (_id: string, b: { falseAlarm?: true }) => (b.falseAlarm ? { ok: true as const, data: { ...day, state: "waiting" as const, cases: 2, paperId: "p1" } } : { ok: false as const, error: "x", patient: ["phone" as const] }));
    const { container } = render(<VisitSend data={data} actions={{ start, send, link: vi.fn() }} put={async () => 200} />);
    await act(async () => void fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [pdf("a.pdf")] } }));
    fireEvent.click(screen.getByRole("checkbox", { name: new RegExp(PATIENT_DETAILS.tick) }));
    await act(async () => void fireEvent.submit(container.querySelector("form")!));
    expect(screen.getByRole("alert").textContent).toBe("Take out a phone number. Patients must not be named in your work.");
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "False alarm, send it" })));
    expect(start).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenLastCalledWith("a1", { paperId: "p1", cases: 2, detailsRemoved: true, falseAlarm: true });
    expect(screen.getByRole("status").textContent).toMatch(/^Sent/);
  });
});
