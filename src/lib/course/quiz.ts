/**
 * Task quizzes: short single-answer questions the admin writes for a lecture.
 * Pure. The answer key never leaves the server before the student is done:
 * `publicQuiz` strips it, `markQuiz` decides the marks on the server, and
 * `quizReview` (with the right answers) is shown only once no attempt is left.
 *
 * Stored in the service-role-only table `assignment_quizzes` (one row per
 * assignment, `questions jsonb`), see supabase/migrations_pending/2026_12_13_lecture_tasks.sql.
 */

export type QuizQuestion = {
  id: string;
  q: string;
  /** 2 to 5 options. */
  options: string[];
  /** Index of the right option. */
  answer: number;
  /** Optional explanation shown after the last attempt. */
  why?: string | null;
};

/** What a student may see before submitting. */
export type PublicQuizQuestion = { id: string; q: string; options: string[] };

export type QuizMark = {
  right: number;
  total: number;
  /** Right answers scaled to max marks (whole number), null when the task has no marks. */
  marks: number | null;
};

export type QuizReviewItem = { id: string; picked: number | null; answer: number; correct: boolean; why: string | null };

export const QUIZ_MAX_QUESTIONS = 50;

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/**
 * Check what the admin wrote. Answers the questions, or a plain sentence
 * naming the first problem. Ids are kept when given, else made from the position.
 */
export function parseQuiz(raw: unknown): { ok: true; questions: QuizQuestion[] } | { ok: false; error: string } {
  const list = Array.isArray(raw) ? raw : raw && typeof raw === "object" && Array.isArray((raw as { questions?: unknown }).questions) ? (raw as { questions: unknown[] }).questions : null;
  if (!list || list.length === 0) return { ok: false, error: "Add at least one question." };
  if (list.length > QUIZ_MAX_QUESTIONS) return { ok: false, error: `Keep the quiz to ${QUIZ_MAX_QUESTIONS} questions or fewer.` };
  const out: QuizQuestion[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < list.length; i++) {
    const item = (list[i] ?? {}) as Record<string, unknown>;
    const n = i + 1;
    const q = clean(item.q, 1000);
    if (!q) return { ok: false, error: `Question ${n} has no text.` };
    const options = Array.isArray(item.options) ? item.options.map((o) => clean(o, 500)) : [];
    if (options.length < 2 || options.length > 5) return { ok: false, error: `Question ${n} needs 2 to 5 options.` };
    if (options.some((o) => !o)) return { ok: false, error: `Question ${n} has an empty option.` };
    const answer = Number(item.answer);
    if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) return { ok: false, error: `Pick the right option for question ${n}.` };
    let id = clean(item.id, 64) || `q${n}`;
    if (seen.has(id)) id = `q${n}`;
    seen.add(id);
    const why = clean(item.why, 2000);
    out.push({ id, q, options, answer, why: why || null });
  }
  return { ok: true, questions: out };
}

/** Questions without the key, for the student before submitting. */
export function publicQuiz(questions: QuizQuestion[]): PublicQuizQuestion[] {
  return questions.map((x) => ({ id: x.id, q: x.q, options: [...x.options] }));
}

/** Scale right answers to max marks, rounded to a whole number. */
export function scaleMarks(right: number, total: number, maxMarks: number | null | undefined): number | null {
  if (maxMarks === null || maxMarks === undefined || !Number.isFinite(maxMarks) || maxMarks <= 0 || total <= 0) return null;
  return Math.round((right / total) * maxMarks);
}

/**
 * Check the student's picks: one per question, each a valid option index or
 * null (left blank). Answers the cleaned picks, or a plain sentence.
 */
export function checkPicks(questions: QuizQuestion[], picks: unknown): { ok: true; picks: (number | null)[] } | { ok: false; error: string } {
  if (!Array.isArray(picks) || picks.length !== questions.length) return { ok: false, error: "Answer every question, then send." };
  const out: (number | null)[] = [];
  for (let i = 0; i < questions.length; i++) {
    const p = picks[i];
    if (p === null || p === undefined) {
      out.push(null);
      continue;
    }
    const n = Number(p);
    if (!Number.isInteger(n) || n < 0 || n >= questions[i].options.length) return { ok: false, error: "Answer every question, then send." };
    out.push(n);
  }
  if (out.every((p) => p === null)) return { ok: false, error: "Answer every question, then send." };
  return { ok: true, picks: out };
}

export function markQuiz(questions: QuizQuestion[], picks: (number | null)[], maxMarks: number | null | undefined): QuizMark {
  const right = questions.reduce((n, q, i) => n + (picks[i] === q.answer ? 1 : 0), 0);
  return { right, total: questions.length, marks: scaleMarks(right, questions.length, maxMarks) };
}

/**
 * Did an edit move, add or remove questions or options? Sent answers are kept
 * by position, so after such an edit they would point at something else.
 * Changing the right option, the wording or the explanation is fine.
 */
export function quizLayoutChanged(before: QuizQuestion[], after: QuizQuestion[]): boolean {
  if (before.length !== after.length) return true;
  return before.some((b, i) => {
    const a = after[i];
    if (a.options.length !== b.options.length) return true;
    if (a.q !== b.q && before.some((x, k) => k !== i && x.q === a.q)) return true;
    return a.options.some((o, k) => o !== b.options[k] && b.options.includes(o));
  });
}

/** The right answers and explanations, for after the last attempt only. */
export function quizReview(questions: QuizQuestion[], picks: (number | null)[]): QuizReviewItem[] {
  return questions.map((q, i) => {
    const picked = picks[i] ?? null;
    return { id: q.id, picked, answer: q.answer, correct: picked === q.answer, why: q.why ?? null };
  });
}

/** What is stored in submissions.quiz_answers. */
export type StoredQuizAnswers = { picks: (number | null)[]; right: number; total: number };

export function readStoredAnswers(raw: unknown): StoredQuizAnswers | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.picks)) return null;
  const picks = r.picks.map((p) => (Number.isInteger(p) ? (p as number) : null));
  const right = Number(r.right);
  const total = Number(r.total);
  if (!Number.isFinite(right) || !Number.isFinite(total)) return null;
  return { picks, right, total };
}
