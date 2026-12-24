/**
 * Coming back to a practice interview. The device keeps the panel, the words
 * being typed and the place at every change; the account keeps each finished
 * answer, and the words typed so far every few seconds. Pure.
 * The app keeps its own copy in apps/mobile/src/interview/keep.ts (a test
 * holds the two the same).
 */

export type KeptQuestion = { id: string; category: string; question: string; followUp: string | null };
export type KeptAnswer = { id: string; answer: string; covered: string[]; flags: string[]; feedback: string | null; pct: number };
export type Stage = "answer" | "follow" | "check";
export type KeptInterview = {
  sessionId: string;
  /** When it last changed (ms). */
  at: number;
  questions: KeptQuestion[];
  done: KeptAnswer[];
  /** The question on screen; `questions.length` when every one is answered. */
  i: number;
  stage: Stage;
  main: string;
  follow: string;
  covered: string[];
  flags: string[];
  feedback: string | null;
};
/** What the account has: `open` items are questions still to be finished, with the words typed so far. */
export type StoredInterview = { sessionId: string; at: number; questions: KeptQuestion[]; items: (KeptAnswer & { open?: boolean })[]; /** Left half done before the question list was stored: the questions still to come are new. */ topped?: boolean };

/** What a student reads when an interview opens where it was left. */
export const backLine = (topped: boolean | undefined) => (topped ? "Your earlier answers are kept. The next questions are new." : "You are back where you stopped. Your answers are kept.");

const FOLLOW = "\n\nFollow-up: ";

export function joinAnswer(main: string, follow: string): string {
  return [main.trim(), follow.trim() ? `Follow-up: ${follow.trim()}` : ""].filter(Boolean).join("\n\n");
}

export function splitAnswer(full: string): { main: string; follow: string } {
  const i = full.indexOf(FOLLOW);
  return i < 0 ? { main: full, follow: "" } : { main: full.slice(0, i), follow: full.slice(i + FOLLOW.length) };
}

const strings = (x: unknown): x is string[] => Array.isArray(x) && x.every((s) => typeof s === "string");

/** A copy read from the device, or null when it is not whole. */
export function cleanKept(raw: unknown): KeptInterview | null {
  const k = raw as KeptInterview | null;
  if (!k || typeof k !== "object" || typeof k.sessionId !== "string" || typeof k.at !== "number" || !Array.isArray(k.questions) || !k.questions.length || !Array.isArray(k.done)) return null;
  if (!k.questions.every((q) => q && typeof q.id === "string" && typeof q.question === "string")) return null;
  if (!k.done.every((d) => d && typeof d.id === "string" && typeof d.answer === "string" && typeof d.pct === "number" && strings(d.covered) && strings(d.flags))) return null;
  if (!Number.isInteger(k.i) || k.i < 0 || k.i > k.questions.length || typeof k.main !== "string" || typeof k.follow !== "string" || !strings(k.covered) || !strings(k.flags)) return null;
  return { ...k, stage: k.stage === "follow" || k.stage === "check" ? k.stage : "answer", feedback: typeof k.feedback === "string" ? k.feedback : null };
}

const firstLeft = (questions: KeptQuestion[], done: KeptAnswer[]) => {
  const i = questions.findIndex((q) => !done.some((d) => d.id === q.id));
  return i < 0 ? questions.length : i;
};

function fromStored(s: StoredInterview): KeptInterview {
  const done = s.items.filter((x) => !x.open).map(({ id, answer, covered, flags, feedback, pct }) => ({ id, answer, covered, flags, feedback, pct }));
  const i = firstLeft(s.questions, done);
  const cur = s.items.find((x) => x.open && x.id === s.questions[i]?.id);
  const words = splitAnswer(cur?.answer ?? "");
  return { sessionId: s.sessionId, at: s.at, questions: s.questions, done, i, stage: words.follow ? "follow" : "answer", ...words, covered: [], flags: [], feedback: null };
}

/**
 * Where to go on: the newest of the device's copy and the account's. In the
 * same interview the finished answers of both are kept, and words typed here
 * are never swapped for an empty box. `ended`: interviews already finished on
 * another device.
 */
export function comeBackTo(raw: unknown, stored: StoredInterview | null, ended: readonly string[]): KeptInterview | null {
  const k = cleanKept(raw);
  const mine = k && !ended.includes(k.sessionId) ? k : null;
  const theirs = stored && stored.questions.length ? fromStored(stored) : null;
  if (!mine || !theirs) return mine ?? theirs;
  if (mine.sessionId !== theirs.sessionId) return mine.at >= theirs.at ? mine : theirs;
  const lead = mine.at >= theirs.at ? mine : theirs;
  const other = lead === mine ? theirs : mine;
  const done = [...lead.done, ...other.done.filter((d) => !lead.done.some((x) => x.id === d.id))];
  const at = (x: KeptInterview) => x.questions[x.i]?.id;
  const open = (x: KeptInterview) => !!at(x) && !done.some((d) => d.id === at(x));
  if (open(lead) && (lead.main.trim() || at(other) !== at(lead))) return { ...lead, done };
  if (open(other)) return { ...other, done };
  if (open(lead)) return { ...lead, done };
  return { ...lead, done, i: firstLeft(lead.questions, done), stage: "answer", main: "", follow: "", covered: [], flags: [], feedback: null };
}
