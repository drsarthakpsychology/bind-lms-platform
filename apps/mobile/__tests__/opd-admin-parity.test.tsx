/**
 * OPD admin tools the website has, in the app: a student's cases (cases done
 * offline with Undo, a case corrected, an OPD day's count corrected, case
 * records matched to the case logs), the planner rules and start dates, the
 * words and send time of the OPD email, and moving a paper to another case.
 * Super Admin changes with Undo; a View Admin reads.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { ApiFailure } from "@/api/errors";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { AdminOpdBoardScreen } from "@/clinic/admin/board";
import { AdminOpdCasesScreen, caseMeta, dayCount } from "@/clinic/admin/cases";
import { AdminOpdRulesScreen } from "@/clinic/admin/rules";
import { AdminOpdPapersScreen } from "@/clinic/admin/papers";
import { go } from "@/api/prefetch";
import { AdminOpdStudentScreen } from "@/clinic/admin/student-sheet";
import { badFields, catchUpLine, emailWordsChange, previewText, readCatchUp, readRules, readVisitLog, rulesChange, rulesDraft, startDates, startLabel, startRulesBody } from "@/clinic/plan";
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

describe("readers and words", () => {
  it("reads a catch-up and says it plainly", () => {
    expect(readCatchUp({})).toEqual({ ok: true, logs: 0, added: 0, restored: 0, voided: 0, blocked: 0, note: null });
    expect(catchUpLine(readCatchUp({ added: 2, restored: 1 }))).toBe("Case records match the case logs: 2 added, 1 put back.");
    expect(catchUpLine(readCatchUp({}))).toBe("Case records already match the case logs.");
    expect(catchUpLine(readCatchUp({ blocked: 1 }))).toMatch(/1 could not change because a paper is uploaded/);
    expect(readCatchUp({ note: "Not ready \u2014 later" }).note).toBe("Not ready, later");
    expect(readVisitLog({ assignmentId: "a", date: "2026-12-01", log: { cases: 3, absent: false } })).toEqual({ assignmentId: "a", date: "2026-12-01", cases: 3, absent: false });
    expect(readVisitLog(null).cases).toBe(0);
  });
  it("a case's line and an OPD day's count", () => {
    const c = { id: "x", source: "offline", completion: "verified", date: "2026-12-01", label: null, assignmentId: null, paperDueOn: "2026-12-10", papers: [{ kind: "case", state: "pending", current: null }], history: [] } as const;
    expect(caseMeta(c as never)).toMatch(/^Done offline · Checked by staff · Case paper: Due by /);
    const cases = [{ assignmentId: "a", completion: "completed" }, { assignmentId: "a", completion: "void" }, { assignmentId: "b", completion: "verified" }];
    expect(dayCount(cases as never, "a")).toBe(1);
  });
  it("rules: only what changed is sent, with how to put it back; out of range says what to choose", () => {
    const r = readRules({ holdDays: 2, maxPerWeek: 3, expectedCasesPerVisit: 2, weeklyRunDay: 0, weeklyRunTime: "21:00", docKinds: ["case"] });
    const was = rulesDraft(r);
    expect(rulesChange(was, was, "c")).toBeNull();
    expect(rulesChange(was, { ...was, holdDays: 4, expectedCasesPerVisit: 2.5, docKinds: ["case", "mmcq"] }, "c")).toEqual({
      body: { cohortId: "c", holdDays: 4, expectedCasesPerVisit: 2.5, docKinds: ["case", "mmcq"] },
      undo: { cohortId: "c", holdDays: 2, expectedCasesPerVisit: 2, docKinds: ["case"] },
    });
    expect(rulesChange(was, { ...was, maxPerWeek: 9 }, "c")).toEqual({ error: "Most OPD days for one student in a week: choose from 1 to 6." });
    expect(startDates({ startRules: [{ durationKey: "2m", startDate: "2027-01-04" }] })).toEqual({ "1m": "", "2m": "2027-01-04", "3m": "", other: "" });
    expect(startRulesBody("c", { "1m": "", "2m": "2027-01-04", "3m": "", other: "" }).rules[1]).toEqual({ durationKey: "2m", startDate: "2027-01-04" });
    expect(startLabel("other")).toBe("Other length students start on");
  });
  it("email words: only {first_name} and {link}, a send time in the day, and a preview without dashes", () => {
    expect(badFields("Hi {first_name}, {name} and {link}")).toEqual(["name"]);
    const was = { sendTime: "18:00", audience: "active", subject: "OPD", body: "Hi {first_name}" } as const;
    expect(emailWordsChange(was, { ...was, sendTime: "23:00" })).toEqual({ error: "Choose a send time from 6 am to 10 pm." });
    expect(emailWordsChange(was, { ...was, body: "Hi {name}" })).toEqual({ error: "Only {first_name} and {link} can be used. Remove {name}." });
    expect(emailWordsChange(was, { ...was, subject: " " })).toEqual({ error: "Write a subject." });
    expect(emailWordsChange(was, was)).toBeNull();
    expect(emailWordsChange(was, { ...was, audience: "all", subject: " New " })).toEqual({ body: { audience: "all", subject: "New" }, undo: { audience: "active", subject: "OPD" } });
    expect(previewText("Hi {first_name} \u2014 see {link}", "L")).toBe("Hi Asha, see L");
    expect(previewText("x", "L")).not.toMatch(DASH);
  });
});

describe("a student's cases", () => {
  beforeEach(async () => {
    mock.reset();
    await signInAs("admin@example.com");
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id: "u3" });
  });
  afterEach(() => (useLocalSearchParams as jest.Mock).mockReturnValue({}));

  it("the student's OPD links to their cases", async () => {
    await render(<AdminOpdStudentScreen />);
    expect(await screen.findByTestId("opd-cases-open", {}, { timeout: 8000 })).toBeTruthy();
  });
  it("adds cases done offline once per form, and Undo takes them off", async () => {
    const post = jest.spyOn(api, "post");
    const patch = jest.spyOn(api, "patch");
    await render(withToast(<AdminOpdCasesScreen />));
    await fireEvent.press(await screen.findByTestId("cases-add-count-plus", {}, { timeout: 8000 }));
    await fireEvent.press(screen.getByTestId("cases-add-save"));
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/admin/opd/cases", { cohortId: expect.any(String), userId: "u3", count: 2, verified: true, clientId: expect.any(String) }));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("2 cases added for Meera Pillai. They can now upload the papers."));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(patch).toHaveBeenCalledTimes(2));
    expect(patch).toHaveBeenCalledWith(expect.stringMatching(/^\/clinic\/admin\/opd\/cases\/case-x/), { void: true, reason: "Added by mistake" });
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Undone. Those cases are taken off."));
  });
  it("corrects an OPD day's count with a reason, and Undo puts the old count back", async () => {
    const patch = jest.spyOn(api, "patch");
    await render(withToast(<AdminOpdCasesScreen />));
    await fireEvent.press(await screen.findByTestId("case-row-case-o0", {}, { timeout: 8000 }));
    await fireEvent.press(screen.getByTestId("case-day-count-plus"));
    await fireEvent.press(screen.getByTestId("case-day-save"));
    expect(patch).not.toHaveBeenCalled();
    expect(screen.getByText("Write why the count changes. The student and the history show it.")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("case-reason"), "Took two cases, logged one");
    await fireEvent.press(screen.getByTestId("case-day-save"));
    await wf(() => expect(patch).toHaveBeenCalledWith("/clinic/admin/opd/case-logs/as-o0", { cases: 2, reason: "Took two cases, logged one" }));
    await wf(() => expect(screen.getByTestId("toast").props.children).toMatch(/^Saved\. .+: 2 cases\.$/));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(patch).toHaveBeenLastCalledWith("/clinic/admin/opd/case-logs/as-o0", { cases: 1, reason: "Undo of a correction made by mistake" }));
  });
  it("marks a case checked with Undo, and matches the case records", async () => {
    const patch = jest.spyOn(api, "patch");
    const post = jest.spyOn(api, "post");
    await render(withToast(<AdminOpdCasesScreen />));
    await fireEvent.press(await screen.findByTestId("case-row-case-o0", {}, { timeout: 8000 }));
    await fireEvent.press(screen.getByTestId("case-checked"));
    await wf(() => expect(patch).toHaveBeenCalledWith("/clinic/admin/opd/cases/case-o0", { verified: true }));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Marked as checked by staff."));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(patch).toHaveBeenLastCalledWith("/clinic/admin/opd/cases/case-o0", { verified: false }));
    await fireEvent.press(screen.getByTestId("cases-catch-up-run"));
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/admin/opd/case-logs/catch-up", {}, { query: { cohort: expect.any(String) }, timeoutMs: 60_000 }));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Case records match the case logs: 1 added."));
  });
  it("a View Admin sees the cases but nothing to change", async () => {
    await signInAs("viewadmin@example.com");
    await render(<AdminOpdCasesScreen />);
    await fireEvent.press(await screen.findByTestId("case-row-case-o0", {}, { timeout: 8000 }));
    expect(screen.queryByTestId("cases-add")).toBeNull();
    expect(screen.queryByTestId("cases-catch-up")).toBeNull();
    expect(screen.queryByTestId("case-checked")).toBeNull();
    expect(screen.queryByTestId("case-void")).toBeNull();
  });
});

jest.mock("@/api/prefetch", () => ({ ...jest.requireActual("@/api/prefetch"), go: jest.fn() }));

describe("planner rules", () => {
  beforeEach(async () => {
    mock.reset();
    await signInAs("admin@example.com");
  });

  it("the board opens the rules", async () => {
    await render(<AdminOpdBoardScreen />);
    await fireEvent.press(await screen.findByTestId("board-rules", {}, { timeout: 8000 }));
    expect(go).toHaveBeenCalledWith("/admin/clinic/rules");
  });
  it("saves only the changed rules with Undo", async () => {
    const patch = jest.spyOn(api, "patch");
    await render(withToast(<AdminOpdRulesScreen />));
    await fireEvent.press(await screen.findByTestId("rules-holdDays-plus", {}, { timeout: 8000 }));
    await fireEvent.press(screen.getByTestId("rules-expectedCasesPerVisit-plus"));
    await fireEvent.press(screen.getByTestId("rules-day-3"));
    await fireEvent.press(screen.getByTestId("rules-mmcq"));
    await fireEvent.press(screen.getByTestId("rules-save"));
    await wf(() => expect(patch).toHaveBeenCalledWith("/clinic/admin/opd/engine", { cohortId: expect.any(String), holdDays: 3, expectedCasesPerVisit: 2.5, weeklyRunDay: 3, docKinds: ["case", "mmcq"] }));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Saved. The planner uses them from its next run."));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(patch).toHaveBeenLastCalledWith("/clinic/admin/opd/engine", { cohortId: expect.any(String), holdDays: 2, expectedCasesPerVisit: 2, weeklyRunDay: 0, docKinds: ["case"] }));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Undone. The rules are as they were."));
  });
  it("hides the start dates when an older server answers not found", async () => {
    const put = jest.spyOn(api, "put").mockRejectedValueOnce(new ApiFailure("not_found", "Not found", 404));
    await render(withToast(<AdminOpdRulesScreen />));
    expect(await screen.findByTestId("rules-start", {}, { timeout: 8000 })).toBeTruthy();
    await fireEvent.press(screen.getByTestId("rules-start-1m"));
    await fireEvent.press(await screen.findByTestId("date-today"));
    await fireEvent.press(await screen.findByTestId("rules-start-save"));
    await wf(() => expect(put).toHaveBeenCalledWith("/clinic/admin/opd/start-rules", expect.objectContaining({ cohortId: expect.any(String) })));
    await wf(() => expect(screen.queryByTestId("rules-start")).toBeNull());
  });
  it("a View Admin sees the rules but cannot change them", async () => {
    await signInAs("viewadmin@example.com");
    await render(<AdminOpdRulesScreen />);
    expect(await screen.findByTestId("rules-readonly", {}, { timeout: 8000 })).toBeTruthy();
    expect(screen.queryByTestId("rules-save")).toBeNull();
    expect(screen.queryByTestId("rules-holdDays-plus")).toBeNull();
    expect(screen.getByTestId("rules-start-1m")).toBeTruthy();
  });
});

describe("OPD email words", () => {
  beforeEach(async () => {
    mock.reset();
    await signInAs("admin@example.com");
  });

  it("saves the subject, audience and words with Undo; a field it cannot fill says what to remove", async () => {
    const put = jest.spyOn(api, "put");
    await render(withToast(<AdminOpdBoardScreen />));
    await fireEvent.changeText(await screen.findByTestId("board-emails-body", {}, { timeout: 8000 }), "Hello {name}");
    await fireEvent.press(screen.getByTestId("board-emails-words-save"));
    expect(screen.getByTestId("board-emails-words-error").props.children).toBe("Only {first_name} and {link} can be used. Remove {name}.");
    await fireEvent.changeText(screen.getByTestId("board-emails-body"), "Hello ");
    await fireEvent.press(screen.getByTestId("board-emails-add-name"));
    await fireEvent.changeText(screen.getByTestId("board-emails-subject"), "Your OPD days");
    await fireEvent.press(screen.getByTestId("board-emails-audience-all"));
    expect(screen.getByText("Hello Asha")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("board-emails-words-save"));
    await wf(() => expect(put).toHaveBeenLastCalledWith("/clinic/admin/opd/email-reminders", { cohortId: expect.any(String), audience: "all", subject: "Your OPD days", body: "Hello {first_name}" }));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Email saved."));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(put).toHaveBeenLastCalledWith("/clinic/admin/opd/email-reminders", { cohortId: expect.any(String), audience: "active", subject: "Check your OPD schedule", body: "Hello {first_name}. Your OPD days are in the app: {link}" }));
  });
  it("a View Admin sees the words as a preview only", async () => {
    await signInAs("viewadmin@example.com");
    await render(<AdminOpdBoardScreen />);
    expect(await screen.findByTestId("board-emails-preview", {}, { timeout: 8000 })).toBeTruthy();
    expect(screen.queryByTestId("board-emails-subject")).toBeNull();
    expect(screen.queryByTestId("board-emails-words-save")).toBeNull();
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

describe("a paper on the wrong case", () => {
  beforeEach(async () => {
    mock.reset();
    await signInAs("admin@example.com");
    await offlinePapers();
  });
  afterEach(() => {
    (useLocalSearchParams as jest.Mock).mockReturnValue({});
    jest.restoreAllMocks();
  });

  it("moves it to another case of the student, and Undo moves it back", async () => {
    const added = (await api.post<{ id: string }[]>("/clinic/admin/opd/cases", { cohortId: "c2", userId: "u3", count: 1 }))!;
    const other = added[0]!.id;
    const post = jest.spyOn(api, "post");
    await render(withToast(<AdminOpdPapersScreen />));
    await fireEvent.press(await screen.findByTestId("papers-row-pp-o0", {}, { timeout: 8000 }));
    await fireEvent.press(screen.getByTestId("paper-relink"));
    await fireEvent.press(await screen.findByTestId(`paper-relink-${other}`, {}, { timeout: 8000 }));
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/admin/opd/papers/pp-o0/relink", { caseId: other }));
    await wf(() => expect(screen.getByTestId("toast").props.children).toMatch(/^Moved to the case of .+\.$/));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(post).toHaveBeenLastCalledWith("/clinic/admin/opd/papers/pp-o0/relink", { caseId: "case-o0" }));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Undone. The paper is back on its first case."));
  });
  it("is not offered when the server has no cases list", async () => {
    jest.spyOn(api, "get").mockImplementation(((path: string, opts?: never) => {
      if (path === "/clinic/admin/opd/cases") return Promise.reject(new ApiFailure("not_found", "Not found", 404));
      return offlineGet(path, opts);
    }) as typeof api.get);
    await render(<AdminOpdPapersScreen />);
    await fireEvent.press(await screen.findByTestId("papers-row-pp-o0", {}, { timeout: 8000 }));
    await fireEvent.press(screen.getByTestId("paper-relink"));
    await wf(() => expect(screen.queryByTestId("paper-relink-list")).toBeNull());
    expect(screen.queryByTestId("paper-relink")).toBeNull();
  });
});
