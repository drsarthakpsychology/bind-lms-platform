/**
 * Round 12, lecture tasks on the owner's phone: the readers take any answer
 * (fields absent, present, unknown words), the per-lecture review decides
 * (accept with marks, redo with a one-tap note, not accepted, reopen, accept
 * ticked, remind), a race refreshes the list, the database step's sentence
 * shows before the SQL, an older server gets a calm state, view-only admins
 * see everything and no buttons, and the student page shows the Tasks list.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { notJson } from "@/api/client";
import { ApiFailure } from "@/api/errors";
import { ACCEPT_MANY_MAX, adminCalls, getLectureReview } from "@/admin/api";
import { isMissingLecture, isMissingRoute } from "@/admin/screens/review-lecture";
import { CATCH_ALL_SENTENCE } from "@/admin/screens/review-tasks";
import { readFileSync } from "fs";
import { resolve } from "path";
import { mock } from "@/api/mock/server";
import { tasksMock } from "@/admin/mock-tasks";
import { courseTasksFrom, lectureReviewFrom, safeStudent, submissionsFrom, taskRowFrom, taskStateOf } from "@/admin/safe";
import { LearningScreen } from "@/admin/screens/learning";
import { AdminLessonsScreen, lessonNotice } from "@/admin/screens/lessons";
import { AdminReviewScreen, subWord } from "@/admin/screens/review";
import { adjustCounts, applyOverrides, checkMarks, checkNote, decisionFail, dueLine, filterRows, freshOverrides, linkPlace, tabOfState } from "@/admin/screens/review-tasks";
import { AdminStudentScreen } from "@/admin/screens/student";
import { opsMock } from "@/admin/mock-ops";
import { api, session } from "@/auth";
import { render } from "./utils";

const params = useLocalSearchParams as jest.Mock;

async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}
const row = (id: string) => tasksMock.state()[0]!.rows.find((r) => r.submissionId === id)!;

describe("task readers and rules", () => {
  it("reads a lecture review with fields absent, present and unknown", () => {
    const empty = lectureReviewFrom(null);
    expect(empty).toMatchObject({ task: null, items: [], ready: true, canWrite: false, tab: "all", pages: 1 });
    expect(empty.redoNotes).toHaveLength(3);
    expect(empty.counts).toEqual({ check: 0, redo: 0, accepted: 0, rejected: 0, notsent: 0, all: 0 });
    const r = lectureReviewFrom({ lecture: { id: "l1", title: "L1" }, task: { id: "t", kindLabel: "LinkedIn post", maxMarks: 10 }, ready: false, canWrite: true, redoNotes: ["Only this"], items: [{ studentId: "u1", submissionId: "s1", state: "weird" }, { studentId: "u2" }, { name: "no id" }], counts: { check: "2" } });
    // A word the app does not know is shown as it is ("unknown"), never treated as waiting.
    expect(r.items.map((x) => x.state)).toEqual(["unknown", "not_done"]);
    expect(r).toMatchObject({ ready: false, canWrite: true, redoNotes: ["Only this"], counts: { check: 2 } });
    expect(r.task).toMatchObject({ kindLabel: "LinkedIn post", maxMarks: 10, required: true, dueAt: null });
  });

  it("opens only https links, keeps known flags, maps database words", () => {
    const x = taskRowFrom({ studentId: "u1", submissionId: "s", state: "pending_review", link: { url: "javascript:alert(1)" }, flags: [{ kind: "off_roster", text: "Gone" }, { kind: "made_up", text: "x" }, { kind: "handle_differs" }] });
    expect(x.link).toBeNull();
    expect(x.state).toBe("sent");
    expect(x.flags).toEqual([{ kind: "off_roster", text: "Gone" }]);
    expect(taskRowFrom({ studentId: "u", link: { url: "https://www.linkedin.com/posts/a", handle: "a" } }).link).toEqual({ url: "https://www.linkedin.com/posts/a", handle: "a" });
    expect(taskStateOf("approved", true)).toBe("accepted");
    expect(taskStateOf("redo", true)).toBe("redo");
    expect(taskStateOf(undefined, false)).toBe("not_done");
    expect(taskStateOf("on_hold", true)).toBe("unknown");
    expect(taskStateOf("on_hold", false)).toBe("not_done");
    expect(tabOfState("unknown")).toBeNull();
  });

  it("redo and not accepted are decided, never waiting, in the hand-ins list", () => {
    const l = submissionsFrom({ items: [{ id: "a", status: "redo" }, { id: "b", status: "rejected" }, { id: "c", status: "submitted" }, { id: "d", state: "accepted", status: "approved" }, { id: "e", status: "something new" }, { id: "f", status: "pending_review", linkUrl: "https://www.linkedin.com/posts/x", linkHandle: "x" }] });
    expect(l.items.map((s) => [s.status, s.reviewed])).toEqual([["graded", "redo"], ["graded", "rejected"], ["pending", null], ["graded", "approved"], ["pending", null], ["pending", null]]);
    expect(l.pending).toBe(3);
    expect(l.items[5]!.link).toEqual({ url: "https://www.linkedin.com/posts/x", handle: "x" });
    expect(subWord(l.items[0]!)).toBe("Do it again");
    expect(subWord(l.items[1]!)).toBe("Not accepted");
  });

  it("course counts and the student Tasks list are optional", () => {
    expect(courseTasksFrom({ course: { id: "k" }, lectures: [{ lessonId: "l1", task: { kindLabel: "Quiz" }, stats: { sent: 2 } }, { lessonId: "l2", task: null }] })).toEqual([expect.objectContaining({ lessonId: "l1", courseId: "k", stats: expect.objectContaining({ sent: 2, averageMarks: null }) })]);
    expect(safeStudent({ id: "u" }).tasks).toBeUndefined();
    expect(safeStudent({ id: "u", tasks: { items: [{ lessonId: "l", state: "nope", sentAt: "2026-12-01" }], mustDo: { sent: 1, total: 2 } } }).tasks).toMatchObject({ mustDo: { sent: 1, total: 2 }, items: [{ state: "unknown" }] });
  });

  it("the catch-all sentence is the server's, word for word", () => {
    const src = readFileSync(resolve(__dirname, "../../../src/app/api/app/v1/[...path]/route.ts"), "utf8");
    expect(src).toContain(`"${CATCH_ALL_SENTENCE}"`);
  });

  it("marks, notes, tabs and words", () => {
    expect(checkMarks("", 10)).toEqual({ marks: null });
    expect(checkMarks("7", 10)).toEqual({ marks: 7 });
    expect(checkMarks("7.5", 10)).toEqual({ error: "Marks must be a whole number from 0 to 10." });
    expect(checkMarks("11", 10)).toHaveProperty("error");
    expect(checkMarks("-1", 10)).toHaveProperty("error");
    expect(checkMarks("5", null)).toEqual({ marks: null });
    expect(checkNote("  ")).toEqual({ error: "Write a note for the student first." });
    expect(tabOfState("returned")).toBeNull();
    expect(tabOfState("not_done")).toBe("notsent");
    expect(dueLine("2026-12-16T13:00:00Z")).toBe("16 Dec, 6:30 pm");
    expect(dueLine(null)).toBe("");
    expect(linkPlace("https://www.linkedin.com/posts/a")).toBe("linkedin.com/posts/a");
    expect(decisionFail(new ApiFailure("unavailable", "Run the step.", 503, { missingStep: true }))).toEqual({ line: "Run the step.", changed: false, missingStep: true });
    expect(decisionFail(new ApiFailure("conflict", "Changed.", 409))).toMatchObject({ changed: true, missingStep: false });
    // An older server's catch-all (JSON not_found with its sentence) is a missing route too.
    expect(isMissingRoute(new ApiFailure("not_found", CATCH_ALL_SENTENCE, 404))).toBe(true);
    expect(isMissingLecture(new ApiFailure("not_found", CATCH_ALL_SENTENCE, 404))).toBe(false);
    // A missing route (an older server's plain 404) is not a missing lecture (the server's own 404).
    expect(isMissingRoute(notJson(404))).toBe(true);
    expect(isMissingLecture(notJson(404))).toBe(false);
    expect(isMissingLecture(new ApiFailure("not_found", "Not found.", 404))).toBe(true);
    expect(isMissingRoute(new ApiFailure("not_found", "Not found.", 404))).toBe(false);
  });

  it("a decision moves the row and the numbers at once, and a fresher list replaces it", () => {
    const base = lectureReviewFrom({ items: [{ studentId: "a", name: "Asha", submissionId: "s1", state: "sent", sentAt: "2026-12-02" }, { studentId: "b", name: "Bina", submissionId: "s2", state: "sent", sentAt: "2026-12-01" }, { studentId: "c", name: "Chetan", state: "not_done" }], stats: { toCheck: 2, accepted: 0 }, counts: { check: 2, accepted: 0, all: 3, notsent: 1 } });
    const o = { s1: { state: "accepted" as const, score: 8, at: 100 } };
    const rows = applyOverrides(base.items, o);
    expect(rows[0]).toMatchObject({ state: "accepted", score: 8 });
    expect(filterRows(rows, "check", "").map((r) => r.name)).toEqual(["Bina"]);
    expect(filterRows(base.items, "check", "").map((r) => r.name)).toEqual(["Bina", "Asha"]);
    expect(filterRows(base.items, "all", "che").map((r) => r.name)).toEqual(["Chetan"]);
    const n = adjustCounts(base.stats, base.counts, base.items, o);
    expect(n.stats).toMatchObject({ toCheck: 1, accepted: 1 });
    expect(n.counts).toMatchObject({ check: 1, accepted: 1, all: 3 });
    expect(freshOverrides(o, 50)).toEqual(o);
    expect(freshOverrides(o, 200)).toEqual({});
  });

  it("the lesson notice is read only when the server sends one", () => {
    expect(lessonNotice({ id: "l", notice: " Set the due time. " })).toBe("Set the due time.");
    expect(lessonNotice({ id: "l" })).toBeNull();
    expect(lessonNotice(null)).toBeNull();
  });
});

describe("reading and sending in parts", () => {
  afterEach(() => jest.restoreAllMocks());

  it("one row per student across pages", async () => {
    const page = (p: number) => ({ pages: 2, page: p, items: p === 1 ? [{ studentId: "a", name: "A" }, { studentId: "b", name: "B" }] : [{ studentId: "b", name: "B again" }, { studentId: "c", name: "C" }] });
    jest.spyOn(api, "get").mockImplementation(async (_path: string, opts?: { query?: Record<string, unknown> }) => page(Number(opts?.query?.page ?? 1)) as never);
    const r = await getLectureReview("l1");
    expect(r.items.map((x) => x.name)).toEqual(["A", "B", "C"]);
    expect(r.total).toBe(3);
  });

  it("accept-many goes in groups of at most 200 and adds the counts", async () => {
    const post = jest.spyOn(api, "post").mockImplementation(async (_path: string, body?: unknown) => ({ accepted: (body as { ids: string[] }).ids.length - 1, changed: 1 }) as never);
    const ids = Array.from({ length: 450 }, (_, i) => `id${i}`);
    expect(await adminCalls.acceptMany(ids)).toEqual({ accepted: 447, changed: 3 });
    expect(post.mock.calls.map((c) => (c[1] as { ids: string[] }).ids.length)).toEqual([ACCEPT_MANY_MAX, ACCEPT_MANY_MAX, 50]);
  });
});

describe("as the Super Admin", () => {
  beforeAll(async () => {
    await signInAs("admin@example.com");
  });
  beforeEach(() => {
    mock.reset();
    opsMock.reset();
    tasksMock.reset();
    params.mockReturnValue({ lesson: "l1" });
  });

  it("shows the header, the numbers and the tabs of a lecture", async () => {
    await render(<AdminReviewScreen />);
    expect(await screen.findByTestId("task-stats")).toBeTruthy();
    expect(screen.getByText("LinkedIn post")).toBeTruthy();
    expect(screen.getByText("Out of 10")).toBeTruthy();
    expect(screen.getByTestId("task-average")).toBeTruthy();
    // To check: oldest first, with Sent late and flags on the rows.
    expect(screen.getByTestId("task-row-u5")).toBeTruthy();
    expect(screen.getByText("Sent late")).toBeTruthy();
    expect(screen.queryByTestId("task-row-u8")).toBeNull();
    await fireEvent.press(screen.getByTestId("task-tab-accepted"));
    expect(screen.getByTestId("task-row-u8")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("task-tab-notsent"));
    expect(screen.getByTestId("task-row-u6")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("task-tab-all"));
    await fireEvent.changeText(screen.getByTestId("task-search"), "meera");
    expect(screen.getByTestId("task-row-u3")).toBeTruthy();
    expect(screen.queryByTestId("task-row-u5")).toBeNull();
  });

  it("accepts with marks and feedback; marks outside 0 to max are refused on the phone", async () => {
    await render(<AdminReviewScreen />);
    await fireEvent.press(await screen.findByTestId("task-row-u5"));
    expect(screen.getByTestId("task-link")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("task-marks"), "12");
    await fireEvent.press(screen.getByTestId("task-accept"));
    expect(screen.getByText("Marks must be a whole number from 0 to 10.")).toBeTruthy();
    expect(row("ts1").state).toBe("sent");
    await fireEvent.changeText(screen.getByTestId("task-marks"), "9");
    await fireEvent.changeText(screen.getByTestId("task-feedback"), "Well put.");
    await fireEvent.press(screen.getByTestId("task-accept"));
    await waitFor(() => expect(row("ts1")).toMatchObject({ state: "accepted", score: 9, feedback: "Well put." }));
    await waitFor(() => expect(screen.queryByTestId("task-sheet")).toBeNull());
    await waitFor(() => expect(screen.queryByTestId("task-row-u5")).toBeNull());
  });

  it("a To check row shows the student's own note, apart from the reviewer's words", async () => {
    await render(<AdminReviewScreen />);
    await fireEvent.press(await screen.findByTestId("task-row-u5"));
    expect(screen.getByText("Their note")).toBeTruthy();
    expect(screen.getByText("I made the post public this morning.")).toBeTruthy();
    expect(screen.getByTestId("task-accept")).toBeTruthy();
  });

  it("a decided row shows the reviewer's note from feedback", async () => {
    await render(<AdminReviewScreen />);
    await fireEvent.press(await screen.findByTestId("task-tab-redo"));
    await fireEvent.press(await screen.findByTestId("task-row-u2"));
    expect(screen.getByText("Your note to them")).toBeTruthy();
    expect(screen.getByText("I could not open this post. Make it public and send the link again.")).toBeTruthy();
  });

  it("while Accept is in flight, Reopen is not offered", async () => {
    let finish: (v: unknown) => void = () => undefined;
    const spy = jest.spyOn(adminCalls, "acceptTask").mockImplementation(() => new Promise((res) => (finish = res)) as never);
    try {
      await render(<AdminReviewScreen />);
      await fireEvent.press(await screen.findByTestId("task-row-u5"));
      await fireEvent.press(screen.getByTestId("task-accept"));
      expect(screen.getByTestId("task-sheet-state")).toBeTruthy();
      expect(screen.queryByTestId("task-reopen")).toBeNull();
      expect(screen.getByTestId("task-redo").props.accessibilityState).toMatchObject({ disabled: true });
      expect(screen.getByTestId("task-reject").props.accessibilityState).toMatchObject({ disabled: true });
      expect(screen.getByTestId("task-accept")).toBeTruthy();
      finish({ status: "approved" });
      await waitFor(() => expect(screen.queryByTestId("task-sheet")).toBeNull());
    } finally {
      spy.mockRestore();
    }
  });

  it("a lecture that is gone says so, apart from an older server", async () => {
    params.mockReturnValue({ lesson: "nope" });
    await render(<AdminReviewScreen />);
    expect(await screen.findByTestId("task-lecture-gone")).toBeTruthy();
    expect(screen.getByText("This lecture was not found.")).toBeTruthy();
    expect(screen.queryByTestId("task-review-soon")).toBeNull();
  });

  it("asks to redo with a one-tap note; the note is required", async () => {
    await render(<AdminReviewScreen />);
    await fireEvent.press(await screen.findByTestId("task-row-u12"));
    expect(screen.getByTestId("task-flags")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("task-redo"));
    await fireEvent.press(screen.getByTestId("task-note-go"));
    expect(screen.getByText("Write a note for the student first.")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("task-note-2"));
    expect(screen.getByTestId("task-note").props.value).toBe("This is not your own post.");
    await fireEvent.press(screen.getByTestId("task-note-go"));
    await waitFor(() => expect(row("ts3")).toMatchObject({ state: "redo", feedback: "This is not your own post.", redoCount: 1, note: null }));
  });

  it("marks not accepted with a note, and reopens an accepted one", async () => {
    await render(<AdminReviewScreen />);
    await fireEvent.press(await screen.findByTestId("task-row-u5"));
    await fireEvent.press(screen.getByTestId("task-reject"));
    await fireEvent.changeText(screen.getByTestId("task-note"), "Not about this lecture.");
    await fireEvent.press(screen.getByTestId("task-note-go"));
    await waitFor(() => expect(row("ts1")).toMatchObject({ state: "rejected", feedback: "Not about this lecture.", note: "I made the post public this morning." }));

    await fireEvent.press(screen.getByTestId("task-tab-accepted"));
    await fireEvent.press(await screen.findByTestId("task-row-u8"));
    await fireEvent.press(screen.getByTestId("task-reopen"));
    await fireEvent.press(screen.getByTestId("task-note-0"));
    await fireEvent.press(screen.getByTestId("task-note-go"));
    await waitFor(() => expect(row("ts5").state).toBe("redo"));
  });

  it("changed since opened: the answer rolls back and the list is fresh", async () => {
    await render(<AdminReviewScreen />);
    await fireEvent.press(await screen.findByTestId("task-row-u5"));
    tasksMock.change("ts1", "redo"); // the student took it back meanwhile
    await fireEvent.press(screen.getByTestId("task-accept"));
    await waitFor(() => expect(screen.queryByTestId("task-sheet")).toBeNull());
    expect(row("ts1").state).toBe("redo");
    await fireEvent.press(screen.getByTestId("task-tab-redo"));
    expect(await screen.findByTestId("task-row-u5")).toBeTruthy();
  });

  it("before the database step, redo shows the server's sentence and nothing changes", async () => {
    tasksMock.setReady(false);
    await render(<AdminReviewScreen />);
    expect(await screen.findByTestId("task-not-ready")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("task-row-u5"));
    await fireEvent.press(screen.getByTestId("task-redo"));
    await fireEvent.press(screen.getByTestId("task-note-1"));
    await fireEvent.press(screen.getByTestId("task-note-go"));
    expect(await screen.findByText("Run the database step 2026_12_13_lecture_tasks.sql first.")).toBeTruthy();
    expect(row("ts1").state).toBe("sent");
    expect(screen.getByTestId("task-sheet")).toBeTruthy();
  });

  it("accepts all ticked at once, and reminds those who have not sent once a day", async () => {
    await render(<AdminReviewScreen />);
    await fireEvent.press(await screen.findByTestId("task-pick-u5-check"));
    await fireEvent.press(screen.getByTestId("task-pick-u1-check"));
    expect(screen.getByText("Accept all ticked (2)")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("task-accept-many"));
    await waitFor(() => expect([row("ts1").state, row("ts2").state]).toEqual(["accepted", "accepted"]));
    expect(row("ts3").state).toBe("sent");

    await fireEvent.press(screen.getByTestId("task-remind"));
    await waitFor(() => expect(tasksMock.state()[0]!.remindedToday).toBe(true));
  });

  it("an older server: a calm state here, and the hand-ins list keeps working", async () => {
    tasksMock.offline(true);
    try {
      await render(<AdminReviewScreen />);
      expect(await screen.findByTestId("task-review-soon")).toBeTruthy();
      expect(screen.queryByTestId("task-lecture-gone")).toBeNull();
      expect(screen.queryByTestId("load-error")).toBeNull();
      params.mockReturnValue({});
      await render(<AdminReviewScreen />);
      expect(await screen.findByTestId("sub-s1")).toBeTruthy();
      expect(screen.queryByTestId("review-lectures")).toBeNull();
    } finally {
      tasksMock.offline(false);
    }
  });

  it("Review and Learning list each lecture's task counts and open it", async () => {
    params.mockReturnValue({});
    await render(<AdminReviewScreen />);
    expect(await screen.findByTestId("review-lectures-l1")).toBeTruthy();
    expect(screen.getByText("4 to check")).toBeTruthy();
    await render(<LearningScreen />);
    expect(await screen.findByTestId("task-lectures-l2")).toBeTruthy();
  });

  it("the student page shows Sent x of y must-do tasks", async () => {
    params.mockReturnValue({ id: "u5" });
    await render(<AdminStudentScreen />);
    expect(await screen.findByTestId("student-tasks")).toBeTruthy();
    expect(screen.getByText("Sent 2 of 2 must-do tasks")).toBeTruthy();
    expect(screen.getByTestId("student-task-l2")).toBeTruthy();
  });

  it("an unlock that could not set the due time shows the server's line", async () => {
    tasksMock.noticeOnUnlock(true);
    await render(<AdminLessonsScreen />);
    await fireEvent.press(await screen.findByTestId("lesson-l3"));
    await fireEvent.press(screen.getByTestId("lesson-state-unlocked"));
    await fireEvent.press(screen.getByTestId("confirm-go"));
    expect(await screen.findByTestId("lessons-notice")).toBeTruthy();
    expect(screen.getByText(/due time could not be set/)).toBeTruthy();
  });
});

describe("as a view-only admin", () => {
  beforeAll(async () => {
    await signInAs("viewadmin@example.com");
  });
  beforeEach(() => {
    mock.reset();
    tasksMock.reset();
    params.mockReturnValue({ lesson: "l1" });
  });

  it("sees everything with the view-only line and no buttons", async () => {
    await render(<AdminReviewScreen />);
    expect(await screen.findByTestId("task-stats")).toBeTruthy();
    expect(screen.queryByTestId("task-remind")).toBeNull();
    expect(screen.queryByTestId("task-pick-u5-check")).toBeNull();
    await fireEvent.press(screen.getByTestId("task-row-u5"));
    expect(screen.getByTestId("task-link")).toBeTruthy();
    expect(screen.getByTestId("task-view-only")).toBeTruthy();
    for (const id of ["task-accept", "task-redo", "task-reject", "task-marks"]) expect(screen.queryByTestId(id)).toBeNull();
  });
});
