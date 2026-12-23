/**
 * Quick quiz and Revise today on the mock server (mock builds only), as
 * src/lib/quick/server.ts answers: one question at a time, the first answer
 * final, the answer only after picking.
 */
import type * as P from "../types";
import { prepData } from "./cases";
import { FAIL, held, keep, nextSeed, PlayError, rng, shuffled, swap } from "./kit";

const ROUND = 10;
type Card = { topic: string; case?: string; lines?: string[]; prompt: string; right: string; wrong: string[]; why: string; whyNot?: string; exam?: P.PrepQView };
const CARDS: Card[] = [
  { topic: "Medicines", lines: ["Lithium 900 mg at night", "Ibuprofen 400 mg, three times a day"], prompt: "What is the main worry here?", right: "Lithium can build up in the blood", wrong: ["Ibuprofen stops working", "Too much sleep", "Nothing, it is safe"], why: "Ibuprofen makes the kidneys clear less lithium.", whyNot: "The two together do matter: this pair is one to avoid." },
  { topic: "Clinical words", case: "“I can hear them talking about me when the room is empty.”", prompt: "Which word goes in the case sheet?", right: "Auditory hallucinations", wrong: ["Delusion", "Illusion", "Flight of ideas"], why: "Hearing voices with no one there is a hallucination.", whyNot: "That word is for something else." },
  { topic: "Tell them apart", prompt: "Four years of low mood on most days. Which one does this belong to?", right: "Persistent depressive disorder", wrong: ["Major depressive disorder", "Bipolar I disorder", "Adjustment disorder"], why: "Two years or more of low mood on most days." },
];
type Round = { mode: string; topic: string; cards: Card[]; seed: number; marks: boolean[] };

let nothingDue = false;
/** Tests: Revise today has nothing due. */
export function setNothingDue(x: boolean) {
  nothingDue = x;
}
export const resetQuiz = () => setNothingDue(false);

const optionsOf = (r: Round, n: number) => shuffled([r.cards[n]!.right, ...r.cards[n]!.wrong], rng(r.seed + n));
function view(r: Round, n: number): P.QuizView {
  const c = r.cards[n]!;
  return { n, topic: c.topic, ...(c.case ? { case: c.case } : {}), ...(c.lines ? { lines: c.lines } : {}), prompt: c.prompt, options: optionsOf(r, n), ...(c.exam ? { exam: c.exam } : {}), ...(r.mode === "revise" ? { again: true as const } : {}) };
}
const examCards = (): Card[] =>
  prepData.PREP.map((q) => ({ topic: "Exam question", prompt: q.stem, right: q.options[q.answer]!, wrong: q.options.filter((_, i) => i !== q.answer), why: q.explanation, exam: { id: q.id, subject: q.subject, topic: q.topic, type: q.type, stem: q.stem, ...(q.passage ? { passage: q.passage } : {}), ...(q.statements ? { statements: q.statements } : {}), ...(q.lists ? { lists: q.lists } : {}), options: q.options } }));

export const QUIZ = {
  deal(input: { mode?: string; topic?: string; more?: boolean }): P.QuizDeal {
    const mode = input?.mode === "revise" ? "revise" : "quiz";
    if (mode === "revise" && nothingDue && !input?.more) return { ok: true, empty: true };
    const want = input?.topic === "medicines" ? CARDS.filter((c) => c.topic === "Medicines") : mode === "revise" ? [...CARDS.slice(0, 1), ...examCards()] : [...CARDS, ...examCards()];
    const r: Round = { mode, topic: input?.topic ?? "all", cards: want.slice(0, mode === "revise" ? 3 : ROUND), seed: nextSeed(), marks: [] };
    return { ok: true, token: keep(r), total: r.cards.length, topic: r.topic, question: view(r, 0) };
  },
  answer(input: { token?: string; n?: number; pick?: number }): P.QuizAnswer {
    let r: Round;
    try {
      r = held<Round>(input?.token);
    } catch {
      throw new PlayError(400, "bad_request", "This round has ended. Start a new one.", { ended: true });
    }
    const n = r.marks.length;
    const c = r.cards[n];
    const options = c ? optionsOf(r, n) : [];
    if (!c || input.n !== n || options[input.pick ?? -1] === undefined) throw FAIL();
    const answer = options.indexOf(c.right);
    const correct = input.pick === answer;
    const next: Round = { ...r, marks: [...r.marks, correct] };
    const reveal: P.QuizReveal = { picked: input.pick!, correct, answer, why: c.why, ...(!correct && c.whyNot ? { whyNot: c.whyNot } : {}) };
    const token = swap(input.token, next);
    if (n + 1 < r.cards.length) return { ok: true, token, reveal, next: view(next, n + 1) };
    const right = next.marks.filter(Boolean).length;
    return { ok: true, token, reveal, next: null, end: { right, total: next.marks.length, xp: right * 5, missed: next.marks.flatMap((m, i) => (m ? [] : [{ prompt: r.cards[i]!.case ?? r.cards[i]!.prompt, answer: r.cards[i]!.right }])) } };
  },
  also: () => ({ ok: true as const, rows: [{ title: "Patients to try again", why: "You chose a weaker step with them last time.", target: { screen: "practice" as const, tool: "scenarios", web: "/practice/scenarios?topic=again" } }] }),
};
