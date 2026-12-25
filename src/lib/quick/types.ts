/**
 * Quick quiz and Revise today: the shapes and names the screens hold. No
 * question content and no answers in this file, so a browser or the app can
 * import it safely.
 */
import type { PrepQView } from "@/lib/prep/view";

/** What a student can ask for. "all" is the mix; the app picks it unless they change topic. */
export const QUIZ_TOPICS = [
  { id: "all", label: "Everything", line: "A mix that leans on what you got wrong." },
  { id: "medicines", label: "Medicines", line: "How they work, side effects, risky mixes, prescriptions." },
  { id: "disorders", label: "Disorders", line: "Signs, criteria and facts." },
  { id: "apart", label: "Tell them apart", line: "Disorders that look alike." },
  { id: "clinic", label: "Clinic skills", line: "Interview, mental state, assessment, risk." },
  { id: "words", label: "Clinical words", line: "From what people say to what you write." },
  { id: "therapy", label: "Therapies", line: "What works, and how." },
  { id: "law", label: "Law and ethics", line: "What you must do, and may not do." },
  { id: "mind", label: "Brain and mind", line: "Memory, learning, development, social life." },
  { id: "applied", label: "Applied psychology", line: "Work, school, sport, health, court." },
  { id: "research", label: "Research and statistics", line: "Designs, tests, numbers." },
  { id: "famous", label: "Famous cases", line: "The story, and what it taught." },
] as const;
export type QuizTopic = (typeof QUIZ_TOPICS)[number]["id"];
/** One Study topic, for the night before a test (Revise today). `note`: its one-page summary. */
export type StudyTopicId = `study:${string}`;
export type StudyChoice = { id: StudyTopicId; label: string; note?: string };
export const isStudyTopic = (x: unknown): x is StudyTopicId => typeof x === "string" && /^study:[a-z0-9-]{2,60}$/.test(x);
export type CardTopic = Exclude<QuizTopic, "all">;
export const isQuizTopic = (x: unknown): x is QuizTopic => QUIZ_TOPICS.some((t) => t.id === x);
export const topicLabel = (id: string): string => QUIZ_TOPICS.find((t) => t.id === id)?.label ?? "";

/** How hard: 1 starts easy, 3 has everything. The student never has to set it. */
export type Stage = 1 | 2 | 3;

export const ROUND = 10;

/** One question before it is answered. */
export type QuizView = {
  /** Its place in the round, from 0. */
  n: number;
  topic: string;
  /** The patient, the story or the phrase the question is about. */
  case?: string;
  /** A prescription, one medicine a line. */
  lines?: string[];
  prompt: string;
  options: string[];
  /** An exam question with statements, lists or a passage: drawn in the exam style. */
  exam?: PrepQView;
  /** The student got this one wrong before. */
  again?: true;
};

/** After an answer. `picked` is the answer that counts: the first one sent. */
export type QuizReveal = {
  picked: number;
  correct: boolean;
  answer: number;
  /** Why the right answer is right. */
  why: string;
  /** Why the one they picked is not. Only after a wrong answer, and only when there is something true to say. */
  whyNot?: string;
  learn?: { label: string; href: string };
};

export type QuizEnd = { right: number; total: number; xp: number; /** The questions missed, to read again. */ missed: { prompt: string; answer: string }[] };

export type QuizMode = "quiz" | "revise";
export type QuizDeal =
  | { ok: true; token: string; total: number; topic: QuizTopic | StudyTopicId; question: QuizView; /** Revise today: the Study topics it can ask instead. */ study?: StudyChoice[] }
  /** Revise today: nothing is due. */
  | { ok: true; empty: true; study?: StudyChoice[] }
  | { ok: false; error: string };
export type QuizAnswer =
  | { ok: true; token: string; reveal: QuizReveal; next: QuizView | null; end?: QuizEnd }
  | { ok: false; error: string; ended?: true };

export type DealQuiz = (input: { mode?: QuizMode; topic?: string; more?: boolean }) => Promise<QuizDeal>;
export type AnswerQuiz = (input: { token: string; n: number; pick: number; /** Revise today has its own access switch, so the server must be told. */ mode?: QuizMode }) => Promise<QuizAnswer>;

/** The coach's areas (src/lib/learn/concepts), by the topic that asks them now. For links from notes and progress. */
const TOPIC_OF_DOMAIN: Record<string, CardTopic> = { psychopathology: "words", disorders: "disorders", neuroscience: "mind", pharmacology: "medicines", therapy: "therapy", counselling: "therapy", assessment: "clinic", ethics: "law", law: "law" };
export const topicOfDomain = (domain: string | undefined): QuizTopic => TOPIC_OF_DOMAIN[domain ?? ""] ?? "all";
