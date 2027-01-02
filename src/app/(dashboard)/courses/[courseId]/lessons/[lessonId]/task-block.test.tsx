// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  refresh: vi.fn(),
  link: vi.fn(),
  text: vi.fn(),
  quiz: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: h.refresh }) }));
vi.mock("./actions", () => ({
  submitLinkAssignment: (...a: unknown[]) => h.link(...a),
  submitTextAssignment: (...a: unknown[]) => h.text(...a),
  submitQuizAssignment: (...a: unknown[]) => h.quiz(...a),
  prepareSubmissionUpload: vi.fn(),
  submitWithFiles: vi.fn(),
  unsubmitAssignment: vi.fn(),
}));

import { TaskBlock, type StudentTask } from "./task-block";
import { LINK_MESSAGES } from "@/lib/course/post-link";
import type { SubmissionView } from "@/lib/course/assignment";

const POST = "https://www.linkedin.com/posts/asha-rao_mood-activity-7234567890123456789-AbCd";

function task(over: Partial<StudentTask> = {}): StudentTask {
  return {
    id: "a1",
    title: "Your task",
    instructions: "Write a LinkedIn post about what you learned from this lecture.",
    dueAt: "2026-12-16T12:30:00Z",
    allowLate: true,
    maxFiles: 3,
    maxFileMb: 25,
    submission: null,
    kind: "linkedin",
    allows: ["link"],
    objectives: null,
    prompts: [],
    guidelines: null,
    minWords: null,
    maxWords: null,
    rubric: null,
    maxMarks: null,
    quiz: null,
    closed: false,
    canSend: true,
    ...over,
  };
}

function sub(over: Partial<SubmissionView> = {}): SubmissionView {
  return {
    id: "s1",
    earlierFiles: [],
    earlier: [],
    status: "pending_review",
    state: "sent",
    submittedAt: "2026-12-14T10:00:00Z",
    isLate: false,
    text: POST,
    note: null,
    hasAudio: false,
    files: [],
    score: null,
    feedback: null,
    editable: true,
    linkUrl: POST,
    linkHandle: "asha-rao",
    redoCount: 0,
    resends: 0,
    reviewedAt: null,
    quiz: null,
    ...over,
  };
}

const pill = (c: HTMLElement) => within(c.querySelector("header [aria-live]") as HTMLElement).getByText(/./, { selector: "span.rounded-full" });

beforeEach(() => {
  // Written answers keep a draft on the device: start every test without one.
  localStorage.clear();
  h.refresh.mockReset();
  h.link.mockReset();
  h.text.mockReset();
  h.quiz.mockReset();
});

describe("TaskBlock: every status", () => {
  it("Not done: the due line in India time, the instructions and the link field", () => {
    const { container } = render(<TaskBlock viewerId="u1" task={task()} />);
    expect(pill(container)).toHaveTextContent("Not done");
    expect(screen.getByText("Due 16 Dec, 6 pm")).toBeInTheDocument();
    expect(screen.getByLabelText("Paste your post link")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send" })).toBeInTheDocument();
  });

  it("Sent: the link opens in a new tab, safely, with Change link", () => {
    const { container } = render(<TaskBlock viewerId="u1" task={task({ submission: sub() })} />);
    expect(pill(container)).toHaveTextContent("Sent");
    const a = screen.getByRole("link", { name: /linkedin\.com\/posts/ });
    expect(a).toHaveAttribute("href", POST);
    expect(a).toHaveAttribute("target", "_blank");
    expect(a).toHaveAttribute("rel", "noopener noreferrer nofollow");
    expect(screen.getByRole("button", { name: "Change link" })).toBeInTheDocument();
  });

  it("Sent late", () => {
    const { container } = render(<TaskBlock viewerId="u1" task={task({ submission: sub({ isLate: true }) })} />);
    expect(pill(container)).toHaveTextContent("Sent late");
  });

  it("Sent but the task takes no changes: no Change link", () => {
    render(<TaskBlock viewerId="u1" task={task({ submission: sub({ editable: false }) })} />);
    expect(screen.queryByRole("button", { name: "Change link" })).toBeNull();
  });

  it("Do it again: the reviewer's note on top in a warm panel, the field open with the old link", () => {
    const { container } = render(<TaskBlock viewerId="u1" task={task({ submission: sub({ state: "redo", status: "returned", feedback: "I could not open this post. Make it public and send the link again." }) })} />);
    expect(pill(container)).toHaveTextContent("Do it again");
    const note = screen.getByText(/I could not open this post/);
    expect(note.closest("div[class*='border-l-4']")).not.toBeNull();
    expect(screen.getByLabelText("Paste your post link")).toHaveValue(POST);
  });

  it("Accepted: a tick, marks and feedback, the link still opens, nothing to change", () => {
    const { container } = render(<TaskBlock viewerId="u1" task={task({ maxMarks: 10, submission: sub({ state: "accepted", status: "approved", score: 8, feedback: "Clear and personal.", editable: false }) })} />);
    expect(pill(container)).toHaveTextContent("Accepted");
    expect(screen.getByText(/Accepted\. 8 of 10 marks/)).toBeInTheDocument();
    expect(screen.getByText("Clear and personal.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /linkedin\.com/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Change link" })).toBeNull();
    expect(screen.queryByLabelText("Paste your post link")).toBeNull();
  });

  it("Not accepted: the note, locked", () => {
    const { container } = render(<TaskBlock viewerId="u1" task={task({ submission: sub({ state: "rejected", status: "returned", feedback: "This is not your own post.", editable: false }) })} />);
    expect(pill(container)).toHaveTextContent("Not accepted");
    expect(screen.getByText("This is not your own post.")).toBeInTheDocument();
    expect(screen.queryByLabelText("Paste your post link")).toBeNull();
  });

  it("The due time has passed (late not taken, nothing sent): no form", () => {
    const { container } = render(<TaskBlock viewerId="u1" task={task({ closed: true, canSend: false, allowLate: false })} />);
    expect(pill(container)).toHaveTextContent("Due time passed");
    expect(screen.getByText("The due time has passed.")).toBeInTheDocument();
    expect(screen.queryByLabelText("Paste your post link")).toBeNull();
  });

  it("shows objectives, ideas, guidelines, rubric and max marks; folded under the video", () => {
    const t = task({ objectives: "Explain mood in your words.", prompts: ["One thing that surprised you"], guidelines: "Keep it kind.", rubric: "Clarity and honesty.", maxMarks: 10 });
    const { unmount } = render(<TaskBlock viewerId="u1" task={t} />);
    for (const s of ["Explain mood in your words.", "One thing that surprised you", "Keep it kind.", "Clarity and honesty."]) expect(screen.getByText(s)).toBeInTheDocument();
    expect(screen.getByText(/Out of 10 marks/)).toBeInTheDocument();
    unmount();
    render(<TaskBlock viewerId="u1" task={t} compact />);
    expect(screen.getByText("Task details").closest("details")).not.toHaveAttribute("open");
  });
});

describe("TaskBlock: post link", () => {
  it("checks the link as it is typed, with the same sentences as the server", () => {
    render(<TaskBlock viewerId="u1" task={task()} />);
    const input = screen.getByLabelText("Paste your post link");
    // A short link passes here: the server follows it.
    fireEvent.change(input, { target: { value: "https://lnkd.in/abc" } });
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.change(input, { target: { value: "https://example.org/my-post" } });
    expect(screen.getByRole("alert")).toHaveTextContent(LINK_MESSAGES.notLinkedIn);
    fireEvent.change(input, { target: { value: "https://www.linkedin.com/" } });
    expect(screen.getByRole("alert")).toHaveTextContent(LINK_MESSAGES.notPost);
    fireEvent.change(input, { target: { value: POST } });
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText("Ready to send")).toBeInTheDocument();
  });

  it("a bad link is never sent", () => {
    render(<TaskBlock viewerId="u1" task={task()} />);
    fireEvent.change(screen.getByLabelText("Paste your post link"), { target: { value: "hello" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(h.link).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(LINK_MESSAGES.notLink);
  });

  it("send: Sent at once, then the page asks for the saved state", async () => {
    let resolve!: (v: { error: string | null }) => void;
    h.link.mockReturnValueOnce(new Promise((r) => (resolve = r)));
    const { container } = render(<TaskBlock viewerId="u1" task={task()} />);
    fireEvent.change(screen.getByLabelText("Paste your post link"), { target: { value: `${POST}?utm_source=share` } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(pill(container)).toHaveTextContent("Sent");
    expect(h.link).toHaveBeenCalledWith("a1", POST);
    await act(async () => resolve({ error: null }));
    expect(h.refresh).toHaveBeenCalled();
    expect(pill(container)).toHaveTextContent("Sent");
  });

  it("a refused send goes back to Not done with the server's sentence, the typed link kept", async () => {
    h.link.mockResolvedValueOnce({ error: "The due time has passed." });
    const { container } = render(<TaskBlock viewerId="u1" task={task()} />);
    fireEvent.change(screen.getByLabelText("Paste your post link"), { target: { value: POST } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("The due time has passed.");
    expect(pill(container)).toHaveTextContent("Not done");
    expect(screen.getByLabelText("Paste your post link")).toHaveValue(POST);
    expect(h.refresh).not.toHaveBeenCalled();
  });

  it("a dropped connection is said, never silent", async () => {
    h.link.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    render(<TaskBlock viewerId="u1" task={task()} />);
    fireEvent.change(screen.getByLabelText("Paste your post link"), { target: { value: POST } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Check your internet");
    expect(screen.getByLabelText("Paste your post link")).toHaveValue(POST);
  });

  it("Change link opens the field with the sent link", () => {
    render(<TaskBlock viewerId="u1" task={task({ submission: sub() })} />);
    fireEvent.click(screen.getByRole("button", { name: "Change link" }));
    expect(screen.getByLabelText("Paste your post link")).toHaveValue(POST);
    expect(screen.getByRole("button", { name: "Send new link" })).toBeInTheDocument();
  });

  it("a saved link that fails the check is never rendered as a link", () => {
    render(<TaskBlock viewerId="u1" task={task({ submission: sub({ linkUrl: "javascript:alert(1)", text: "javascript:alert(1)" }) })} />);
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("a link sent before the database step (kept only in the text) still shows as the link", () => {
    render(<TaskBlock viewerId="u1" task={task({ submission: sub({ linkUrl: null }) })} />);
    expect(screen.getByRole("link", { name: /linkedin\.com/ })).toHaveAttribute("href", POST);
  });
});

describe("TaskBlock: written answer", () => {
  const t = () => task({ kind: "text", allows: ["text"], minWords: 3, maxWords: 6 });

  it("an answer that is only a link is still the student's sent answer, never an empty box", () => {
    const { container } = render(<TaskBlock viewerId="u1" task={task({ kind: "text", allows: ["text"], submission: sub({ linkUrl: null, text: "https://example.org/my-notes" }) })} />);
    expect(pill(container)).toHaveTextContent("Sent");
    expect(screen.getByText("https://example.org/my-notes")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /example\.org/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Change answer" })).toBeInTheDocument();
  });

  it("counts words live and says the limit sentence", () => {
    render(<TaskBlock viewerId="u1" task={t()} />);
    const area = screen.getByLabelText("Your answer");
    expect(screen.getByText(/Aim for 3 to 6 words/)).toBeInTheDocument();
    fireEvent.change(area, { target: { value: "Mood is" } });
    expect(screen.getByText(/^2 words/)).toBeInTheDocument();
    expect(screen.getByText("Write a little more. Aim for at least 3 words.")).toBeInTheDocument();
    fireEvent.change(area, { target: { value: "one two three four five six seven" } });
    expect(screen.getByText("This is too long. Keep it under 6 words.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(h.text).not.toHaveBeenCalled();
  });

  it("sends the text and keeps it on a refusal", async () => {
    h.text.mockResolvedValueOnce({ error: "This task has already been accepted and can't be edited." });
    const { container } = render(<TaskBlock viewerId="u1" task={t()} />);
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "Mood is how I feel" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(pill(container)).toHaveTextContent("Sent");
    expect(await screen.findByRole("alert")).toHaveTextContent("already been accepted");
    expect(screen.getByLabelText("Your answer")).toHaveValue("Mood is how I feel");
    const fd = h.text.mock.calls[0][2] as FormData;
    expect(fd.get("textContent")).toBe("Mood is how I feel");
  });
});

describe("TaskBlock: written answer draft and the task's state", () => {
  const KEY = "draft:task-text:u1:a1";
  const t = (over: Partial<StudentTask> = {}) => task({ kind: "text", allows: ["text"], ...over });
  const tick = () => act(async () => void (await new Promise((r) => setTimeout(r, 5))));

  it("closed with nothing sent keeps the draft; when the due time is extended the box has it again", async () => {
    localStorage.setItem(KEY, "Written before the due time");
    const closed = render(<TaskBlock viewerId="u1" task={t({ closed: true, canSend: false })} />);
    await tick();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(localStorage.getItem(KEY)).toBe("Written before the due time");
    closed.unmount();

    render(<TaskBlock viewerId="u1" task={t()} />);
    await tick();
    expect(screen.getByLabelText("Your answer")).toHaveValue("Written before the due time");
  });

  it("sent and not changeable for now (sent once, or due time passed) keeps the draft", async () => {
    localStorage.setItem(KEY, "A second go");
    render(<TaskBlock viewerId="u1" task={t({ closed: true, canSend: false, submission: sub({ linkUrl: null, text: "First go", editable: false }) })} />);
    await tick();
    expect(screen.getByText("First go")).toBeInTheDocument();
    expect(screen.queryByText(/You have changes/)).toBeNull();
    expect(localStorage.getItem(KEY)).toBe("A second go");
  });

  it("returned keeps the draft (a reviewer can still ask to do it again)", async () => {
    localStorage.setItem(KEY, "A second go");
    render(<TaskBlock viewerId="u1" task={t({ submission: sub({ linkUrl: null, text: "First go", editable: false, state: "returned", status: "returned" }) })} />);
    await tick();
    expect(localStorage.getItem(KEY)).toBe("A second go");
  });

  it.each(["accepted", "rejected"] as const)("%s is final: the draft is removed", async (state) => {
    localStorage.setItem(KEY, "A second go");
    render(<TaskBlock viewerId="u1" task={t({ submission: sub({ linkUrl: null, text: "First go", editable: false, state }) })} />);
    await tick();
    expect(screen.getByText("First go")).toBeInTheDocument();
    expect(localStorage.getItem(KEY)).toBeNull();
  });
});

describe("TaskBlock: quiz", () => {
  const questions = [
    { id: "q1", q: "Which is a mood?", options: ["Sad", "Table"] },
    { id: "q2", q: "Which is a sign?", options: ["Tremor", "Chair", "Lamp"] },
  ];
  const quizTask = (over: Partial<StudentTask> = {}) => task({ kind: "quiz", allows: [], quiz: questions, maxMarks: 10, ...over });

  it("never has the right answers before sending", () => {
    const { container } = render(<TaskBlock viewerId="u1" task={quizTask()} />);
    expect(screen.getAllByRole("radio")).toHaveLength(5);
    expect(container.textContent).not.toMatch(/Right answer|right\b/i);
    // The data handed in is the public shape only.
    for (const q of questions) expect(Object.keys(q).sort()).toEqual(["id", "options", "q"]);
  });

  it("asks for every answer, then shows the right count and marks", async () => {
    h.quiz.mockResolvedValueOnce({ error: null, result: { right: 1, total: 2, marks: 5 } });
    const { container } = render(<TaskBlock viewerId="u1" task={quizTask()} />);
    fireEvent.click(screen.getByLabelText("Sad"));
    fireEvent.click(screen.getByRole("button", { name: "Send answers" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Answer every question first.");
    expect(h.quiz).not.toHaveBeenCalled();
    fireEvent.click(screen.getByLabelText("Chair"));
    fireEvent.click(screen.getByRole("button", { name: "Send answers" }));
    expect(h.quiz).toHaveBeenCalledWith("a1", [0, 1]);
    // Never an early "Accepted": the button is busy until the server marks it.
    expect(pill(container)).toHaveTextContent("Not done");
    expect(screen.getByRole("button", { name: "Sending" })).toHaveAttribute("aria-busy", "true");
    expect(await screen.findByText("1 of 2 right")).toBeInTheDocument();
    expect(screen.getByText("5 of 10 marks")).toBeInTheDocument();
    expect(h.refresh).toHaveBeenCalled();
  });

  it("a refused quiz send keeps the picks and says why, with no result", async () => {
    h.quiz.mockResolvedValueOnce({ error: "You have already taken this quiz, so it can't be edited." });
    const { container } = render(<TaskBlock viewerId="u1" task={quizTask()} />);
    fireEvent.click(screen.getByLabelText("Sad"));
    fireEvent.click(screen.getByLabelText("Tremor"));
    fireEvent.click(screen.getByRole("button", { name: "Send answers" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("already taken this quiz");
    expect(screen.getByLabelText("Sad")).toBeChecked();
    expect(pill(container)).toHaveTextContent("Not done");
  });

  it("one attempt: a taken quiz shows the result and the review, no Try again", () => {
    const review = [
      { id: "q1", picked: 0, answer: 0, correct: true, why: null },
      { id: "q2", picked: 1, answer: 0, correct: false, why: "A tremor is a sign." },
    ];
    render(<TaskBlock viewerId="u1" task={quizTask({ canSend: false, submission: sub({ state: "accepted", status: "approved", score: 5, editable: false, linkUrl: null, text: null, quiz: { right: 1, total: 2, picks: [0, 1], review } }) })} />);
    expect(screen.getByText("1 of 2 right")).toBeInTheDocument();
    expect(screen.getByText("Right answer: Tremor")).toBeInTheDocument();
    expect(screen.getByText("A tremor is a sign.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });

  it("a second attempt when the rule allows it, with no answers shown", () => {
    render(<TaskBlock viewerId="u1" task={quizTask({ canSend: true, submission: sub({ state: "accepted", status: "approved", score: 5, editable: true, linkUrl: null, text: null, quiz: { right: 1, total: 2, picks: [0, 1], review: null } }) })} />);
    expect(screen.queryByText(/Right answer/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.getAllByRole("radio").every((r) => !(r as HTMLInputElement).checked)).toBe(true);
  });
});

describe("TaskBlock: custom", () => {
  it("shows each allowed part", () => {
    render(<TaskBlock viewerId="u1" task={task({ kind: "custom", allows: ["text", "link"] })} />);
    expect(screen.getByLabelText("Your answer")).toBeInTheDocument();
    expect(screen.getByLabelText("Or paste a link")).toBeInTheDocument();
  });
});
