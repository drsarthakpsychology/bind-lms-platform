// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const reveal = vi.fn(async () => ({ modelAnswer: "A strong model answer.", mustCover: ["Point one", "Point two"], redFlags: ["Red flag one"] }));
const feedback = vi.fn(async () => ({ error: "AI feedback isn't available right now. Use the checklist above." }));
const saveQ = vi.fn(async (input: unknown) => (void input, { saved: true }));
const complete = vi.fn(async (input: unknown) => (void input, { saved: true, score: 50 }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("../actions", () => ({
  revealInterview: (...a: unknown[]) => reveal(...(a as [])),
  interviewFeedback: (...a: unknown[]) => feedback(...(a as [])),
  saveInterviewQuestion: (...a: unknown[]) => saveQ(a[0]),
  completeInterviewSession: (...a: unknown[]) => complete(a[0]),
}));

import { InterviewPanel } from "./panel";
import { clearDraft as dropDraft } from "@/lib/drafts/store";

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
});

describe("InterviewPanel", () => {
  it("asks, follows up, saves the answer per question, then completes after the last", async () => {
    render(<InterviewPanel questions={[{ id: "q1", category: "About you", question: "Why clinical psychology?", followUp: "Why now?" }]} saving />);
    fireEvent.click(screen.getByRole("button", { name: /Start/ }));
    expect(screen.getByText("Question 1 of 1")).toBeInTheDocument();
    // No speech recognition in this browser: no mic button, typing still works.
    expect(screen.queryByRole("button", { name: /Speak instead/ })).toBeNull();
    expect(screen.queryByText("A strong model answer.")).toBeNull();
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "Because I want to help people recover well" } });
    fireEvent.click(screen.getByRole("button", { name: /I've answered/ }));
    expect(screen.getByText("Why now?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Skip the follow-up/ }));
    await screen.findByText("A strong model answer.");

    fireEvent.click(screen.getByLabelText("Point one"));
    expect(screen.getByText(/Your score for this one: 50%/)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Red flag one"));
    expect(screen.getByText(/Your score for this one: 35%/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Get AI feedback/ }));
    await screen.findByText(/AI feedback isn't available right now/);

    fireEvent.click(screen.getByRole("button", { name: /Finish/ }));
    await screen.findByText(/Saved\./);
    expect(saveQ).toHaveBeenCalledWith(
      expect.objectContaining({
        sessionId: expect.any(String),
        questionId: "q1",
        answer: "Because I want to help people recover well",
        covered: ["Point one"],
        flags: ["Red flag one"],
        feedback: null,
      }),
    );
    expect(complete).toHaveBeenCalledWith(expect.objectContaining({ sessionId: expect.any(String) }));
  });

  it("resumes an unfinished panel and edits an earlier answer without duplicating it", async () => {
    const q1 = { id: "q1", category: "About you", question: "Why clinical psychology?", followUp: null };
    const q2 = { id: "q2", category: "Subject knowledge", question: "What is neuroplasticity?", followUp: null };
    render(
      <InterviewPanel
        questions={[]}
        saving
        resume={{ sessionId: "sess-12345", at: 1, questions: [q1, q2], items: [{ id: "q1", answer: "Because I care", covered: ["Point one"], flags: [], feedback: null, pct: 50 }] }}
      />,
    );

    // Opens by itself on the first question without a finished answer.
    await screen.findByText("Question 2 of 2");

    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "The brain rewires itself" } });
    fireEvent.click(screen.getByRole("button", { name: /I've answered/ }));
    await screen.findByText("A strong model answer.");
    fireEvent.click(screen.getByRole("button", { name: /Finish/ }));
    await screen.findByText(/Saved\./);
    expect(saveQ).toHaveBeenCalledWith(expect.objectContaining({ sessionId: "sess-12345", questionId: "q2" }));

    // Edit the earlier, already-saved answer.
    fireEvent.click(screen.getAllByRole("button", { name: /Edit/ })[0]);
    expect(screen.getByLabelText("Your answer")).toHaveValue("Because I care");
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "Because I care deeply" } });
    fireEvent.click(screen.getByRole("button", { name: /I've answered/ }));
    await screen.findByText("A strong model answer.");
    fireEvent.click(screen.getByRole("button", { name: /Save/ }));
    await screen.findByText(/Saved\./);

    // The edit updates the same attempt: q1 saved once here (not duplicated), still two questions.
    const q1Calls = saveQ.mock.calls.filter((c) => (c[0] as { questionId: string }).questionId === "q1");
    expect(q1Calls).toHaveLength(1);
    expect(q1Calls[0][0]).toMatchObject({ answer: "Because I care deeply", covered: ["Point one"] });
    expect(screen.getAllByText("Why clinical psychology?")).toHaveLength(1);
    expect(screen.getAllByText("What is neuroplasticity?")).toHaveLength(1);
  });

  const q1 = { id: "q1", category: "About you", question: "Why clinical psychology?", followUp: "Why now?" };
  const q2 = { id: "q2", category: "Subject knowledge", question: "What is neuroplasticity?", followUp: null };
  const panel = (over: object = {}) => <InterviewPanel questions={[q1, q2]} saving userId="u1" {...over} />;
  const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

  it("the page closed in the middle: the same question, stage and words, even with new questions from the server", async () => {
    render(panel());
    fireEvent.click(screen.getByRole("button", { name: /Start/ }));
    type("Your answer", "Because I want to help");
    fireEvent.click(screen.getByRole("button", { name: /I've answered/ }));
    type("Your answer to the follow-up", "Now is the ti");
    cleanup();
    render(panel({ questions: [{ ...q2, id: "q9" }] }));
    expect(await screen.findByLabelText("Your answer to the follow-up")).toHaveValue("Now is the ti");
    expect(screen.getByText("Question 1 of 2")).toBeInTheDocument();
    cleanup();
    // Another student on this computer, or an interview already finished on the phone.
    render(panel({ userId: "u2" }));
    await act(async () => void (await new Promise((r) => setTimeout(r, 5))));
    expect(screen.getByRole("button", { name: /Start/ })).toBeInTheDocument();
  });

  it("words typed go to the account when the page is hidden, with the whole panel, and another device opens on them", async () => {
    render(panel());
    fireEvent.click(screen.getByRole("button", { name: /Start/ }));
    type("Your answer", "Half a thou");
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
    expect(saveQ).toHaveBeenCalledTimes(1);
    const sent = saveQ.mock.calls[0][0] as { sessionId: string; answer: string };
    expect(sent).toMatchObject({ questionId: "q1", answer: "Half a thou", panel: ["q1", "q2"], open: true });
    cleanup();
    dropDraft("interview:u1");
    const blank = { covered: [], flags: [], feedback: null, pct: 0, open: true };
    render(panel({ resume: { sessionId: sent.sessionId, at: 1, questions: [q1, q2], items: [{ id: "q1", answer: sent.answer, ...blank }, { id: "q2", answer: "", ...blank }] } }));
    expect(await screen.findByLabelText("Your answer")).toHaveValue("Half a thou");
  });

  it("Start again closes the old one and begins empty", async () => {
    render(panel());
    fireEvent.click(screen.getByRole("button", { name: /Start/ }));
    type("Your answer", "Because I want to help");
    cleanup();
    render(panel());
    fireEvent.click(await screen.findByRole("button", { name: /Start again/ }));
    expect(screen.getByLabelText("Your answer")).toHaveValue("");
    expect(complete).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(/back where you stopped/)).toBeNull();
  });
});
