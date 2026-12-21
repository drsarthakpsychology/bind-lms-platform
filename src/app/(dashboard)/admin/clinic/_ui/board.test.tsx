// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ClinicOpdBoard, ClinicOpdBoardRow, ClinicOpdRules } from "@/lib/app-api/contract";
import type { BoardActions } from "./board-actions";
import { BoardEmails, badFields, onLine, previewText } from "./board-emails";
import { BOARD_CHIPS, cannotFinish, mondayOfDate, needsAttention, parseDates, plannerLine, rowState, seatsText, weekGrid } from "./board-logic";
import { BoardSettings } from "./board-settings";
import { changedFields } from "./board-student";
import { BoardView } from "./board-view";
import { BoardWeek } from "./board-week";
import { StudentRanges } from "./board-ranges";

const push = vi.fn();
const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh, push, replace: () => undefined }), usePathname: () => "/admin/clinic/opd-board", useSearchParams: () => new URLSearchParams() }));
const toast = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

afterEach(() => {
  vi.clearAllMocks();
});

const RULES: ClinicOpdRules = {
  mode: "review",
  holdDays: 2,
  noticeDays: 2,
  changeBudget: 2,
  minGainDays: 2,
  maxPerWeek: 6,
  bump: "high_only",
  expectedCasesPerVisit: 2,
  weeklyRunDay: 0,
  weeklyRunTime: "18:00",
  autoTopUps: true,
  docGraceDays: 2,
  offlineDocDays: 14,
  paperMaxMb: 15,
  docKinds: ["case"],
  startRules: [],
  version: 7,
};

const row = (over: Partial<ClinicOpdBoardRow> = {}): ClinicOpdBoardRow => ({
  userId: "u1",
  name: "Asha Rao",
  roll: "V-01",
  status: "active",
  priority: "normal",
  duration: { key: "1m", weeks: null, label: "1 month" },
  shift: "morning",
  startDate: "2026-12-07",
  endDate: "2027-01-05",
  cases: { done: 4, offline: 1, required: 7, remaining: 3 },
  next: { date: "2026-12-22", batch: "morning" },
  papers: { due: 1, overdue: 0, toReview: 0 },
  lists: ["cases_left", "papers_upload"],
  note: null,
  ...over,
});

const board = (over: Partial<ClinicOpdBoard> = {}): ClinicOpdBoard => ({
  v: 1,
  cohortId: "c0c0c0c0-0000-4000-8000-000000000001",
  cohorts: [{ id: "c0c0c0c0-0000-4000-8000-000000000001", name: "Cohort 2", completed: false }],
  readOnly: false,
  canWrite: true,
  counts: { to_schedule: 0, waiting: 0, cases_left: 2, papers_upload: 1, papers_review: 0, finished: 0, not_started: 0, changed_week: 0 },
  rows: [
    row(),
    row({ userId: "u2", name: "Meera Shah", roll: "V-02", next: null, lists: ["to_schedule", "cases_left"], note: "The days they can come before Tue 5 Jan are full. 2 visits short, about 4 cases.", papers: { due: 0, overdue: 2, toReview: 0 } }),
    row({ userId: "u3", name: "Ravi Kumar", roll: "V-03", status: "on_hold", lists: [] }),
  ],
  free: [{ date: "2026-12-21", batch: "evening", free: 2, text: "Too close to fill by itself." }],
  needsFix: [],
  rules: RULES,
  lastRun: null,
  proposal: null,
  dirty: null,
  ...over,
});

const ok = <T,>(data: T) => ({ ok: true as const, data });
function actions(over: Partial<BoardActions> = {}): BoardActions {
  return {
    planNow: vi.fn(async () => ok({ id: "r1", trigger: "manual" as const, status: "proposed" as const, startedAt: "", finishedAt: null, counts: { added: 3, moved: 1, removed: 0, students: 3 }, violations: [], error: null, by: null })),
    applyRun: vi.fn(async () => ok({ id: "r1", trigger: "manual" as const, status: "applied" as const, startedAt: "", finishedAt: null, counts: { added: 3, moved: 1, removed: 0, students: 3 }, violations: [], error: null, by: null })),
    discardRun: vi.fn(async () => ok({ id: "r1", trigger: "manual" as const, status: "discarded" as const, startedAt: "", finishedAt: null, counts: { added: 0, moved: 0, removed: 0, students: 0 }, violations: [], error: null, by: null })),
    dayAction: vi.fn(async () => ok({ version: 8, row: null })),
    patchStudent: vi.fn(async () => ok(row())),
    why: vi.fn(async () => ok({ why: ["High priority."], others: [], rules: ["Start date"] })),
    history: vi.fn(async () => ok({ v: 1 as const, items: [], cursor: null })),
    detail: vi.fn(async () =>
      ok({
        userId: "u1",
        days: [{ id: "d1", date: "2026-12-22", batch: "morning" as const, pinned: false, byAdmin: false, past: false, logged: null, attended: false }],
        away: [],
        blocked: [],
        priority: "normal" as const,
        note: null,
        casesPerVisit: null,
        status: "active" as const,
        durationKey: "1m" as const,
        durationWeeks: null,
        shift: "morning" as const,
        startOverride: null,
        endOverride: null,
      }),
    ),
    addOffline: vi.fn(async () => ok({ cohortId: "c", userId: "u1", ids: ["x"] })),
    ...over,
  };
}

describe("planner words and rules", () => {
  it("a student who cannot finish needs attention; on hold and finished do not", () => {
    const b = board();
    expect(cannotFinish(b.rows[1])).toBe(true);
    expect(needsAttention(b.rows[1])).toBe(true);
    expect(needsAttention(b.rows[0])).toBe(false);
    expect(needsAttention(b.rows[2])).toBe(false);
    expect(rowState(b.rows[1])).toEqual({ tone: "alert", text: "Cannot finish" });
    expect(rowState(b.rows[2]).text).toBe("On hold");
    expect(rowState(b.rows[0]).text).toBe("Next Tue 22 Dec, morning");
    const late = BOARD_CHIPS.find((c) => c.id === "papers_late")!;
    expect(b.rows.filter(late.test!).map((r) => r.name)).toEqual(["Meera Shah"]);
  });

  it("the planner line says the mode, the weekly time and when it last planned (India time)", () => {
    expect(plannerLine({ rules: RULES, lastRun: { id: "r", trigger: "weekly", status: "applied", startedAt: "", finishedAt: "2026-12-20T12:40:00Z", counts: { added: 1, moved: 0, removed: 0, students: 1 }, violations: [], error: null, by: null }, dirty: null }, "2026-12-20")).toBe(
      "Planner: Show me first. Last planned 6:10 pm. Plans by itself every Sunday at 6 pm.",
    );
    expect(plannerLine({ rules: { ...RULES, mode: "off" }, lastRun: null, dirty: { since: "", reasons: [] } }, "2026-12-20")).toBe("Automatic planning is off. You make the schedule in step 4.");
  });

  it("the week has Monday to Saturday, seats used of seats and who comes", () => {
    const w = weekGrid({
      start: "2026-12-21",
      today: "2026-12-20",
      sessions: [
        { date: "2026-12-21", batch: "morning", seats: 2, open: true },
        { date: "2026-12-22", batch: "morning", seats: 6, open: true },
      ],
      days: [
        { userId: "u1", date: "2026-12-21", batch: "morning", pinned: true },
        { userId: "u2", date: "2026-12-21", batch: "morning", pinned: false },
        { userId: "u3", date: "2026-12-21", batch: "morning", pinned: false },
      ],
      names: new Map([["u1", { name: "Asha" }], ["u2", { name: "Meera" }], ["u3", { name: "Ravi" }]]),
      holidays: ["2026-12-25"],
      cancelled: [],
    });
    expect(w.days.map((d) => d.date)).toEqual(["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26"]);
    expect(seatsText(w.days[0].sessions[0])).toBe("3 of 2 seats, 1 over");
    expect(seatsText(w.days[1].sessions[0])).toBe("0 of 6 seats");
    expect(w.days[4].sessions.map(seatsText)).toEqual(["Holiday", "Holiday"]);
    expect(mondayOfDate("2026-12-27")).toBe("2026-12-21");
    render(<BoardWeek week={w} hrefFor={(m) => `/w?${m}`} />);
    expect(screen.getByText("Asha (fixed)")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Next week" }).getAttribute("href")).toBe("/w?2026-12-28");
  });

  it("dates typed by staff and only the changed fields are sent", () => {
    expect(parseDates("2026-12-22, 2026-12-21 2026-12-21 tomorrow")).toEqual({ dates: ["2026-12-21", "2026-12-22"], bad: ["tomorrow"] });
    expect(changedFields({ priority: "normal", away: ["2026-12-21"], note: null }, { priority: "high", away: ["2026-12-21"], note: null })).toEqual({ priority: "high" });
  });
});

describe("BoardView", () => {
  it("finds one student by two letters and filters with a chip", async () => {
    render(<BoardView board={board()} today="2026-12-20" canWrite actions={actions()} />);
    expect(screen.getByText("Asha Rao")).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText("Find a student"), { target: { value: "me" } });
    await waitFor(() => expect(screen.queryByText("Asha Rao")).toBeNull());
    expect(screen.getByText("Meera Shah")).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText("Find a student"), { target: { value: "" } });
    fireEvent.click(within(screen.getByRole("search")).getByRole("button", { name: /On hold/ }));
    await waitFor(() => expect(screen.queryByText("Meera Shah")).toBeNull());
    expect(screen.getByText("Ravi Kumar")).toBeTruthy();
  });

  it("Plan now runs with the schedule version; a waiting proposal shows its changes with Apply and Discard", async () => {
    const a = actions();
    const b = board({ proposal: { id: "r9", trigger: "weekly", status: "proposed", startedAt: "", finishedAt: null, counts: { added: 1, moved: 1, removed: 0, students: 2 }, violations: [], error: null, by: null, changes: [{ userId: "u1", name: "Asha Rao", text: "Move Sat 26 Dec, morning to Tue 22 Dec, morning." }, { userId: "u2", name: "Meera Shah", text: "Add Wed 23 Dec, evening." }] } });
    render(<BoardView board={b} today="2026-12-20" canWrite actions={a} />);
    expect(screen.getByText("2 changes are ready")).toBeTruthy();
    expect(screen.getByText(/Move Sat 26 Dec, morning to Tue 22 Dec, morning/)).toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Plan now" })));
    expect(a.planNow).toHaveBeenCalledWith({ cohortId: b.cohortId, version: 7 });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Apply" })));
    expect(a.applyRun).toHaveBeenCalledWith("r9");
    expect(toast.success).toHaveBeenCalledWith("Applied: 3 added, 1 moved. Students were told.");
  });

  it("read only (View Admin, or a completed cohort): no Plan now, Apply or Remove", () => {
    const b = board({ readOnly: true, needsFix: [{ userId: "u1", name: "Asha Rao", date: "2026-12-22", batch: "morning", text: "Approved leave" }], proposal: { id: "r9", trigger: "weekly", status: "proposed", startedAt: "", finishedAt: null, counts: { added: 1, moved: 0, removed: 0, students: 1 }, violations: [], error: null, by: null, changes: [] } });
    render(<BoardView board={b} today="2026-12-20" canWrite actions={actions()} />);
    expect(screen.getByText(/This batch has ended/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Plan now" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Apply" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Remove" })).toBeNull();
  });

  it("a refused plan lists each broken rule in plain words", () => {
    const b = board({ lastRun: { id: "r2", trigger: "manual", status: "refused", startedAt: "", finishedAt: "2026-12-20T10:00:00Z", counts: { added: 0, moved: 0, removed: 0, students: 0 }, violations: [{ rule: "seats", userId: "u1", name: "Asha Rao", date: "2026-12-22", batch: "morning", text: "Tue 22 Dec, morning would have 7 of 6 seats." }], error: null, by: null } });
    render(<BoardView board={b} today="2026-12-20" canWrite actions={actions()} />);
    expect(screen.getByText(/was not written because it broke a rule/)).toBeTruthy();
    expect(screen.getByText("Tue 22 Dec, morning would have 7 of 6 seats.")).toBeTruthy();
  });

  it("removing a day offers Undo only with the server's exact undo, which restores it", async () => {
    const undo = { userId: "u1", date: "2026-12-22", batch: "morning" as const, pinned: true, origin: "engine" as const, unblock: false, awayBefore: null };
    const a = actions({ dayAction: vi.fn(async () => ok({ version: 8, row: null, undo })) });
    render(<BoardView board={board({ needsFix: [{ userId: "u1", name: "Asha Rao", date: "2026-12-22", batch: "morning", text: "Approved leave" }] })} today="2026-12-20" canWrite actions={a} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Remove" })));
    expect(a.dayAction).toHaveBeenCalledWith(expect.objectContaining({ action: "remove", userId: "u1", date: "2026-12-22", batch: "morning", version: 7 }));
    const [text, opts] = toast.success.mock.calls[0] as [string, { action: { label: string; onClick: () => void } }];
    expect(text).toBe("Asha Rao removed from Tue 22 Dec, morning.");
    expect(opts.action.label).toBe("Undo");
    await act(async () => opts.action.onClick());
    expect(a.dayAction).toHaveBeenLastCalledWith(expect.objectContaining({ action: "restore", date: "2026-12-22", batch: "morning", version: 8, restore: undo }));
  });

  it("an Undo whose follow-up step failed says so in plain words", async () => {
    const undo = { userId: "u1", date: "2026-12-22", batch: "morning" as const, pinned: false, origin: "admin" as const, unblock: true, awayBefore: null };
    const note = "Day put back; the blocked date could not be cleared. Remove it in Details only staff see.";
    const dayAction = vi.fn(async (b: { action: string }) => (b.action === "remove" ? ok({ version: 8, row: null, undo }) : ok({ version: 9, row: null, note })));
    render(<BoardView board={board({ needsFix: [{ userId: "u1", name: "Asha Rao", date: "2026-12-22", batch: "morning", text: "x" }] })} today="2026-12-20" canWrite actions={actions({ dayAction })} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Remove" })));
    const [, opts] = toast.success.mock.calls[0] as [string, { action: { onClick: () => void } }];
    await act(async () => opts.action.onClick());
    expect(toast.error).toHaveBeenCalledWith(note);
  });

  it("a remove with no exact undo from the server shows no Undo", async () => {
    const a = actions({ dayAction: vi.fn(async () => ok({ version: 8, row: null })) });
    render(<BoardView board={board({ needsFix: [{ userId: "u1", name: "Asha Rao", date: "2026-12-22", batch: "morning", text: "x" }] })} today="2026-12-20" canWrite actions={a} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Remove" })));
    expect(toast.success).toHaveBeenCalledWith("Asha Rao removed from Tue 22 Dec, morning.");
    expect(toast.success.mock.calls[0]).toHaveLength(1);
  });

  it("a full session asks once; a stale version is retried quietly", async () => {
    const calls: unknown[] = [];
    const a = actions({
      dayAction: vi.fn(async (b) => {
        calls.push(b);
        if (calls.length === 1) return { ok: false as const, code: "conflict" as const, error: "The schedule just changed.", details: { status: "stale", version: 9 } };
        if (calls.length === 2) return { ok: false as const, code: "conflict" as const, error: "This session is full.", details: { status: "over_seats", sessions: [{ date: "2026-12-22", batch: "morning", used: 6, seats: 6 }] } };
        return ok({ version: 10, row: null });
      }),
    });
    render(<BoardView board={board({ needsFix: [{ userId: "u1", name: "Asha Rao", date: "2026-12-22", batch: "morning", text: "x" }] })} today="2026-12-20" canWrite actions={a} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Remove" })));
    expect((calls[1] as { version: number }).version).toBe(9);
    expect(await screen.findByText("This session is full")).toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Add anyway" })));
    expect(calls[2]).toMatchObject({ allowOver: true });
  });

  it("a student row opens their panel with their days and Why this date", async () => {
    const a = actions();
    render(<BoardView board={board()} today="2026-12-20" canWrite actions={a} />);
    await act(async () => fireEvent.click(screen.getByText("Asha Rao")));
    expect(a.detail).toHaveBeenCalled();
    expect(await screen.findByText("Coming days")).toBeTruthy();
    expect(await screen.findByText("Tue 22 Dec, morning")).toBeTruthy();
  });
});

describe("planner settings and emails", () => {
  it("the mode saves on the tap with Undo; a read-only admin sees but cannot change", async () => {
    const saveRules = vi.fn(async () => ok(RULES));
    render(<BoardSettings cohortId="c1" rules={RULES} write actions={{ saveRules, saveStartRules: vi.fn() }} />);
    await act(async () => fireEvent.click(screen.getByRole("radio", { name: /Automatic/ })));
    expect(saveRules).toHaveBeenCalledWith({ cohortId: "c1", mode: "auto" });
    expect(toast.success.mock.calls[0][1]).toMatchObject({ action: { label: "Undo" } });
  });

  it("only changed settings are sent, and a number out of range says what to write", async () => {
    const saveRules = vi.fn(async () => ok(RULES));
    render(<BoardSettings cohortId="c1" rules={RULES} write actions={{ saveRules, saveStartRules: vi.fn() }} />);
    fireEvent.change(screen.getByLabelText(/Do not move days within the next/), { target: { value: "20" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save settings" })));
    expect(saveRules).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toMatch(/write a whole number from 0 to 14/);
    fireEvent.change(screen.getByLabelText(/Do not move days within the next/), { target: { value: "3" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save settings" })));
    expect(saveRules).toHaveBeenCalledWith({ cohortId: "c1", holdDays: 3 });
  });

  it("read only: a notice and no save buttons", () => {
    render(<BoardSettings cohortId="c1" rules={RULES} write={false} actions={{ saveRules: vi.fn(), saveStartRules: vi.fn() }} />);
    expect(screen.getByText(/You can see these settings/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Save settings" })).toBeNull();
  });

  it("reminder emails: preview fills the fields, unknown fields are caught, Send me a test saves and sends", async () => {
    expect(previewText("Hello {first_name} \u2014 open {link}", "https://x/opd")).toBe("Hello Asha, open https://x/opd");
    expect(badFields("Hi {name} {link}")).toEqual(["name"]);
    const save = vi.fn(async () => ok({ cohortId: "c1", enabled: true, everyDays: 3, sendTime: "18:00", audience: "active" as const, subject: "s", body: "b", lastRunOn: null, test: { sent: true, reason: null } }));
    render(<BoardEmails data={{ cohortId: "c1", enabled: false, everyDays: 3, sendTime: "18:00", audience: "active", subject: "Check your OPD schedule", body: "Hello {first_name}. {link}", lastRunOn: null }} write actions={{ save }} link="https://x/opd" />);
    expect(screen.getByText("Hello Asha. https://x/opd")).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/Send at/), { target: { value: "23:00" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send me a test" })));
    expect(save).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe("Choose a send time from 6 am to 10 pm.");
    fireEvent.change(screen.getByLabelText(/Send at/), { target: { value: "19:00" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send me a test" })));
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ cohortId: "c1", sendTime: "19:00", test: true }));
    await act(async () => fireEvent.click(screen.getAllByRole("switch")[0]!));
    expect(save).toHaveBeenLastCalledWith({ cohortId: "c1", enabled: true });
  });

  it("switching emails on says when the first one really goes (the server's next send time)", () => {
    // 2026-12-23 12:30 UTC is Wed 23 Dec, 6 pm in India.
    expect(onLine("2026-12-23T12:30:00.000Z")).toBe("Reminder emails on. The first goes Wed 23 Dec, 6 pm India time.");
    expect(onLine(null)).toBe("Reminder emails on.");
  });
});

describe("days away on the board", () => {
  const req = { id: "r1", from: "2027-01-04", to: "2027-02-10", days: 38, status: "pending" as const, reason: "Rural posting", byAdmin: false, createdAt: "", userId: "u1", name: "Asha Rao" };
  it("a long stretch waits on the board; Approve has Undo, which puts it back to waiting", async () => {
    const patchRange = vi.fn(async () => ok({ range: { ...req, status: "approved" as const } }));
    render(<BoardView board={board({ awayRequests: [req] })} today="2026-12-20" canWrite actions={actions({ patchRange })} />);
    expect(screen.getByText("Days away to approve")).toBeTruthy();
    expect(screen.getByText(/Mon 4 Jan to Wed 10 Feb, 38 days/)).toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Approve" })));
    expect(patchRange).toHaveBeenCalledWith("r1", { cohortId: board().cohortId, status: "approved" });
    const [, opts] = toast.success.mock.calls[0] as [string, { action: { label: string; onClick: () => void } }];
    await act(async () => opts.action.onClick());
    expect(patchRange).toHaveBeenLastCalledWith("r1", { cohortId: board().cohortId, status: "pending" });
  });

  it("read only: the list shows, no Approve", () => {
    render(<BoardView board={board({ awayRequests: [req] })} today="2026-12-20" canWrite={false} actions={actions()} />);
    expect(screen.getByText("Days away to approve")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
  });

  it("the admin removes a student's stretch and Undo puts the same one back", async () => {
    const r = { ...req, status: "approved" as const };
    const removeRange = vi.fn(async () => ok({ range: r }));
    const addRange = vi.fn();
    const patchRange = vi.fn(async () => ok({ range: r }));
    const after = vi.fn();
    render(<StudentRanges ranges={[r]} userId="u1" name="Asha Rao" cohortId="c1" write actions={{ addRange, removeRange, patchRange }} after={after} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Remove" })));
    expect(removeRange).toHaveBeenCalledWith("r1", "c1");
    const [, opts] = toast.success.mock.calls[0] as [string, { action: { onClick: () => Promise<void> } }];
    await act(async () => opts.action.onClick());
    expect(patchRange).toHaveBeenCalledWith("r1", { cohortId: "c1", status: "approved" });
    expect(addRange).not.toHaveBeenCalled();
  });

  it("changing a stretch sends the new dates; Undo sends the old ones", async () => {
    const r = { ...req, status: "approved" as const };
    const patchRange = vi.fn(async () => ok({ range: { ...r, to: "2027-01-31", days: 28 } }));
    render(<StudentRanges ranges={[r]} userId="u1" name="Asha Rao" cohortId="c1" write actions={{ addRange: vi.fn(), removeRange: vi.fn(), patchRange }} after={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Change" }));
    fireEvent.change(screen.getByLabelText("To"), { target: { value: "2027-01-31" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(patchRange).toHaveBeenCalledWith("r1", { cohortId: "c1", from: "2027-01-04", to: "2027-01-31" });
    const [, opts] = toast.success.mock.calls[0] as [string, { action: { onClick: () => Promise<void> } }];
    await act(async () => opts.action.onClick());
    expect(patchRange).toHaveBeenLastCalledWith("r1", { cohortId: "c1", from: "2027-01-04", to: "2027-02-10", status: "approved" });
  });
});
