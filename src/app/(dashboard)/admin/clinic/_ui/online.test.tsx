// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ClinicOnlineAssignOptions, ClinicOnlineAssignResult, ClinicOnlineQueue } from "@/lib/clinic/types";
import { OnlineAssign, OnlineQueue, previewLine } from "./online";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined, push, replace: push }) }));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }) }));

const data = (over: Partial<ClinicOnlineAssignOptions> = {}): ClinicOnlineAssignOptions => ({
  v: 1,
  ready: true,
  cohorts: [{ id: "c", name: "Cohort 2" }],
  cohortId: "c",
  from: "2026-11-16",
  to: "2026-12-16",
  students: [
    { userId: "u1", name: "Asha", roll: "R1" },
    { userId: "u2", name: "Dev", roll: "R2" },
  ],
  sessions: [{ id: "s1", date: "2026-11-17", start: "10:00", end: "13:00", title: "Assessment", kind: "class" }],
  batches: [],
  ...over,
});
const result = (o: Partial<ClinicOnlineAssignResult> = {}): ClinicOnlineAssignResult => ({ batchId: null, sessions: [{ id: "s1", date: "2026-11-17", start: "10:00", end: "13:00", title: "Assessment", kind: "class" }], students: 2, marked: 1, held: 2, skipped: { already: 0, inPerson: 1, onLeave: 1 }, ...o });

describe("online attendance: Mark online", () => {
  it("the line before Confirm says what will happen", () => {
    expect(previewLine(result())).toBe("2 students, 1 class: 1 will be marked online, 2 held for future classes, 2 skipped (came in person or on leave).");
  });

  it("the press only counts (dryRun); Confirm saves; a change after the count asks again", async () => {
    const assign = vi.fn(async (b: { dryRun?: boolean }) => ({ ok: true as const, data: result(b.dryRun ? {} : { batchId: "b1" }) }));
    render(<OnlineAssign data={data()} canWrite actions={{ assign, undo: vi.fn() }} />);
    fireEvent.click(screen.getByRole("checkbox", { name: /Asha/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Assessment/ }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Mark online present" })));
    expect(assign).toHaveBeenCalledTimes(1);
    expect(assign.mock.calls[0]![0]).toMatchObject({ dryRun: true, userIds: ["u1"], sessionIds: ["s1"] });
    expect(screen.getByText(/1 will be marked online, 2 held for future classes/)).toBeTruthy();
    // Changing the students drops the count: it must be checked again.
    fireEvent.click(screen.getByRole("checkbox", { name: /Dev/ }));
    expect(screen.queryByRole("button", { name: "Confirm" })).toBeNull();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Mark online present" })));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Confirm" })));
    expect(assign).toHaveBeenCalledTimes(3);
    expect(assign.mock.calls[2]![0]).toMatchObject({ userIds: ["u1", "u2"], sessionIds: ["s1"] });
    expect((assign.mock.calls[2]![0] as { dryRun?: boolean }).dryRun).toBeUndefined();
  });

  it("Cancel saves nothing", async () => {
    const assign = vi.fn(async () => ({ ok: true as const, data: result() }));
    render(<OnlineAssign data={data()} canWrite actions={{ assign, undo: vi.fn() }} />);
    fireEvent.click(screen.getByRole("checkbox", { name: /Asha/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Assessment/ }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Mark online present" })));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(assign).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Mark online present" })).toBeTruthy();
  });

  it("new class dates keep the students picked", () => {
    push.mockClear();
    const actions = { assign: vi.fn(), undo: vi.fn() };
    const { rerender } = render(<OnlineAssign key="c" data={data()} canWrite actions={actions} />);
    fireEvent.click(screen.getByRole("checkbox", { name: /Asha/ }));
    fireEvent.change(screen.getByLabelText("To"), { target: { value: "2026-12-31" } });
    fireEvent.click(screen.getByRole("button", { name: "Show classes" }));
    expect(push).toHaveBeenCalledWith("/admin/clinic/online?view=assign&cohort=c&from=2026-11-16&to=2026-12-31", { scroll: false });
    rerender(<OnlineAssign key="c" data={data({ to: "2026-12-31", sessions: [] })} canWrite actions={actions} />);
    expect((screen.getByRole("checkbox", { name: /Asha/ }) as HTMLInputElement).checked).toBe(true);
  });

  it("Recent shows the day in India time", () => {
    render(<OnlineAssign data={data({ batches: [{ id: "b", kind: "assign", at: "2026-11-16T20:00:00.000Z", by: "Owner", students: 1, sessions: 1, reason: null, undone: false }] })} canWrite={false} actions={{ assign: vi.fn(), undo: vi.fn() }} />);
    // 8 pm UTC on 16 Nov is 1:30 am on 17 Nov in India.
    expect(screen.getByText(/by Owner, .*17/)).toBeTruthy();
  });
});

describe("online attendance: the queue", () => {
  it("Class over and Coming come from the server (no clock read on the screen)", () => {
    const row = (id: string, over: boolean) => ({ id, userId: id, cohortId: "c", session: { id: `s${id}`, date: "2026-11-17", start: "10:00", end: "13:00", title: `Class ${id}`, kind: "class" as const }, reason: null, status: "pending" as const, decidedAt: null, decisionNote: null, createdAt: "2026-11-15T00:00:00Z", canWithdraw: true, name: `Student ${id}`, roll: null, over });
    const q: ClinicOnlineQueue = { v: 1, ready: true, cohorts: [], cohortId: "c", status: "pending", counts: { pending: 2, approved: 0, declined: 0 }, requests: [row("1", true), row("2", false)] };
    render(<OnlineQueue data={q} canWrite={false} actions={{ decide: vi.fn(), undo: vi.fn() }} />);
    fireEvent.click(screen.getByRole("button", { name: /Class over/ }));
    expect(screen.getByText("Student 1")).toBeTruthy();
    expect(screen.queryByText("Student 2")).toBeNull();
  });
});
