/**
 * Lecture tasks in the app (round 12, package E): the readers with the new
 * fields absent and present, the shared rules, every status on screen, the
 * link, writing and quiz sends against the mock server, the old-server
 * fallbacks, and the tasks list.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { lectureView } from "@/api/adapt-core";
import { assignmentPageView } from "@/api/adapt-learn";
import type { Assignment, AssignmentRow, LectureDetail } from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { lectureDetail, MOCK_QUIZ, taskFixture, taskSubmission } from "@/api/mock/fixtures";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { setPhoneOffsetForTest } from "@/clinic/logic";
import { AssignmentPart, modesOf, sentLink, wordLine } from "@/lecture/assignment";
import { setClipboardForTest } from "@/lecture/handin-ui";
import { actionWord, dueText, indiaWhen, marksText, mayChange, rowState, statusPill, TaskCard, taskKind, taskState } from "@/lecture/task-card";
import { AssignmentScreen } from "@/screens/learn/assignment";
import { AssignmentsBody, groupRows, listWords, openCount } from "@/screens/learn/assignments";
import { LectureScreen } from "@/screens/lecture/lecture";
import { render } from "./utils";

beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => {
  mock.reset();
  setPhoneOffsetForTest(330);
  setClipboardForTest(null);
  (useLocalSearchParams as jest.Mock).mockReturnValue({});
});
afterEach(() => {
  setPhoneOffsetForTest(null);
  setClipboardForTest(undefined);
  jest.restoreAllMocks();
});

const NOW = Date.parse("2026-12-14T06:00:00Z");
const OLD_ASSIGNMENT = { id: "a1", lessonId: "l5", courseId: "c", title: "Write up", instructions: "Do it", submissionType: "text", dueAt: null, allowLate: true, maxFiles: 1, maxFileMb: 20, acceptedFormats: [], submission: { id: "s1", status: "returned", submittedAt: null, isLate: false, text: "x", note: null, hasAudio: false, files: [], score: 7, feedback: "ok", editable: false } };

/* ---------------------------------------------------------------- readers */

describe("reading the server's answer", () => {
  it("an older server: no task field appears, so today's screen is kept", () => {
    const l = lectureView({ id: "l5", title: "L", assignment: OLD_ASSIGNMENT });
    const a = l.assignment!;
    for (const k of ["kind", "allows", "required", "objectives", "prompts", "guidelines", "minWords", "maxWords", "rubric", "maxMarks", "resubmit", "quiz", "closed", "canSend"]) expect(a).not.toHaveProperty(k);
    for (const k of ["state", "linkUrl", "linkHandle", "redoCount", "resends", "reviewedAt", "quiz"]) expect(a.submission).not.toHaveProperty(k);
    expect(taskKind(a)).toBeNull();
    expect(taskState(a)).toBe("returned");
  });

  it("a new server: every field is read, and bad values are made safe", () => {
    const l = lectureView({
      id: "l7",
      assignment: {
        ...OLD_ASSIGNMENT,
        kind: "linkedin",
        allows: ["link", "nonsense"],
        required: true,
        objectives: "Learn",
        prompts: ["One", 2, null],
        guidelines: null,
        minWords: 0,
        maxWords: 300.4,
        rubric: "Clear",
        maxMarks: 10,
        resubmit: "once",
        closed: false,
        canSend: true,
        submission: { ...OLD_ASSIGNMENT.submission, status: "returned", editable: true, state: "redo", linkUrl: "javascript:alert(1)", linkHandle: "asha", redoCount: 2, resends: 1, reviewedAt: "2026-12-12T00:00:00Z" },
      },
    });
    const a = l.assignment!;
    expect(a).toMatchObject({ kind: "linkedin", allows: ["link"], required: true, objectives: "Learn", prompts: ["One", "2"], guidelines: null, minWords: null, maxWords: 300, rubric: "Clear", maxMarks: 10, resubmit: "once", closed: false, canSend: true });
    expect(a.submission).toMatchObject({ state: "redo", linkUrl: null, linkHandle: "asha", redoCount: 2, resends: 1 });
    expect(taskState(a)).toBe("redo");
  });

  it("an unknown kind is dropped, so it falls back to today's behaviour", () => {
    const a = lectureView({ id: "l", assignment: { ...OLD_ASSIGNMENT, kind: "hologram" } }).assignment!;
    expect(a).not.toHaveProperty("kind");
  });

  it("a quiz never carries its key into the app", () => {
    const a = lectureView({ id: "l", assignment: { ...OLD_ASSIGNMENT, kind: "quiz", quiz: [{ id: "q1", q: "Q?", options: ["A", "B"], answer: 1, why: "secret" }, { id: "q2", q: "Too few", options: ["A"] }] } }).assignment!;
    expect(a.quiz).toEqual([{ id: "q1", q: "Q?", options: ["A", "B"] }]);
    expect(JSON.stringify(a)).not.toMatch(/secret|answer/);
  });

  it("list rows: new fields read when sent, absent otherwise", () => {
    const page = assignmentPageView({ items: [{ id: "a", lessonId: "l", status: "not_started" }, { id: "b", lessonId: "l", status: "not_started", kind: "text", state: "redo", required: false, maxMarks: 10, isLate: true }, { id: "c", status: "graded", kind: "weird", state: "odd" }] });
    expect(page.items[0]).not.toHaveProperty("kind");
    expect(page.items[0]).not.toHaveProperty("state");
    expect(page.items[1]).toMatchObject({ kind: "text", state: "redo", required: false, maxMarks: 10, isLate: true });
    expect(page.items[2]).not.toHaveProperty("kind");
    expect(page.items[2]).not.toHaveProperty("state");
  });
});

/* ------------------------------------------------------------------ rules */

describe("task rules", () => {
  it("reads older statuses as task states", () => {
    const sub = taskSubmission("sent");
    expect(taskState({ submission: null })).toBe("not_done");
    expect(taskState({ submission: { ...sub, state: undefined, status: "pending_review" } })).toBe("sent");
    expect(taskState({ submission: { ...sub, state: undefined, status: "approved" } })).toBe("accepted");
    expect(taskState({ submission: { ...sub, state: undefined, status: "returned", editable: true } })).toBe("redo");
    expect(taskState({ submission: { ...sub, state: undefined, status: "returned", editable: false } })).toBe("returned");
    expect(rowState({ status: "not_started" })).toBe("not_done");
    expect(rowState({ status: "submitted" })).toBe("sent");
    expect(rowState({ status: "not_started", state: "redo" })).toBe("redo");
  });

  it("says when work may be sent or changed, as the server does", () => {
    const past = new Date(NOW - 1000).toISOString();
    expect(mayChange(taskFixture("linkedin", "not_done"), NOW)).toBe(true);
    expect(mayChange(taskFixture("linkedin", "sent"), NOW)).toBe(true);
    expect(mayChange(taskFixture("linkedin", "sent", { resubmit: "never" }), NOW)).toBe(false);
    expect(mayChange({ ...taskFixture("linkedin", "sent", { resubmit: "once" }), submission: taskSubmission("sent", { resends: 1 }) }, NOW)).toBe(false);
    expect(mayChange(taskFixture("linkedin", "accepted"), NOW)).toBe(false);
    expect(mayChange(taskFixture("linkedin", "rejected"), NOW)).toBe(false);
    expect(mayChange(taskFixture("linkedin", "redo", { dueAt: past, allowLate: false }), NOW)).toBe(true);
    expect(mayChange(taskFixture("linkedin", "not_done", { dueAt: past, allowLate: false }), NOW)).toBe(false);
    expect(mayChange(taskFixture("linkedin", "not_done", { closed: true }), NOW)).toBe(false);
    // A quiz under "once": one more try after the first, none after the second.
    expect(mayChange({ ...taskFixture("quiz", "accepted", { resubmit: "once" }), submission: taskSubmission("accepted", { resends: 0 }) }, NOW)).toBe(true);
    expect(mayChange({ ...taskFixture("quiz", "accepted", { resubmit: "once" }), submission: taskSubmission("accepted", { resends: 1 }) }, NOW)).toBe(false);
  });

  it("names every status in plain words", () => {
    const past = new Date(NOW - 1000).toISOString();
    expect(statusPill(taskFixture("linkedin", "not_done"), NOW).label).toBe("Not done");
    expect(statusPill(taskFixture("linkedin", "sent"), NOW).label).toBe("Sent");
    expect(statusPill({ ...taskFixture("linkedin", "sent"), submission: taskSubmission("sent", { isLate: true }) }, NOW).label).toBe("Sent late");
    expect(statusPill(taskFixture("linkedin", "redo"), NOW).label).toBe("Do it again");
    expect(statusPill(taskFixture("linkedin", "accepted"), NOW)).toMatchObject({ label: "Accepted", tick: true });
    expect(statusPill(taskFixture("linkedin", "rejected"), NOW).label).toBe("Not accepted");
    expect(statusPill(taskFixture("linkedin", "not_done", { dueAt: past, allowLate: false }), NOW).label).toBe("The due time has passed");
  });

  it("gives the due time in India time, and says so on a phone abroad", () => {
    expect(indiaWhen("2026-12-16T12:30:00Z", NOW)).toBe("16 Dec, 6:00 pm");
    expect(dueText("2026-12-16T12:30:00Z", NOW)).toBe("Due 16 Dec, 6:00 pm");
    expect(dueText("2026-12-12T00:00:00Z", NOW)).toBe("Was due 12 Dec, 5:30 am");
    expect(dueText(null, NOW)).toBeNull();
    setPhoneOffsetForTest(240);
    expect(dueText("2026-12-16T12:30:00Z", NOW)).toBe("Due 16 Dec, 6:00 pm India time");
  });

  it("kind-aware words, marks and counts", () => {
    expect(actionWord("linkedin", "not_done")).toBe("Paste your link");
    expect(actionWord("quiz", "not_done")).toBe("Take the quiz");
    expect(actionWord("text", "redo")).toBe("Do it again");
    expect(actionWord(undefined, "not_done")).toBe("Hand in");
    expect(marksText(8, 10)).toBe("8 of 10");
    expect(marksText(90, null)).toBe("90 of 100");
    expect(marksText(null, 10)).toBeNull();
    expect(wordLine(120, 150, 300)).toBe("120 words · aim for 150 to 300");
    expect(wordLine(1, null, null)).toBe("1 word");
    expect(modesOf({ kind: "custom", allows: ["link", "file"] })).toEqual(["link", "file"]);
    expect(modesOf({ kind: "custom", allows: [] })).toEqual(["text"]);
    expect(modesOf({ kind: "linkedin" })).toEqual(["link"]);
    expect(sentLink(taskSubmission("sent", { text: "https://example.org/a" }))).toBe("https://example.org/a");
    expect(sentLink(taskSubmission("sent", { text: "javascript:x" }))).toBeNull();
  });
});

/* ---------------------------------------------------------- each state */

function lectureWith(a: Assignment): LectureDetail {
  return { ...lectureDetail("l7")!, assignment: a };
}

describe("each status on screen", () => {
  it("not done: instructions, objectives, prompts, rubric and marks, and the link field", async () => {
    await render(<AssignmentPart lecture={lectureDetail("l7")!} />);
    expect(screen.getByTestId("task-pill")).toHaveProp("accessibilityLabel", "Status: Not done");
    expect(screen.getByText("What this task is for")).toBeTruthy();
    expect(screen.getByText("A myth about anxiety the lecture cleared up")).toBeTruthy();
    expect(screen.getByTestId("task-max-marks")).toHaveTextContent("Out of 10 marks");
    expect(screen.getByTestId("task-link-field")).toBeTruthy();
    expect(screen.getByTestId("task-due")).toHaveTextContent(/^Due /);
  });

  it("sent and sent late: the link as a row and Change link", async () => {
    await render(<AssignmentPart lecture={lectureWith({ ...taskFixture("linkedin", "sent"), submission: taskSubmission("sent", { isLate: true, linkUrl: "https://www.linkedin.com/posts/a_b-activity-7273727372737273727-x" }) })} />);
    expect(screen.getAllByText("Sent late").length).toBeGreaterThan(0);
    expect(screen.getByTestId("task-link")).toBeTruthy();
    expect(screen.getByTestId("task-change")).toHaveTextContent("Change link");
    expect(screen.queryByTestId("task-link-field")).toBeNull();
  });

  it("do it again: the reviewer's note in the warm panel, the field open", async () => {
    await render(<AssignmentPart lecture={lectureWith(taskFixture("linkedin", "redo"))} />);
    expect(screen.getByTestId("task-redo")).toBeTruthy();
    expect(screen.getByText("Add one example from your own week.")).toBeTruthy();
    expect(screen.getByTestId("task-link-field")).toBeTruthy();
  });

  it("accepted: a tick, the marks, the feedback, the link still opens, nothing to change", async () => {
    await render(<AssignmentPart lecture={lectureWith(taskFixture("linkedin", "accepted"))} />);
    expect(screen.getByTestId("task-marks")).toHaveProp("accessibilityLabel", "Marks: 8 of 10");
    expect(screen.getByText("Clear and personal. Good use of the case from the lecture.")).toBeTruthy();
    expect(screen.getByTestId("task-link")).toBeTruthy();
    expect(screen.queryByTestId("task-change")).toBeNull();
    expect(screen.queryByTestId("task-link-field")).toBeNull();
  });

  it("not accepted: the note, locked", async () => {
    await render(<AssignmentPart lecture={lectureWith(taskFixture("linkedin", "rejected"))} />);
    expect(screen.getAllByText("Not accepted").length).toBeGreaterThan(0);
    expect(screen.getByText("This post is not about this lecture.")).toBeTruthy();
    expect(screen.queryByTestId("task-change")).toBeNull();
  });

  it("closed: the due time has passed, no way to send", async () => {
    await render(<AssignmentPart lecture={lectureWith(taskFixture("custom", "not_done", { dueAt: new Date(Date.now() - 1000).toISOString(), allowLate: false }))} />);
    expect(screen.getByTestId("task-closed")).toHaveTextContent("The due time has passed.");
    expect(screen.queryByTestId("task-send")).toBeNull();
  });

  it("writing: a live word count", async () => {
    await render(<AssignmentPart lecture={lectureWith(taskFixture("text", "not_done", { minWords: 3, maxWords: 5 }))} />);
    expect(screen.getByTestId("task-word-count")).toHaveTextContent("0 words · aim for 3 to 5");
    await fireEvent.changeText(screen.getByTestId("task-text"), "one two three four five six");
    expect(screen.getByTestId("task-word-count")).toHaveTextContent("6 words · aim for 3 to 5");
  });

  it("writing that seems to name a patient: what to take out, and false alarm sends it", async () => {
    const post = jest.spyOn(api, "post").mockRejectedValueOnce(new ApiFailure("bad_request", "Take out a phone number.", 400, { patientDetails: ["phone"] })).mockResolvedValue({} as never);
    await render(<AssignmentPart lecture={lectureWith(taskFixture("text", "not_done", { minWords: null, maxWords: null }))} />);
    await fireEvent.changeText(screen.getByTestId("task-text"), "He said call 98765 43210");
    await fireEvent.press(screen.getByTestId("task-send"));
    await waitFor(() => expect(screen.getByText("Take out a phone number. Patients must not be named in your work.")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("task-patient-send"));
    await waitFor(() => expect(post).toHaveBeenLastCalledWith(expect.stringMatching(/\/text$/), { text: "He said call 98765 43210", falseAlarm: true }));
    expect(post.mock.calls[0]![1]).toEqual({ text: "He said call 98765 43210" });
    post.mockRestore();
  });

  it("custom: the allowed ways to send, picked by chips", async () => {
    await render(<AssignmentPart lecture={lectureWith(taskFixture("custom", "not_done"))} />);
    expect(screen.getByTestId("task-text")).toBeTruthy();
    await fireEvent.press(screen.getByText("Paste a link"));
    expect(screen.getByTestId("task-link-field")).toBeTruthy();
    await fireEvent.press(screen.getByText("Upload a file"));
    expect(screen.getByTestId("handin-files")).toBeTruthy();
  });

  it("an older server keeps today's assignment part", async () => {
    await render(<AssignmentPart lecture={lectureDetail("l5")!} />);
    expect(screen.queryByTestId("task")).toBeNull();
    expect(screen.getByTestId("handin-files")).toBeTruthy();
  });

  it("the About card shows the kind, the status and opens the task", async () => {
    const open = jest.fn();
    await render(<TaskCard a={taskFixture("linkedin", "redo")} requires={false} now={Date.now()} onOpen={open} />);
    const card = screen.getByTestId("lecture-assignment-card");
    expect(card.props.accessibilityLabel).toMatch(/LinkedIn post .*Do it again/);
    await fireEvent.press(card);
    expect(open).toHaveBeenCalled();
  });
});

/* ----------------------------------------------------- sends (mock server) */

/** A send button takes one press until it redraws, or LOCK_MS (src/ds/button.tsx): a real thumb is slower than that. */
const thumb = () => new Promise((r) => setTimeout(r, 550));

async function openTask(lessonId: string) {
  (useLocalSearchParams as jest.Mock).mockReturnValue({ lessonId });
  await render(<AssignmentScreen />);
  await screen.findByTestId("task");
}

describe("sending", () => {
  it("a link: checked while typing, sent at once, shown as a row, changeable", async () => {
    await openTask("l7");
    await fireEvent.changeText(screen.getByTestId("task-link-field"), "https://www.linkedin.com/in/ananya");
    await thumb();
    await fireEvent.press(screen.getByTestId("task-send"));
    expect(screen.getByText("This is not a post. Open the post itself and copy its link.")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("task-link-field"), "Here: https://www.linkedin.com/posts/ananya-iyer_x-activity-7273727372737273727-AbCd?utm_source=share");
    expect(screen.getByText("Ready to send.")).toBeTruthy();
    await thumb();
    await fireEvent.press(screen.getByTestId("task-send"));
    await waitFor(() => expect(screen.getByTestId("task-link")).toBeTruthy());
    expect(screen.getByTestId("task-pill")).toHaveProp("accessibilityLabel", "Status: Sent");
    expect(mock.log().some((r) => r.path.endsWith("/assignments/t7/link"))).toBe(true);
    await fireEvent.press(screen.getByTestId("task-change"));
    expect(screen.getByTestId("task-link-field").props.value).toBe("https://www.linkedin.com/posts/ananya-iyer_x-activity-7273727372737273727-AbCd");
    expect(screen.getByTestId("task-send")).toHaveTextContent(/Send new link/);
  });

  it("a failed send puts the status back and keeps the typed link", async () => {
    await openTask("l7");
    const link = "https://www.linkedin.com/feed/update/urn:li:activity:7273727372737273727";
    await fireEvent.changeText(screen.getByTestId("task-link-field"), link);
    jest.spyOn(api, "post").mockRejectedValueOnce(new ApiFailure("server_error", "x", 500));
    await thumb();
    await fireEvent.press(screen.getByTestId("task-send"));
    await waitFor(() => expect(screen.getByText("Something went wrong on our side. Try again in a minute.")).toBeTruthy());
    expect(screen.getByTestId("task-pill")).toHaveProp("accessibilityLabel", "Status: Not done");
    expect(screen.getByTestId("task-link-field").props.value).toBe(link);
  });

  it("an older server without the link route: the link goes through the text route", async () => {
    await openTask("l7");
    const post = jest.spyOn(api, "post");
    post.mockRejectedValueOnce(new ApiFailure("not_found", "That could not be found.", 404));
    await fireEvent.changeText(screen.getByTestId("task-link-field"), "https://www.linkedin.com/feed/update/urn:li:activity:7273727372737273727");
    await thumb();
    await fireEvent.press(screen.getByTestId("task-send"));
    await waitFor(() => expect(screen.getByTestId("task-link")).toBeTruthy());
    expect(post.mock.calls.map((c) => c[0])).toEqual(["/assignments/t7/link", "/assignments/t7/text"]);
  });

  it("paste from the clipboard when the phone has it", async () => {
    setClipboardForTest({ getStringAsync: async () => " https://www.linkedin.com/pulse/what-i-learned-asha " });
    await openTask("l7");
    await fireEvent.press(screen.getByTestId("task-paste"));
    expect(screen.getByTestId("task-link-field").props.value).toBe("https://www.linkedin.com/pulse/what-i-learned-asha");
  });

  it("no clipboard module: no paste button (the field's own paste still works)", async () => {
    await openTask("l7");
    expect(screen.queryByTestId("task-paste")).toBeNull();
  });

  it("do it again with writing: the note, the word limit, then Sent", async () => {
    await openTask("l3");
    expect(screen.getByTestId("task-redo")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("task-text"), "Too short.");
    await thumb();
    await fireEvent.press(screen.getByTestId("task-send"));
    expect(screen.getByText("Write a little more. Aim for at least 40 words.")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("task-text"), Array.from({ length: 45 }, (_, i) => `word${i}`).join(" "));
    await thumb();
    await fireEvent.press(screen.getByTestId("task-send"));
    await waitFor(() => expect(screen.getByTestId("task-pill")).toHaveProp("accessibilityLabel", "Status: Sent"));
    expect(screen.queryByTestId("task-redo")).toBeNull();
  });

  it("a quiz: questions in place, no key before sending, marks after", async () => {
    await openTask("l4");
    const why = "Losing interest or pleasure is one of the two core signs.";
    expect(screen.getByText(`1. ${MOCK_QUIZ[0]!.q}`)).toBeTruthy();
    expect(screen.queryByTestId("task-quiz-review")).toBeNull();
    expect(screen.queryByText(why)).toBeNull();
    await thumb();
    await fireEvent.press(screen.getByTestId("task-send"));
    expect(screen.getByText("Answer every question first.")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("task-quiz-0-0"));
    await fireEvent.press(screen.getByTestId("task-quiz-1-1"));
    await fireEvent.press(screen.getByTestId("task-quiz-2-0"));
    await thumb();
    await fireEvent.press(screen.getByTestId("task-send"));
    await waitFor(() => expect(screen.getByTestId("task-quiz-score")).toHaveTextContent("2 of 3 right"));
    expect(screen.getByTestId("task-marks")).toHaveProp("accessibilityLabel", "Marks: 4 of 6");
    // One more try is left under "once", so the right answers stay hidden.
    expect(screen.queryByText(why)).toBeNull();
    await fireEvent.press(screen.getByTestId("task-change"));
    await fireEvent.press(screen.getByTestId("task-quiz-0-0"));
    await fireEvent.press(screen.getByTestId("task-quiz-1-1"));
    await fireEvent.press(screen.getByTestId("task-quiz-2-1"));
    await thumb();
    await fireEvent.press(screen.getByTestId("task-send"));
    await waitFor(() => expect(screen.getByTestId("task-quiz-review")).toBeTruthy());
    expect(screen.getByText(why)).toBeTruthy();
    expect(screen.queryByTestId("task-change")).toBeNull();
  });
});

/* ------------------------------------------ server replies are read safely */

describe("replies from the server are read like every answer", () => {
  const LINK = "https://www.linkedin.com/feed/update/urn:li:activity:7273727372737273727";

  it("an http link, an unknown state and no files list: made safe, no crash", async () => {
    await openTask("l7");
    // The reload after the send waits, so what is on screen is the reply as the app read it.
    mock.setDelay(20_000);
    jest.spyOn(api, "post").mockResolvedValueOnce({ submission: { id: "s9", status: "pending_review", state: "teleported", linkUrl: "http://evil.example/x", text: "http://evil.example/x", editable: true } });
    await fireEvent.changeText(screen.getByTestId("task-link-field"), LINK);
    await thumb();
    await fireEvent.press(screen.getByTestId("task-send"));
    await waitFor(() => expect(screen.getByTestId("task-status")).toBeTruthy());
    expect(screen.getByTestId("task-pill")).toHaveProp("accessibilityLabel", "Status: Sent");
    // Never a tappable link: the http address stays plain text the student can read.
    expect(screen.queryByTestId("task-link")).toBeNull();
    expect(screen.getByTestId("task-sent-text").props.accessibilityRole).toBeUndefined();
  });

  it("a reply that is not a hand-in keeps the guess until the reload", async () => {
    await openTask("l7");
    mock.setDelay(20_000);
    jest.spyOn(api, "post").mockResolvedValueOnce({});
    await fireEvent.changeText(screen.getByTestId("task-link-field"), LINK);
    await thumb();
    await fireEvent.press(screen.getByTestId("task-send"));
    await waitFor(() => expect(screen.getByTestId("task-link")).toBeTruthy());
    expect(screen.getByTestId("task-pill")).toHaveProp("accessibilityLabel", "Status: Sent");
  });

  it("a quiz review sent while an attempt is left is not kept or shown", async () => {
    await openTask("l4");
    mock.setDelay(20_000);
    const why = "Sent too early.";
    jest.spyOn(api, "post").mockResolvedValueOnce({
      submission: { id: "s4", status: "approved", state: "accepted", editable: false, files: [], score: 2, resends: 0, quiz: { right: 1, total: 3, picks: [0, 0, 0], review: [{ id: "q1", picked: 0, answer: 0, correct: true, why }] } },
      result: { right: 1, total: 3, marks: 2 },
    });
    for (const id of ["task-quiz-0-0", "task-quiz-1-0", "task-quiz-2-0"]) await fireEvent.press(screen.getByTestId(id));
    await thumb();
    await fireEvent.press(screen.getByTestId("task-send"));
    await waitFor(() => expect(screen.getByTestId("task-quiz-score")).toHaveTextContent("1 of 3 right"));
    expect(screen.queryByTestId("task-quiz-review")).toBeNull();
    expect(screen.queryByText(why)).toBeNull();
  });

  it("the review stays hidden while the app's own rule counts an attempt left, whatever the server sent", async () => {
    const a = taskFixture("quiz", "accepted", { resubmit: "once", submission: taskSubmission("accepted", { resends: 0, quiz: { right: 3, total: 3, picks: [0, 1, 1], review: [{ id: "q1", picked: 0, answer: 0, correct: true, why: "Shown too early" }] } }) });
    await render(<AssignmentPart lecture={lectureWith(a)} />);
    expect(screen.queryByTestId("task-quiz-review")).toBeNull();
    expect(screen.queryByText("Shown too early")).toBeNull();
  });
});

/* -------------------------------------------------------- lecture and list */

describe("the lecture and the tasks list", () => {
  it("the lecture names the tab Your task and the About card shows the status", async () => {
    (useLocalSearchParams as jest.Mock).mockReturnValue({ lessonId: "l7" });
    await render(<LectureScreen />);
    const card = await screen.findByTestId("lecture-assignment-card");
    expect(card.props.accessibilityLabel).toMatch(/Not done/);
    expect(screen.getByText("Your task")).toBeTruthy();
    await fireEvent.press(card);
    expect(await screen.findByTestId("task")).toBeTruthy();
  });

  const row = (o: Partial<AssignmentRow>): AssignmentRow => ({ id: "x", lessonId: "l", courseId: "c", title: "T", lessonTitle: "L", week: 1, dueAt: null, status: "not_started", score: null, ...o });

  it("groups: Do it again first, kind-aware words, marks out of the task's marks", async () => {
    const items = [
      row({ id: "r", title: "Redo me", kind: "text", state: "redo" }),
      row({ id: "q", title: "Quiz me", kind: "quiz", state: "not_done" }),
      row({ id: "o", title: "Old one" }),
      row({ id: "s", title: "Sent one", status: "submitted", kind: "link", state: "sent", isLate: true }),
      row({ id: "a", title: "Accepted one", status: "graded", kind: "linkedin", state: "accepted", score: 8, maxMarks: 10 }),
      row({ id: "n", title: "Rejected one", status: "graded", kind: "linkedin", state: "rejected" }),
    ];
    const g = groupRows(items);
    expect(g.redo.map((r) => r.id)).toEqual(["r"]);
    expect(g.todo.map((r) => r.id).sort()).toEqual(["o", "q"]);
    expect(openCount(items)).toBe(3);
    // An older server lists redo as "not_started" with no state: still counted once.
    expect(openCount([row({ status: "not_started" })])).toBe(1);
    await render(<AssignmentsBody items={items} now={NOW} />);
    expect(screen.getAllByText("Do it again").length).toBeGreaterThan(0);
    expect(screen.getByText("Take the quiz")).toBeTruthy();
    expect(screen.getByText("Hand in")).toBeTruthy();
    expect(screen.getByText("Sent late")).toBeTruthy();
    expect(screen.getByText("8 of 10")).toBeTruthy();
    expect(screen.getByText("Not accepted")).toBeTruthy();
  });
  it("an older server (no kinds): the list keeps its older words", async () => {
    const items = [row({ id: "o", title: "To send" }), row({ id: "w", title: "Waiting", status: "submitted" }), row({ id: "m", title: "Marked one", status: "graded", score: 90 }), row({ id: "z", title: "No score", status: "graded" })];
    await render(<AssignmentsBody items={items} now={NOW} />);
    for (const w of ["To hand in", "Waiting for a mark", "Handed in", "90 of 100"]) expect(screen.getByText(w)).toBeTruthy();
    expect(screen.getAllByText("Marked").length).toBe(2);
    expect(screen.queryByText("To do")).toBeNull();
    expect(screen.queryByText("Checked")).toBeNull();
    expect(listWords(false)).toMatchObject({ allDone: "All handed in" });
    expect(listWords(false).lead(2)).toBe("2 to hand in");
    expect(listWords(true).lead(2)).toBe("2 to do");
  });
});
