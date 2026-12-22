// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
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

beforeEach(() => vi.clearAllMocks());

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
        questions={[q1, q2]}
        saving
        resume={{ sessionId: "sess-12345", items: [{ id: "q1", answer: "Because I care", covered: ["Point one"], flags: [], feedback: null, pct: 50 }] }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Resume/ }));
    // Lands on the first question without a saved answer.
    expect(screen.getByText("Question 2 of 2")).toBeInTheDocument();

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
});
