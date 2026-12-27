// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ClinicMyVisitCases, ClinicOpdAvailability, ClinicTeamPage, ClinicVisitCase } from "@/lib/app-api/contract";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

import { VisitSend } from "@/components/clinic/visit-send";
import { onceStretches, submitAll } from "@/components/clinic/opd-form-logic";
import { MyTeamView } from "@/components/clinic/team/my-team";

const nope = vi.fn();

describe("a page that refreshes itself", () => {
  it("My team shows a message that came later, and the reply being written stays", () => {
    const update = (id: string, text: string) => ({ id, text, at: "2026-12-26T06:00:00Z", authorName: "Lead", canEdit: false, canDelete: false, edited: false, replies: [] });
    const page = (...updates: unknown[]) => ({ team: { name: "Team 1", time: "Mornings" }, members: [], updates, updatesReady: true, canPost: false, share: true, hasNumber: true }) as unknown as ClinicTeamPage;
    const actions = { share: nope, post: nope, edit: nope, remove: nope, reply: nope };
    const { rerender } = render(<MyTeamView data={page(update("a", "First"))} actions={actions} />);
    fireEvent.click(screen.getByRole("button", { name: "Reply" }));
    fireEvent.change(screen.getByLabelText("Reply to your lead"), { target: { value: "I will come" } });
    rerender(<MyTeamView data={page(update("b", "Bring your ID"), update("a", "First"))} actions={actions} />);
    expect(screen.getByText("Bring your ID")).toBeTruthy();
    expect(screen.getByLabelText<HTMLTextAreaElement>("Reply to your lead").value).toBe("I will come");
  });

  it("the OPD day being filled stays open when a newer day comes, with its picked PDF", async () => {
    const day = (id: string, date: string): ClinicVisitCase => ({ assignmentId: id, date, batch: "morning", start: null, end: null, state: "to_send", cases: 1, paperId: null, fileName: null, sentAt: null, note: null, canSend: true });
    const data = (...visits: ClinicVisitCase[]): ClinicMyVisitCases => ({ v: 1, ready: true, cohortId: "c", maxBytes: 1e7, visits });
    const actions = { start: nope, send: nope, link: nope };
    const { container, rerender } = render(<VisitSend data={data(day("a", "2026-12-26"))} actions={actions} />);
    await act(async () => void fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [new File(["%PDF-1.7 a"], "mine.pdf", { type: "application/pdf" })] } }));
    expect(screen.getByText("mine.pdf")).toBeTruthy();
    rerender(<VisitSend data={data(day("b", "2026-12-27"), day("a", "2026-12-26"))} actions={actions} />);
    expect(screen.getByText("mine.pdf")).toBeTruthy();
  });
});

describe("the OPD answers, when a part of them fails", () => {
  const a = { shift: null, away: [], blocked: [], canEdit: true, canEditDetails: true, editableFrom: "2026-12-29", openDates: [], ranges: [] } as unknown as ClinicOpdAvailability;
  const span = { key: "2027-01-04", from: "2027-01-04", to: "2027-01-20" };
  const s = { shift: "morning" as const, draft: { days: [], spans: [span] }, allDays: false, weekdays: [], fixedDay: null, fixedWhy: "" };
  const input = { a, base: { days: [], spans: [] }, s, more: { weekdays: [], minWeekdays: 0, fixedDay: false }, round: null };

  it("the time of day is saved last, so the form stays until the dates are in; pressing Submit again adds nothing twice", async () => {
    const save = vi.fn(async (b: object) => ("shift" in b && save.mock.calls.length < 3 ? { ok: false as const, error: "No connection." } : { ok: true as const, data: null }));
    const add = vi.fn(async () => ({ ok: true as const, data: { range: { id: "r1", status: "approved" } } }));
    const remove = vi.fn(async () => ({ ok: true as const, data: null }));
    const once = onceStretches();
    expect((await submitAll(input, { save, stretch: await once({ add, remove }, [span]) })).ok).toBe(false);
    expect(save.mock.calls.map(([b]) => "shift" in b)).toEqual([false, true]);
    expect((await submitAll(input, { save, stretch: await once({ add, remove }, [span]) })).ok).toBe(true);
    expect(add).toHaveBeenCalledTimes(1);
    // Unmarked after a failure: it comes off again.
    await once({ add, remove }, []);
    expect(remove).toHaveBeenCalledWith("r1");
  });
});
