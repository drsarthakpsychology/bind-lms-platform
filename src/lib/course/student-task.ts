import type { AssignmentView, SubmissionView } from "@/lib/course/assignment";

/**
 * What the student's "Your task" block receives in the browser, and nothing
 * more. The page maps the engine's AssignmentView through `toStudentTask`, an
 * explicit pick, so a field added to the engine later (a key, a reviewer
 * note for admins) never reaches the browser unless it is added here on purpose.
 * Pure: no database, safe to import from server and client code.
 */

export type StudentSubmission = Pick<SubmissionView, "state" | "submittedAt" | "isLate" | "text" | "note" | "score" | "feedback" | "editable" | "linkUrl"> & {
  files: { id: string; name: string }[];
  /** Sent before "Do it again". */
  earlierFiles: { id: string; name: string }[];
  /** Decisions before the one that stands. */
  earlier: SubmissionView["earlier"];
  /** The saved quiz attempt; `review` (right answers) only once no attempt is left. */
  quiz: { right: number; total: number; picks: (number | null)[]; review: { id: string; picked: number | null; answer: number; correct: boolean; why: string | null }[] | null } | null;
};

export type StudentTask = Pick<
  AssignmentView,
  "id" | "title" | "instructions" | "dueAt" | "allowLate" | "maxFiles" | "maxFileMb" | "kind" | "allows" | "objectives" | "prompts" | "guidelines" | "minWords" | "maxWords" | "rubric" | "maxMarks" | "closed" | "canSend"
> & {
  submission: StudentSubmission | null;
  /** Questions and options only. */
  quiz: { id: string; q: string; options: string[] }[] | null;
};

export function toStudentSubmission(s: SubmissionView | null): StudentSubmission | null {
  if (!s) return null;
  const q = s.quiz;
  return {
    state: s.state,
    submittedAt: s.submittedAt,
    isLate: s.isLate,
    text: s.text,
    note: s.note,
    score: s.score,
    feedback: s.feedback,
    editable: s.editable,
    linkUrl: s.linkUrl,
    files: s.files.map((f) => ({ id: f.id, name: f.name })),
    earlierFiles: s.earlierFiles.map((f) => ({ id: f.id, name: f.name })),
    earlier: s.earlier.map((d) => ({ at: d.at, decision: d.decision, note: d.note })),
    quiz: q
      ? {
          right: q.right,
          total: q.total,
          picks: [...q.picks],
          // Belt and braces: the right answers only when no attempt is left.
          review: !s.editable && q.review ? q.review.map((r) => ({ id: r.id, picked: r.picked, answer: r.answer, correct: r.correct, why: r.why })) : null,
        }
      : null,
  };
}

export function toStudentTask(a: AssignmentView): StudentTask {
  return {
    id: a.id,
    title: a.title,
    instructions: a.instructions,
    dueAt: a.dueAt,
    allowLate: a.allowLate,
    maxFiles: a.maxFiles,
    maxFileMb: a.maxFileMb,
    kind: a.kind,
    allows: [...a.allows],
    objectives: a.objectives,
    prompts: [...a.prompts],
    guidelines: a.guidelines,
    minWords: a.minWords,
    maxWords: a.maxWords,
    rubric: a.rubric,
    maxMarks: a.maxMarks,
    closed: a.closed,
    canSend: a.canSend,
    submission: toStudentSubmission(a.submission),
    quiz: a.quiz ? a.quiz.map((x) => ({ id: x.id, q: x.q, options: [...x.options] })) : null,
  };
}
