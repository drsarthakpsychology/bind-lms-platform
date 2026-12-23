/**
 * What the browser may see of a question before it is answered: everything
 * except the answer, the explanation and the admin-only source note.
 */
import type { Why } from "./why";
import type { PrepQuestion, PrepVisual, QuestionType, Subject } from "./types";

export type PrepQView = {
  id: string;
  subject: Subject;
  topic: string;
  type: QuestionType;
  stem: string;
  passage?: string;
  statements?: string[];
  lists?: { left: string[]; right: string[] };
  options: [string, string, string, string];
};

export function toView(q: PrepQuestion): PrepQView {
  return {
    id: q.id,
    subject: q.subject,
    topic: q.topic,
    type: q.type,
    stem: q.stem,
    ...(q.passage ? { passage: q.passage } : {}),
    ...(q.statements?.length ? { statements: q.statements } : {}),
    ...(q.lists ? { lists: q.lists } : {}),
    options: q.options,
  };
}

/** After answering: the answer and why (never `ref`). */
/** A plain refusal from checkAnswer / revealAnswer (a thrown message never reaches the browser in production). */
export type PrepRefusal = { error: "in_mock" | "limited" | "blocked" | "signin"; message: string };
export const PREP_REFUSAL: Record<PrepRefusal["error"], string> = {
  in_mock: "This question is in your mock. Submit the mock to see the answers.",
  limited: "Too many tries just now. Wait a minute.",
  blocked: "Prep isn't open for your account.",
  signin: "Please sign in again.",
};
export const refusal = (error: PrepRefusal["error"]): PrepRefusal => ({ error, message: PREP_REFUSAL[error] });
export const isPrepRefusal = (x: unknown): x is PrepRefusal => !!x && typeof x === "object" && typeof (x as PrepRefusal).message === "string" && typeof (x as PrepRefusal).error === "string" && !("answer" in x);

export type PrepReveal = { id: string; answer: number; explanation: string; /** The same explanation in three pieces: why right, about your pick, the rest (why.ts). */ why?: Why; learnHref: string; visual?: PrepVisual };
