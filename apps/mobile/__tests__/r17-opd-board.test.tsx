/**
 * Adaptive OPD, the admin side: the board (lists as chips, finder, week view,
 * planner with Plan now, a proposal to Apply or Discard, a refused run with
 * what broke), one student's days (pin, remove, add with Undo where it can be
 * taken back, why this day, history, staff-only details), and case papers
 * reviewed one by one. Before the database update every screen says calmly
 * that OPD planning is not set up yet.
 */
import { fireEvent, screen, waitFor, within } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { AdminOpdBoardScreen, weekRows } from "@/clinic/admin/board";
import { AdminOpdRulesScreen } from "@/clinic/admin/rules";
import { AdminOpdPapersScreen, reviewQueue } from "@/clinic/admin/papers";
import { AdminOpdStudentScreen, doneLine, openSessions, studentDays, undoFor, undoOf } from "@/clinic/admin/student-sheet";
import { setPlanMock } from "@/clinic/mock-plan";
import { plannerLine, readBoard, readRefusal, readRun, runResultLine } from "@/clinic/plan";
import { ToastHost } from "@/ds/toast";
import { render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);
const DASH = /[\u2013\u2014]/;

async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}
const withToast = (ui: React.ReactElement) => (
  <>
    {ui}
    <ToastHost />
  </>
);

beforeAll(async () => {
  await session.boot();
});
afterEach(() => jest.restoreAllMocks());

describe("board readers and words", () => {
  it("an empty or odd answer never breaks the board", () => {
    const b = readBoard({ rows: [{ userId: "a", cases: { done: 2, required: 7 }, lists: ["waiting", "nonsense"] }, { name: "no id" }], rules: { mode: "weird" } });
    expect(b.rows).toHaveLength(1);
    expect(b.rows[0]!.lists).toEqual(["waiting"]);
    expect(b.rows[0]!.cases.remaining).toBe(5);
    expect(b.rules.mode).toBe("off");
    expect(b.counts.waiting).toBe(0);
    expect(readRun({})).toBeNull();
  });
  it("planner lines are plain and have no dashes", () => {
    const run = readRun({ id: "r", status: "proposed", counts: { added: 2, moved: 1 } })!;
    expect(runResultLine(run)).toBe("Ready to review: 2 added, 1 moved.");
    expect(runResultLine({ ...run, status: "refused" })).not.toMatch(DASH);
    expect(plannerLine({ rules: readBoard({}).rules, lastRun: null }, "2026-12-20")).toBe("Automatic planning is off. You make the schedule in step 4.");
  });
  it("reads why a day change was refused", () => {
    const e = new ApiFailure("conflict", "This session is full.", 409, { status: "over_seats", sessions: [{ date: "2026-12-22", batch: "morning", used: 6, seats: 6 }] });
    expect(readRefusal(e)?.sessions?.[0]).toEqual({ date: "2026-12-22", batch: "morning", used: 6, seats: 6 });
    expect(readRefusal(new Error("x"))).toBeNull();
  });
  it("Undo only where a change can truly be taken back", () => {
    const seat = { userId: "u", date: "2026-12-22", batch: "morning" as const };
    expect(undoOf({ ...seat, action: "pin" })?.action).toBe("unpin");
    expect(undoOf({ ...seat, action: "add" })).toMatchObject({ action: "remove", blockDate: false });
    // A remove is undone only with the exact restore the server answered.
    expect(undoOf({ ...seat, action: "remove", blockDate: false })).toBeNull();
    const undo = { userId: "u", date: seat.date, batch: seat.batch, pinned: true, origin: "admin" as const, unblock: true, awayBefore: null };
    expect(undoFor({ ...seat, action: "remove", blockDate: true }, { undo })).toEqual({ action: "restore", userId: "u", date: seat.date, batch: seat.batch, restore: undo, reason: "Undo" });
    expect(undoFor({ ...seat, action: "remove" }, { undo: null })).toBeNull();
    expect(undoOf({ ...seat, action: "move", toDate: "2026-12-24", toBatch: "evening" })).toMatchObject({ date: "2026-12-24", batch: "evening", toDate: "2026-12-22", toBatch: "morning" });
    expect(doneLine({ ...seat, action: "pin" }, "Asha")).toBe("Pinned Tue 22 Dec, morning. The planner will not move it.");
  });
  it("week rows, a student's days with pins from the history, and sessions open to add", () => {
    const plan = { status: "published" as const, short: [], noBatch: [], days: [{ date: "2026-12-21", morning: [{ assignmentId: "a", studentId: "u", name: "Asha", fixed: false, source: "kept" as const }], evening: [], seats: { morning: 6, evening: 4 } }] };
    expect(weekRows(plan, ["2026-12-21", "2026-12-22"])).toEqual([
      { date: "2026-12-21", sessions: [{ batch: "morning", used: 1, seats: 6, people: [{ studentId: "u", name: "Asha" }] }, { batch: "evening", used: 0, seats: 4, people: [] }] },
      { date: "2026-12-22", sessions: [] },
    ]);
    const hist = [{ id: "h", at: "", userId: "u", name: null, action: "pin", code: null, auto: false, by: null, was: null, now: { date: "2026-12-21", batch: "morning" }, text: "", reason: null }] as W.ClinicOpdHistoryItem[];
    const days = studentDays(plan, "u", hist, "2026-12-20");
    expect(days).toEqual([{ date: "2026-12-21", batch: "morning", pinned: true }]);
    expect(openSessions(plan, days, "2026-12-20")).toEqual([{ date: "2026-12-21", batch: "evening", used: 0, seats: 4 }]);
  });
  it("papers waiting for review go oldest first", () => {
    const p = (id: string, at: string, status: W.ClinicOpdPaper["status"]) => ({ id, uploadedAt: at, status }) as W.ClinicOpdAdminPaper;
    expect(reviewQueue([p("b", "2", "submitted"), p("a", "1", "under_review"), p("c", "0", "approved")]).map((x) => x.id)).toEqual(["a", "b"]);
  });
});

describe("the OPD board", () => {
  beforeEach(async () => {
    mock.reset();
    await signInAs("admin@example.com");
  });

  it("lists every student with the eight lists in the filter, and finds one by name", async () => {
    await render(<AdminOpdBoardScreen />);
    await wf(() => expect(screen.getByTestId("board-find-search")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("board-find-filter"));
    await wf(() => expect(screen.getByText("To schedule")).toBeTruthy());
    expect(screen.getByText("Papers to review")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("board-find-filter-apply"));
    await wf(() => expect(screen.getByTestId("board-row-u3")).toBeTruthy());
    await fireEvent.changeText(screen.getByTestId("board-find-search"), "meera");
    await wf(() => expect(screen.queryByTestId("board-row-u5")).toBeNull());
    expect(screen.getByTestId("board-row-u3")).toBeTruthy();
  });
  it("Plan now in Show me first makes a proposal to Apply; the mode change has Undo", async () => {
    await render(withToast(<AdminOpdRulesScreen />));
    await fireEvent.press(await screen.findByTestId("board-plan-now"));
    await wf(() => expect(screen.getByTestId("board-proposal")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("board-apply"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Applied. Students are told about their new days."));
    await wf(() => expect(screen.queryByTestId("board-proposal")).toBeNull());
    await fireEvent.press(screen.getByTestId("board-mode-off"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Automatic planning: Off"));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Undone. Automatic planning: Show me first"));
    // Turning it on asks first.
    await fireEvent.press(screen.getByTestId("board-mode-auto"));
    await wf(() => expect(screen.getByText("Turn on automatic planning?")).toBeTruthy());
    // Nothing is changed yet: no second toast says it is on.
    expect(screen.queryByText("Automatic planning: On")).toBeNull();
  });
  it("automatic planning is not in the student list", async () => {
    await render(<AdminOpdBoardScreen />);
    await wf(() => expect(screen.getByTestId("board-row-u3")).toBeTruthy());
    expect(screen.queryByTestId("board-planner")).toBeNull();
  });
  it("a refused run says what broke, and nothing changed", async () => {
    setPlanMock({ refuse: true });
    await render(<AdminOpdRulesScreen />);
    await fireEvent.press(await screen.findByTestId("board-plan-now"));
    await wf(() => expect(screen.getByTestId("board-refused")).toBeTruthy());
    expect(within(screen.getByTestId("board-refused")).getByText(/would have 7 students for 6 seats\.$/)).toBeTruthy();
  });
  it("a view admin sees automatic planning but no controls", async () => {
    await signInAs("viewadmin@example.com");
    await render(<AdminOpdRulesScreen />);
    await wf(() => expect(screen.getByTestId("board-planner-line")).toBeTruthy());
    expect(screen.queryByTestId("board-plan-now")).toBeNull();
    expect(screen.queryByTestId("board-mode-off")).toBeNull();
  });
  it("before the database update it says so calmly", async () => {
    setPlanMock({ ready: false });
    await render(<AdminOpdBoardScreen />);
    await wf(() => expect(screen.getByText("OPD planning is not set up yet")).toBeTruthy());
  });
});

describe("one student's OPD", () => {
  beforeEach(async () => {
    mock.reset();
    await signInAs("admin@example.com");
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id: "u3" });
  });
  afterEach(() => (useLocalSearchParams as jest.Mock).mockReturnValue({}));

  it("pins a day at once with Undo; a remove is put back exactly with the server's restore", async () => {
    const post = jest.spyOn(api, "post");
    await render(withToast(<AdminOpdStudentScreen />));
    const day = (await screen.findAllByTestId(/^opd-day-\d{4}-\d{2}-\d{2}-(morning|evening)$/, {}, { timeout: 8000 }))[0]!;
    await fireEvent.press(day);
    await fireEvent.press(await screen.findByTestId("opd-day-pin"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toMatch(/^Pinned .*The planner will not move it\.$/));
    expect(post).toHaveBeenCalledWith("/clinic/admin/opd/days", expect.objectContaining({ action: "pin", userId: "u3", version: expect.any(Number) }));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/admin/opd/days", expect.objectContaining({ action: "unpin", reason: "Undo" })));
    await fireEvent.press((await screen.findAllByTestId(/^opd-day-\d{4}-\d{2}-\d{2}-(morning|evening)$/, {}, { timeout: 8000 }))[0]!);
    await fireEvent.press(await screen.findByTestId("opd-day-remove"));
    await fireEvent.press(await screen.findByTestId("opd-remove-go"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toMatch(/^Removed /));
    expect(post).toHaveBeenCalledWith("/clinic/admin/opd/days", expect.objectContaining({ action: "remove", blockDate: false }));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(post).toHaveBeenLastCalledWith("/clinic/admin/opd/days", expect.objectContaining({ action: "restore", restore: expect.objectContaining({ userId: "u3", unblock: false }) })));
    await wf(() => expect(screen.getByTestId("toast").props.children).toMatch(/^Undone\. Put back /));
  });
  it("a restore whose follow-up step did not work says what is left to do", async () => {
    setPlanMock({ restoreNote: true });
    await render(withToast(<AdminOpdStudentScreen />));
    await fireEvent.press((await screen.findAllByTestId(/^opd-day-\d{4}-\d{2}-\d{2}-(morning|evening)$/, {}, { timeout: 8000 }))[0]!);
    await fireEvent.press(await screen.findByTestId("opd-day-remove"));
    // Off until he ticks it.
    await fireEvent.press(await screen.findByTestId("opd-remove-block"));
    await fireEvent.press(await screen.findByTestId("opd-remove-go"));
    await wf(() => expect(screen.getByTestId("toast-action")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("The day is back, but the block on that date could not be taken away. Remove it under dates away."));
  });
  it("why this day, history and the staff-only details", async () => {
    await render(<AdminOpdStudentScreen />);
    await fireEvent.press((await screen.findAllByTestId(/^opd-day-\d{4}-\d{2}-\d{2}-(morning|evening)$/, {}, { timeout: 8000 }))[0]!);
    await fireEvent.press(await screen.findByTestId("opd-day-why"));
    await wf(() => expect(screen.getByText("Why this day")).toBeTruthy());
    expect(screen.getByText("Rules that applied")).toBeTruthy();
    expect(screen.getByTestId("opd-details")).toBeTruthy();
    expect(screen.getByTestId("opd-history")).toBeTruthy();
  });
});

describe("one student's OPD: read only and the staff note", () => {
  beforeEach(() => {
    mock.reset();
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id: "u3" });
  });
  afterEach(() => (useLocalSearchParams as jest.Mock).mockReturnValue({}));

  it("a View Admin sees priority and status as read only: no press, nothing sent", async () => {
    await signInAs("viewadmin@example.com");
    const patch = jest.spyOn(api, "patch");
    await render(<AdminOpdStudentScreen />);
    const high = await screen.findByTestId("opd-priority-high", {}, { timeout: 8000 });
    expect(high.props.accessibilityState).toMatchObject({ disabled: true });
    await fireEvent.press(high);
    await fireEvent.press(screen.getByTestId("opd-status-on_hold"));
    expect(patch).not.toHaveBeenCalled();
    expect(screen.queryByTestId("opd-note")).toBeNull();
  });
  it("the staff note starts with the saved one and can be cleared", async () => {
    await signInAs("admin@example.com");
    const patch = jest.spyOn(api, "patch");
    await render(withToast(<AdminOpdStudentScreen />));
    const box = await screen.findByTestId("opd-note", {}, { timeout: 8000 });
    expect(screen.queryByTestId("opd-note-clear")).toBeNull();
    await fireEvent.changeText(box, "Works weekends");
    await fireEvent.press(screen.getByTestId("opd-note-save"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Note saved."));
    await wf(() => expect(screen.getByTestId("opd-note").props.value).toBe("Works weekends"));
    await fireEvent.press(await screen.findByTestId("opd-details-more"));
    await fireEvent.press(await screen.findByTestId("opd-note-clear"));
    await wf(() => expect(patch).toHaveBeenLastCalledWith("/clinic/admin/opd/students/u3", expect.objectContaining({ note: null })));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Note cleared."));
    await wf(() => expect(screen.getByTestId("opd-note").props.value).toBe(""));
  });
});

/** The papers of cases done offline: an OPD day has its one PDF on the first list (r17-requests-cases.test.tsx). */
const firstGet = api.get.bind(api);
const offlineGet = async (path: string, o?: unknown): Promise<unknown> => {
  const r = await firstGet(path, o as never);
  return path === "/clinic/admin/opd/papers" ? { ...(r as object), papers: (r as { papers: object[] }).papers.map((p) => ({ ...p, caseSource: "offline" })) } : r;
};
async function offlinePapers() {
  (useLocalSearchParams as jest.Mock).mockReturnValue({ show: "waiting" });
  jest.spyOn(api, "get").mockImplementation(offlineGet as never);
}

describe("case papers review", () => {
  beforeEach(async () => {
    mock.reset();
    await signInAs("admin@example.com");
    await offlinePapers();
  });
  afterEach(() => (useLocalSearchParams as jest.Mock).mockReturnValue({}));

  it("one by one: a note is needed to ask for changes; after a decision the next paper opens", async () => {
    await render(withToast(<AdminOpdPapersScreen />));
    const rows = await screen.findAllByTestId(/^papers-row-/);
    expect(rows.length).toBeGreaterThanOrEqual(2);
    await fireEvent.press(rows[0]!);
    const first = screen.getByTestId("paper-review");
    expect(first).toBeTruthy();
    await fireEvent.press(screen.getByTestId("paper-changes"));
    await wf(() => expect(screen.getByText("Write what needs to change, so the student knows what to fix.")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("paper-approve"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toMatch(/^Accepted\. .* is told\.$/));
    await wf(() => expect(screen.getByTestId("paper-review")).toBeTruthy());
    await wf(() => expect(screen.getByTestId("paper-note").props.value ?? "").toBe(""));
  });
  it("staff with the review permission (not a Super Admin) can review in the app", async () => {
    await signInAs("viewadmin@example.com");
    jest.spyOn(api, "get").mockImplementation(((path: string, o?: unknown) =>
      offlineGet(path, o).then((r) => (path === "/clinic/admin/opd/papers" ? { ...(r as object), canReview: true } : r))) as never);
    const post = jest.spyOn(api, "post").mockResolvedValue({});
    await render(withToast(<AdminOpdPapersScreen />));
    await fireEvent.press((await screen.findAllByTestId(/^papers-row-/, {}, { timeout: 8000 }))[0]!);
    await fireEvent.press(screen.getByTestId("paper-approve"));
    await wf(() => expect(post).toHaveBeenCalledWith(expect.stringMatching(/^\/clinic\/admin\/opd\/papers\/.+\/review$/), { decision: "approve" }));
    await wf(() => expect(screen.getByTestId("toast").props.children).toMatch(/^Accepted\./));
  });
  it("when the server says the viewer cannot review, the buttons are hidden", async () => {
    await signInAs("viewadmin@example.com");
    await render(<AdminOpdPapersScreen />);
    await fireEvent.press((await screen.findAllByTestId(/^papers-row-/, {}, { timeout: 8000 }))[0]!);
    expect(screen.getByTestId("paper-open")).toBeTruthy();
    expect(screen.queryByTestId("paper-approve")).toBeNull();
  });
  it("staff without the review permission get a plain line", async () => {
    jest.spyOn(api, "get").mockRejectedValue(new ApiFailure("forbidden", "No", 403));
    await render(<AdminOpdPapersScreen />);
    await wf(() => expect(screen.getByTestId("papers-denied")).toBeTruthy());
  });
});
