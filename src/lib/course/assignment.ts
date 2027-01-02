import "server-only";
import type { Profile } from "@/lib/auth/session";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { mayOpenCourseContent } from "@/lib/course/content-access";
import { publicQuiz, quizReview, readStoredAnswers, type PublicQuizQuestion, type QuizQuestion, type QuizReviewItem } from "@/lib/course/quiz";
import { earlierDecisions, readDecisions, splitTries, tryBegan, type TaskDecision } from "@/lib/course/task-history";
import {
  allowsFor,
  canSend,
  isClosed,
  kindOf,
  legacyStatus,
  resubmitOf,
  stateOf,
  wireSubmissionType,
  type CustomPart,
  type ResubmitRule,
  type SubmittedState,
  type TaskKind,
} from "@/lib/course/task";

/**
 * Lecture tasks (the `assignments` table), read for one student.
 *
 * Who may see a task is decided in server code, not by the table's read rule:
 * the live rule still asks for a course enrolment row, and students placed in
 * a cohort often have none (62 of 141 on 13 Dec). So every read here happens
 * strictly AFTER the lecture gate (`mayOpenCourseContent`, the same rule as
 * `canAccessLesson`: cohorts, grants, enrolment, lectures-only), and then
 * uses the server key.
 *
 * The rules for who may send live in the website's actions
 * (src/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/actions.ts) and
 * src/lib/course/task.ts. Every new column is read tolerantly: before
 * supabase/migrations_pending/2026_12_13_lecture_tasks.sql is pasted the
 * defaults below apply.
 */

// ------------------------------------------------------------- database ---

type Db = Awaited<ReturnType<typeof createClient>>;

/**
 * The client for task reads and writes that the server has already checked:
 * the server key when it is set, else the person's own client (then the
 * table rules apply as before).
 */
export async function taskDb(): Promise<Db> {
  try {
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) return createAdminClient() as unknown as Db;
  } catch {
    // fall through
  }
  return createClient();
}

/** Postgres "column does not exist" / PostgREST "column not found": the SQL step is not pasted yet. */
export function isMissingColumn(err: unknown): boolean {
  const e = err as { code?: string; message?: string } | null;
  if (!e) return false;
  return e.code === "42703" || e.code === "PGRST204" || /column .* does not exist|Could not find the '.*' column/i.test(e.message ?? "");
}

/** Missing table (assignment_quizzes before the SQL step). */
export function isMissingTable(err: unknown): boolean {
  const e = err as { code?: string } | null;
  return e?.code === "42P01" || e?.code === "PGRST205";
}

// -------------------------------------------------------------- settings ---

export type TaskSettings = {
  /** Must do: drives reminders and the "not sent" count. */
  required: boolean;
  objectives: string | null;
  /** Suggested topics or reflection questions. */
  prompts: string[];
  guidelines: string | null;
  minWords: number | null;
  maxWords: number | null;
  rubric: string | null;
  /** Null: this task has no marks. */
  maxMarks: number | null;
  resubmit: ResubmitRule;
};

export const DEFAULT_TASK_SETTINGS: TaskSettings = {
  required: true,
  objectives: null,
  prompts: [],
  guidelines: null,
  minWords: null,
  maxWords: null,
  rubric: null,
  maxMarks: null,
  resubmit: "until_accepted",
};

/** The new optional columns on `assignments` (all added by the SQL step). */
export const TASK_SETTING_COLUMNS = "id, is_required, objectives, prompts, guidelines, min_words, max_words, rubric, max_marks, resubmit";

const posInt = (v: unknown): number | null => {
  const n = Number(v);
  return v === null || v === undefined || v === "" || !Number.isFinite(n) || n <= 0 ? null : Math.floor(n);
};
const text = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);

export function taskSettingsFrom(row: Record<string, unknown> | null | undefined): TaskSettings {
  if (!row) return { ...DEFAULT_TASK_SETTINGS };
  const prompts = Array.isArray(row.prompts) ? (row.prompts as unknown[]).filter((p): p is string => typeof p === "string" && p.trim().length > 0) : [];
  return {
    required: row.is_required === false ? false : true,
    objectives: text(row.objectives),
    prompts,
    guidelines: text(row.guidelines),
    minWords: posInt(row.min_words),
    maxWords: posInt(row.max_words),
    rubric: text(row.rubric),
    maxMarks: posInt(row.max_marks),
    resubmit: resubmitOf(row.resubmit),
  };
}

/** Settings per assignment id; defaults when the columns are not there yet. */
export async function readTaskSettings(db: Db, ids: string[]): Promise<Map<string, TaskSettings>> {
  const out = new Map<string, TaskSettings>();
  for (const id of ids) out.set(id, { ...DEFAULT_TASK_SETTINGS });
  if (!ids.length) return out;
  const { data, error } = await db.from("assignments").select(TASK_SETTING_COLUMNS).in("id", ids);
  if (error) {
    if (!isMissingColumn(error)) console.error("readTaskSettings:", error.code, error.message);
    return out;
  }
  for (const r of (data ?? []) as unknown as Record<string, unknown>[]) out.set(r.id as string, taskSettingsFrom(r));
  return out;
}

/** The full quiz with its key (server only). Null when none is saved or the table is not there yet. */
export async function readQuizKey(db: Db, assignmentId: string): Promise<QuizQuestion[] | null> {
  const { data, error } = await db.from("assignment_quizzes").select("questions").eq("assignment_id", assignmentId).maybeSingle();
  if (error) {
    if (!isMissingTable(error)) console.error("readQuizKey:", error.code, error.message);
    return null;
  }
  const qs = (data as { questions?: unknown } | null)?.questions;
  return Array.isArray(qs) ? (qs as QuizQuestion[]) : null;
}

// ----------------------------------------------------------- submissions ---

export type SubmissionView = {
  id: string;
  /** For older app builds: redo and rejected read as "returned". */
  status: "pending_review" | "returned" | "approved";
  /** The real state: sent, redo, accepted, rejected or returned. */
  state: SubmittedState;
  submittedAt: string | null;
  isLate: boolean;
  text: string | null;
  note: string | null;
  hasAudio: boolean;
  /** The files of the newest try. */
  files: { id: string; name: string; format: string | null; sizeBytes: number | null; status: string }[];
  /** Files sent before a "Do it again": kept to look at, not part of what is checked now. */
  earlierFiles: { id: string; name: string; format: string | null; sizeBytes: number | null; status: string }[];
  /** Decisions before the one that stands, newest first. */
  earlier: TaskDecision[];
  /** Marks (or the old grade). */
  score: number | null;
  /** The reviewer's words: on Do it again, Not accepted, Accepted or the old grade. */
  feedback: string | null;
  /** The student may send again now (task rules, due time and status). */
  editable: boolean;
  /** The checked post link, for link tasks (also kept in `text`). */
  linkUrl: string | null;
  linkHandle: string | null;
  redoCount: number;
  /** Times a sent hand-in was changed. */
  resends: number;
  reviewedAt: string | null;
  /** Quiz result; `review` (right answers and explanations) only once no attempt is left. */
  quiz: { right: number; total: number; picks: (number | null)[]; review: QuizReviewItem[] | null } | null;
};

export type SubRow = {
  id: string;
  status: string | null;
  text_content?: string | null;
  audio_storage_path?: string | null;
  note?: string | null;
  submitted_at?: string | null;
  is_late?: boolean | null;
  score?: number | string | null;
  feedback?: string | null;
  link_url?: string | null;
  link_handle?: string | null;
  redo_count?: number | null;
  resend_count?: number | null;
  reviewed_at?: string | null;
  quiz_answers?: unknown;
  submission_files?: { id: string; original_name: string | null; format?: string | null; size_bytes?: number | null; status?: string | null; created_at?: string | null }[] | null;
  decisions?: TaskDecision[];
};

export const SUBMISSION_BASE_COLUMNS = "id, status, text_content, audio_storage_path, note, submitted_at, is_late, score, feedback, submission_files(id, original_name, format, size_bytes, status, created_at)";
export const SUBMISSION_EXTRA_COLUMNS = "link_url, link_handle, redo_count, resend_count, reviewed_at, quiz_answers";

/** The rules `editable` needs; without them a sent or redo hand-in counts as editable (the old rule). */
export type EditContext = { kind: TaskKind; resubmit: ResubmitRule; dueAt: string | null; allowLate: boolean; quiz?: QuizQuestion[] | null };

export function submissionView(row: SubRow, ctx?: EditContext, now: number = Date.now()): SubmissionView {
  const st = stateOf(row.status ?? "pending_review");
  const state: SubmittedState = st === "not_done" ? "sent" : st;
  const score = row.score === null || row.score === undefined || row.score === "" ? null : Number(row.score);
  const resends = Math.max(0, Number(row.resend_count) || 0);
  const editable = ctx ? canSend(ctx, { status: row.status, resends }, now).ok : state === "sent" || state === "redo";
  const stored = readStoredAnswers(row.quiz_answers);
  let quiz: SubmissionView["quiz"] = null;
  if (stored) {
    const showKey = !editable && ctx?.quiz && ctx.quiz.length === stored.picks.length;
    quiz = { right: stored.right, total: stored.total, picks: stored.picks, review: showKey ? quizReview(ctx!.quiz!, stored.picks) : null };
  }
  const tries = splitTries(row.submission_files ?? [], tryBegan({ status: row.status, redoCount: Math.max(0, Number(row.redo_count) || 0), reviewedAt: row.reviewed_at ?? null }, row.decisions));
  const file = (f: NonNullable<SubRow["submission_files"]>[number]) => ({ id: f.id, name: f.original_name ?? "file", format: f.format ?? null, sizeBytes: f.size_bytes ?? null, status: f.status ?? "ready" });
  return {
    id: row.id,
    status: legacyStatus(state),
    state,
    submittedAt: row.submitted_at ?? null,
    isLate: Boolean(row.is_late),
    text: row.text_content ?? null,
    note: row.note ?? null,
    hasAudio: Boolean(row.audio_storage_path),
    files: tries.now.map(file),
    earlierFiles: tries.earlier.map(file),
    earlier: earlierDecisions(row.status, row.decisions),
    score: Number.isFinite(score) ? score : null,
    feedback: row.feedback ?? null,
    editable,
    linkUrl: row.link_url ?? null,
    linkHandle: row.link_handle ?? null,
    redoCount: Math.max(0, Number(row.redo_count) || 0),
    resends,
    reviewedAt: row.reviewed_at ?? null,
    quiz,
  };
}

/** One student's own hand-in for a task (with the new columns when they exist). */
export async function readOwnSubmission(db: Db, assignmentId: string, userId: string): Promise<SubRow | null> {
  const withExtras = await db.from("submissions").select(`${SUBMISSION_BASE_COLUMNS}, ${SUBMISSION_EXTRA_COLUMNS}`).eq("assignment_id", assignmentId).eq("user_id", userId).maybeSingle();
  if (!withExtras.error) {
    const row = (withExtras.data as SubRow | null) ?? null;
    // Only work that was decided once has a history.
    return row?.reviewed_at ? { ...row, decisions: (await readDecisions(db, [row.id])).get(row.id) } : row;
  }
  if (!isMissingColumn(withExtras.error)) console.error("readOwnSubmission:", withExtras.error.code, withExtras.error.message);
  const plain = await db.from("submissions").select(SUBMISSION_BASE_COLUMNS).eq("assignment_id", assignmentId).eq("user_id", userId).maybeSingle();
  return (plain.data as SubRow | null) ?? null;
}

// ----------------------------------------------------------------- tasks ---

export type AssignmentView = {
  id: string;
  lessonId: string;
  courseId: string;
  title: string;
  instructions: string | null;
  /** For older app builds: "text" for link kinds, "file" for unknown ones. */
  submissionType: string;
  dueAt: string | null;
  allowLate: boolean;
  maxFiles: number;
  maxFileMb: number;
  acceptedFormats: string[];
  submission: SubmissionView | null;
  /** linkedin | link | text | file | quiz | custom */
  kind: TaskKind;
  /** What the student may send: link, text and or file (empty for a quiz). */
  allows: CustomPart[];
  published: boolean;
  required: boolean;
  objectives: string | null;
  prompts: string[];
  guidelines: string | null;
  minWords: number | null;
  maxWords: number | null;
  rubric: string | null;
  maxMarks: number | null;
  resubmit: ResubmitRule;
  /** Quiz questions without the answers (null for other kinds or no quiz saved). */
  quiz: PublicQuizQuestion[] | null;
  /** Past the due time and late work is not taken. */
  closed: boolean;
  /** The student may send (or change) work now. */
  canSend: boolean;
};

/** The base columns of `assignments` (exist today). */
export const ASSIGNMENT_BASE_COLUMNS = "id, lesson_id, title, instructions, prompt_text, submission_type, due_at, allow_late, is_published, max_files, max_file_mb, accepted_formats";

export type AssignmentRowIn = {
  id: string;
  lesson_id: string;
  title?: string | null;
  instructions?: string | null;
  prompt_text?: string | null;
  submission_type?: string | null;
  due_at?: string | null;
  allow_late?: boolean | null;
  is_published?: boolean | null;
  max_files?: number | null;
  max_file_mb?: number | null;
  accepted_formats?: unknown;
};

/** Pure: one task for one student from its rows. */
export function taskView(a: AssignmentRowIn, courseId: string, settings: TaskSettings, quizKey: QuizQuestion[] | null, sub: SubRow | null, now: number = Date.now()): AssignmentView {
  const { kind, parts } = kindOf(a.submission_type);
  const dueAt = a.due_at ?? null;
  const allowLate = a.allow_late === false ? false : Boolean(a.allow_late ?? true);
  const ctx: EditContext = { kind, resubmit: settings.resubmit, dueAt, allowLate, quiz: quizKey };
  const submission = sub ? submissionView(sub, ctx, now) : null;
  const send = canSend(ctx, sub ? { status: sub.status, resends: sub.resend_count } : null, now);
  return {
    id: a.id,
    lessonId: a.lesson_id,
    courseId,
    title: a.title ?? "Your task",
    instructions: a.instructions ?? a.prompt_text ?? null,
    submissionType: wireSubmissionType(kind, parts, a.submission_type),
    dueAt,
    allowLate,
    maxFiles: a.max_files ?? 3,
    maxFileMb: a.max_file_mb ?? 25,
    acceptedFormats: Array.isArray(a.accepted_formats) ? (a.accepted_formats as string[]) : [],
    submission,
    kind,
    allows: allowsFor(kind, parts),
    published: Boolean(a.is_published),
    ...settings,
    quiz: kind === "quiz" && quizKey ? publicQuiz(quizKey) : null,
    closed: isClosed({ dueAt, allowLate }, now) && !(sub && stateOf(sub.status) === "redo"),
    canSend: send.ok && (kind !== "quiz" || Boolean(quizKey)),
  };
}

/** Settings, quiz and the student's hand-in for one assignment row the server has already allowed. */
async function finishTask(db: Db, a: AssignmentRowIn, courseId: string, userId: string): Promise<AssignmentView> {
  const { kind } = kindOf(a.submission_type);
  const [settings, quizKey, sub] = await Promise.all([
    readTaskSettings(db, [a.id]).then((m) => m.get(a.id) ?? { ...DEFAULT_TASK_SETTINGS }),
    kind === "quiz" ? readQuizKey(db, a.id) : Promise.resolve(null),
    readOwnSubmission(db, a.id, userId),
  ]);
  return taskView(a, courseId, settings, quizKey, sub);
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Embedded = { course_id: string; status?: string | null; courses?: { is_published?: boolean } | { is_published?: boolean }[] | null };

/**
 * One published task the student may open: the course is published, the
 * lecture is not hidden, and the lecture gate (`mayOpenCourseContent`:
 * cohorts, grants, enrolment, lectures-only) lets them watch it. Admins see drafts.
 */
export async function loadAssignment(profile: Profile, assignmentId: string): Promise<AssignmentView | null> {
  if (!profile || !UUID_RE.test(assignmentId)) return null;
  const db = await taskDb();
  const { data: a } = await db.from("assignments").select(`${ASSIGNMENT_BASE_COLUMNS}, lessons!inner(course_id, status, courses(is_published))`).eq("id", assignmentId).maybeSingle();
  if (!a) return null;
  const row = a as unknown as AssignmentRowIn & { lessons: Embedded | Embedded[] | null };
  const lesson = (Array.isArray(row.lessons) ? row.lessons[0] : row.lessons) ?? null;
  const course = lesson ? (Array.isArray(lesson.courses) ? lesson.courses[0] : lesson.courses) : null;
  if (profile.role !== "admin") {
    // Hidden: does not exist for a student. Live: locked until it is unlocked (as loadLecture).
    if (!row.is_published || !course?.is_published || lesson?.status === "hidden" || lesson?.status === "live") return null;
    const may = await mayOpenCourseContent(profile, { courseId: lesson?.course_id ?? "", coursePublished: true, lessonId: row.lesson_id, lessonStatus: lesson?.status ?? null });
    if (may !== true) return null;
  }
  return finishTask(db, row, lesson?.course_id ?? "", profile.id);
}

/**
 * The task of one lecture. ONLY for callers that have already passed the
 * lecture gate for this person (canAccessLesson + canWatch), such as
 * loadLecture and the website lecture page. `includeDraft`: admins.
 */
export async function taskForLessonAfterGate(lessonId: string, courseId: string, userId: string, includeDraft: boolean): Promise<AssignmentView | null> {
  const db = await taskDb();
  const { data: a, error } = await db.from("assignments").select(ASSIGNMENT_BASE_COLUMNS).eq("lesson_id", lessonId).maybeSingle();
  if (error) console.error("taskForLessonAfterGate:", error.code, error.message);
  if (!a) return null;
  const row = a as unknown as AssignmentRowIn;
  if (!row.is_published && !includeDraft) return null;
  return finishTask(db, row, courseId, userId);
}

/** A short line per task for lists ("My tasks", course rows). */
export type TaskSummary = {
  id: string;
  lessonId: string;
  title: string;
  kind: TaskKind;
  dueAt: string | null;
  required: boolean;
  maxMarks: number | null;
  state: ReturnType<typeof stateOf>;
  score: number | null;
  isLate: boolean;
  submittedAt: string | null;
  /** The reviewer's words, once there are any. */
  feedback: string | null;
  /** When it was marked (the send time before that is recorded). */
  checkedAt: string | null;
  /** Due time passed and late work is not taken. */
  closed: boolean;
};

/**
 * Published tasks of these lectures with this student's state, keyed by
 * lecture id. ONLY pass lecture ids the person may watch (filterLessons).
 */
export async function taskSummariesAfterGate(userId: string, lessonIds: string[]): Promise<Map<string, TaskSummary>> {
  const out = new Map<string, TaskSummary>();
  if (!lessonIds.length) return out;
  const db = await taskDb();
  const { data: rows, error } = await db.from("assignments").select("id, lesson_id, title, submission_type, due_at, allow_late, is_published").in("lesson_id", lessonIds);
  if (error) console.error("taskSummariesAfterGate:", error.code, error.message);
  const published = ((rows ?? []) as unknown as AssignmentRowIn[]).filter((r) => r.is_published);
  if (!published.length) return out;
  const ids = published.map((r) => r.id);
  const readSubs = async () => {
    const columns = "assignment_id, status, score, feedback, is_late, submitted_at";
    const full = await db.from("submissions").select(`${columns}, reviewed_at`).eq("user_id", userId).in("assignment_id", ids);
    // Before the lecture tasks database step there is no reviewed_at.
    if (!full.error || !isMissingColumn(full.error)) return full;
    return db.from("submissions").select(columns).eq("user_id", userId).in("assignment_id", ids);
  };
  const [settings, { data: subs }] = await Promise.all([readTaskSettings(db, ids), readSubs()]);
  type Sub = { assignment_id: string; status: string | null; score: unknown; feedback?: string | null; is_late: boolean | null; submitted_at: string | null; reviewed_at?: string | null };
  const subBy = new Map(((subs ?? []) as unknown as Sub[]).map((s) => [s.assignment_id, s]));
  for (const r of published) {
    const s = subBy.get(r.id);
    const st = settings.get(r.id) ?? DEFAULT_TASK_SETTINGS;
    const score = s?.score === null || s?.score === undefined || s?.score === "" ? null : Number(s.score);
    out.set(r.lesson_id, {
      id: r.id,
      lessonId: r.lesson_id,
      title: r.title ?? "Your task",
      kind: kindOf(r.submission_type).kind,
      dueAt: r.due_at ?? null,
      required: st.required,
      maxMarks: st.maxMarks,
      state: stateOf(s ? s.status : null),
      score: Number.isFinite(score) ? score : null,
      isLate: Boolean(s?.is_late),
      submittedAt: s?.submitted_at ?? null,
      feedback: s?.feedback?.trim() || null,
      checkedAt: s?.reviewed_at ?? s?.submitted_at ?? null,
      closed: isClosed({ dueAt: r.due_at ?? null, allowLate: r.allow_late !== false }) && stateOf(s ? s.status : null) !== "redo",
    });
  }
  return out;
}
