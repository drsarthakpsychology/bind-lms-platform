import { describe, expect, it } from "vitest";
import { checkPicks, markQuiz, parseQuiz, publicQuiz, quizReview, readStoredAnswers, scaleMarks } from "./quiz";

const raw = [
  { q: "Which lobe holds the primary visual cortex?", options: ["Frontal", "Occipital", "Temporal"], answer: 1, why: "Vision is processed at the back of the brain." },
  { id: "b", q: "Short term memory is often said to hold about", options: ["Seven items", "Seventy items"], answer: 0 },
];

describe("parseQuiz", () => {
  it("accepts a clean quiz and fills ids", () => {
    const r = parseQuiz(raw);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.questions.map((q) => q.id)).toEqual(["q1", "b"]);
    expect(r.questions[1].why).toBeNull();
  });
  it("accepts { questions } too", () => {
    expect(parseQuiz({ questions: raw }).ok).toBe(true);
  });
  it.each([
    [[], "Add at least one question."],
    [[{ q: "", options: ["a", "b"], answer: 0 }], "Question 1 has no text."],
    [[{ q: "x", options: ["a"], answer: 0 }], "Question 1 needs 2 to 5 options."],
    [[{ q: "x", options: ["a", "b", "c", "d", "e", "f"], answer: 0 }], "Question 1 needs 2 to 5 options."],
    [[{ q: "x", options: ["a", " "], answer: 0 }], "Question 1 has an empty option."],
    [[{ q: "x", options: ["a", "b"], answer: 2 }], "Pick the right option for question 1."],
  ])("refuses %j", (input, error) => {
    expect(parseQuiz(input)).toEqual({ ok: false, error });
  });
});

describe("answer protection and marking", () => {
  const parsed = parseQuiz(raw);
  if (!parsed.ok) throw new Error(parsed.error);
  const qs = parsed.questions;
  it("publicQuiz carries no key and no explanation", () => {
    const pub = publicQuiz(qs);
    expect(JSON.stringify(pub)).not.toMatch(/answer|why|back of the brain/);
    expect(pub[0]).toEqual({ id: "q1", q: raw[0].q, options: raw[0].options });
  });
  it("checkPicks", () => {
    expect(checkPicks(qs, [1, 0])).toEqual({ ok: true, picks: [1, 0] });
    expect(checkPicks(qs, [1, null])).toEqual({ ok: true, picks: [1, null] });
    expect(checkPicks(qs, [1]).ok).toBe(false);
    expect(checkPicks(qs, [5, 0]).ok).toBe(false);
    expect(checkPicks(qs, [null, null]).ok).toBe(false);
    expect(checkPicks(qs, "1,0").ok).toBe(false);
  });
  it("marks scaled to max marks, null without marks", () => {
    expect(markQuiz(qs, [1, 1], 10)).toEqual({ right: 1, total: 2, marks: 5 });
    expect(markQuiz(qs, [1, 0], null)).toEqual({ right: 2, total: 2, marks: null });
    expect(scaleMarks(1, 3, 10)).toBe(3);
    expect(scaleMarks(2, 3, 10)).toBe(7);
  });
  it("review shows the key", () => {
    expect(quizReview(qs, [0, 0])).toEqual([
      { id: "q1", picked: 0, answer: 1, correct: false, why: raw[0].why },
      { id: "b", picked: 0, answer: 0, correct: true, why: null },
    ]);
  });
  it("readStoredAnswers", () => {
    expect(readStoredAnswers({ picks: [1, null], right: 1, total: 2 })).toEqual({ picks: [1, null], right: 1, total: 2 });
    expect(readStoredAnswers(null)).toBeNull();
    expect(readStoredAnswers({ picks: "x" })).toBeNull();
  });
});
