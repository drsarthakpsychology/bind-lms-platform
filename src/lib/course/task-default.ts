/**
 * Lecture task setup: the shape the admin forms send, the check that runs on
 * the server, India time for the due line, and the course-wide "Default
 * task" kept in `admin_settings.lecture_task_default`.
 *
 * Pure apart from `loadTaskDefault` / `saveTaskDefault`, which take the
 * database client as an argument (the server key client: `admin_settings`
 * has no read rules for signed-in users). So the admin forms can import the
 * types and helpers from here too. Tested in task-default.test.ts.
 */
import { parseQuiz, type QuizQuestion } from "./quiz";
import { CUSTOM_PARTS, DEFAULT_RESUBMIT, DEFAULT_TASK_INSTRUCTIONS, TASK_KINDS, dueFrom, resubmitOf, type CustomPart, type ResubmitRule, type TaskKind } from "./task";

export const TASK_DEFAULT_KEY = "lecture_task_default";

// ------------------------------------------------------------- default ---

/** What a new lecture starts from. */
export type TaskDefault = {
  on: boolean;
  kind: TaskKind;
  /** Custom only: what the student may send. */
  parts: CustomPart[];
  /** Hours after the task goes live; null means no due time. */
  dueHours: number | null;
  allowLate: boolean;
  required: boolean;
  /** Lock "Mark as watched" until the task is sent. */
  lockWatched: boolean;
  instructions: string;
};

/** Owner decisions: on, LinkedIn post, 72 hours, late allowed, must do, no lock. */
export const BUILT_IN_TASK_DEFAULT: TaskDefault = {
  on: true,
  kind: "linkedin",
  parts: [],
  dueHours: 72,
  allowLate: true,
  required: true,
  lockWatched: false,
  instructions: DEFAULT_TASK_INSTRUCTIONS.linkedin,
};

/** A quiz needs questions per lecture, so it can't be everyone's starting point. */
export const DEFAULT_KINDS: TaskKind[] = TASK_KINDS.filter((k) => k !== "quiz");

const MAX_HOURS = 24 * 90;

function hoursOf(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.min(MAX_HOURS, Math.round(n));
}

function partsOf(v: unknown): CustomPart[] {
  return Array.isArray(v) ? CUSTOM_PARTS.filter((p) => v.includes(p)) : [];
}

function kindFrom(v: unknown, allowed: readonly TaskKind[]): TaskKind | null {
  return typeof v === "string" && (allowed as readonly string[]).includes(v) ? (v as TaskKind) : null;
}

/** Read a saved default; anything missing or odd falls back to the built-in one. */
export function taskDefaultFrom(raw: unknown): TaskDefault {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ...BUILT_IN_TASK_DEFAULT };
  const r = raw as Record<string, unknown>;
  const b = BUILT_IN_TASK_DEFAULT;
  const kind = kindFrom(r.kind, DEFAULT_KINDS) ?? b.kind;
  const instructions = typeof r.instructions === "string" && r.instructions.trim() ? r.instructions.trim().slice(0, 4000) : DEFAULT_TASK_INSTRUCTIONS[kind];
  return {
    on: typeof r.on === "boolean" ? r.on : b.on,
    kind,
    parts: kind === "custom" ? partsOf(r.parts) : [],
    dueHours: "dueHours" in r ? hoursOf(r.dueHours) : b.dueHours,
    allowLate: typeof r.allowLate === "boolean" ? r.allowLate : b.allowLate,
    required: typeof r.required === "boolean" ? r.required : b.required,
    lockWatched: typeof r.lockWatched === "boolean" ? r.lockWatched : b.lockWatched,
    instructions,
  };
}

/** The bits of a Supabase client the default needs. */
type SettingsDb = {
  from: (table: string) => {
    select: (cols: string) => { eq: (c: string, v: string) => { maybeSingle: () => PromiseLike<{ data: unknown; error: unknown }> } };
    upsert: (row: Record<string, unknown>, opts: { onConflict: string }) => PromiseLike<{ error: unknown }>;
  };
};

/** The saved default, or the built-in one when no row (or no table) is there. */
export async function loadTaskDefault(db: SettingsDb): Promise<TaskDefault> {
  try {
    const { data, error } = await db.from("admin_settings").select("value").eq("key", TASK_DEFAULT_KEY).maybeSingle();
    if (error || !data) return { ...BUILT_IN_TASK_DEFAULT };
    return taskDefaultFrom((data as { value?: unknown }).value);
  } catch {
    return { ...BUILT_IN_TASK_DEFAULT };
  }
}

export async function saveTaskDefault(db: SettingsDb, value: unknown, by: string | null): Promise<{ error: string | null; saved?: TaskDefault }> {
  const clean = taskDefaultFrom(value);
  if (clean.kind === "custom" && !clean.parts.length) return { error: "Tick at least one thing students can send." };
  try {
    const { error } = await db.from("admin_settings").upsert({ key: TASK_DEFAULT_KEY, value: clean, updated_at: new Date().toISOString(), updated_by: by }, { onConflict: "key" });
    if (error) return { error: "Couldn't save the default. Try again." };
  } catch {
    return { error: "Couldn't save the default. Try again." };
  }
  return { error: null, saved: clean };
}

// --------------------------------------------------------------- setup ---

export const KIND_LOCKED = "Students have already sent work for this task.";
/** Admin-only line while the extra settings columns are missing. */
export const DB_STEP_LINE = "Must do, objectives, prompts, guidelines, word limits, rubric, marks and the resubmission rule save after the database step 2026_12_13_lecture_tasks.sql.";
/** The lecture was unlocked but its task's waiting due time could not be written. */
export const DUE_NOT_SET = "The lecture is unlocked, but its task's due time was not set. Open Edit on the lecture and save the task.";
export const QUIZ_NEEDS_QUESTIONS = "Add the quiz questions first.";
export const QUIZ_DB_STEP = "Quizzes need the database step 2026_12_13_lecture_tasks.sql first. The task is saved but hidden from students.";


/** One quiz question as the editor holds it (the right option may be unpicked yet). */
export type QuizDraft = { id: string; q: string; options: string[]; answer: number | null; why: string };

/** Everything the "Task for students" block sends for one lecture. */
export type TaskSetup = {
  on: boolean;
  kind: TaskKind;
  parts: CustomPart[];
  instructions: string;
  /** Hours after going live; used when the task goes live and the due time was not moved. */
  dueHours: number | null;
  /** True when the admin set or kept an exact due time (then `dueAt` is used as is). */
  dueMoved: boolean;
  dueAt: string | null;
  allowLate: boolean;
  required: boolean;
  lockWatched: boolean;
  objectives: string;
  prompts: string[];
  guidelines: string;
  minWords: number | null;
  maxWords: number | null;
  rubric: string;
  maxMarks: number | null;
  resubmit: ResubmitRule;
  quiz: QuizDraft[];
};

/** A fresh block for a new lecture, from the default. */
export function setupFromDefault(d: TaskDefault): TaskSetup {
  return {
    on: d.on,
    kind: d.kind,
    parts: d.parts.length ? d.parts : ["text"],
    instructions: d.instructions,
    dueHours: d.dueHours,
    dueMoved: false,
    dueAt: null,
    allowLate: d.allowLate,
    required: d.required,
    lockWatched: d.lockWatched,
    objectives: "",
    prompts: [],
    guidelines: "",
    minWords: null,
    maxWords: null,
    rubric: "",
    maxMarks: null,
    resubmit: DEFAULT_RESUBMIT,
    quiz: [],
  };
}

/** Text kinds take word limits: a written reflection, or a custom task with text. */
export function takesWords(kind: TaskKind, parts: CustomPart[]): boolean {
  return kind === "text" || (kind === "custom" && parts.includes("text"));
}

export type CleanTask = {
  on: boolean;
  kind: TaskKind;
  parts: CustomPart[];
  instructions: string;
  dueHours: number | null;
  dueMoved: boolean;
  dueAt: string | null;
  allowLate: boolean;
  required: boolean;
  lockWatched: boolean;
  objectives: string | null;
  prompts: string[];
  guidelines: string | null;
  minWords: number | null;
  maxWords: number | null;
  rubric: string | null;
  maxMarks: number | null;
  resubmit: ResubmitRule;
  quiz: QuizQuestion[] | null;
};

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const wholeOrNull = (v: unknown): number | null | "bad" => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0 || !Number.isInteger(n)) return "bad";
  return n;
};

/**
 * Check what the block sent. Answers a clean task or one plain sentence.
 * A task that is off needs nothing else: it is only hidden.
 */
export function cleanTaskSetup(raw: unknown): { ok: true; task: CleanTask } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") return { ok: false, error: "The task settings were not sent. Try again." };
  const r = raw as Record<string, unknown>;
  const on = r.on === true;
  const kind = kindFrom(r.kind, TASK_KINDS) ?? BUILT_IN_TASK_DEFAULT.kind;
  const parts = kind === "custom" ? partsOf(r.parts) : [];
  const instructions = str(r.instructions, 4000);
  const lockWatched = r.lockWatched === true;
  const base: CleanTask = {
    on,
    kind,
    parts,
    instructions,
    dueHours: hoursOf(r.dueHours),
    dueMoved: r.dueMoved === true,
    dueAt: null,
    allowLate: r.allowLate !== false,
    required: r.required !== false,
    lockWatched,
    objectives: str(r.objectives, 4000) || null,
    prompts: Array.isArray(r.prompts) ? r.prompts.map((p) => str(p, 500)).filter(Boolean).slice(0, 20) : [],
    guidelines: str(r.guidelines, 4000) || null,
    minWords: null,
    maxWords: null,
    rubric: str(r.rubric, 4000) || null,
    maxMarks: null,
    resubmit: resubmitOf(r.resubmit),
    quiz: null,
  };
  if (!on) return { ok: true, task: { ...base, lockWatched: false } };

  if (!instructions) return { ok: false, error: "Add instructions for the task, or choose No task." };
  if (kind === "custom" && !parts.length) return { ok: false, error: "Tick at least one thing students can send." };

  if (base.dueMoved) {
    if (r.dueAt === null || r.dueAt === undefined || r.dueAt === "") base.dueAt = null;
    else {
      const t = Date.parse(String(r.dueAt));
      if (!Number.isFinite(t)) return { ok: false, error: "Pick a due date and time, or clear it." };
      base.dueAt = new Date(t).toISOString();
    }
  }

  if (takesWords(kind, parts)) {
    const min = wholeOrNull(r.minWords);
    const max = wholeOrNull(r.maxWords);
    if (min === "bad" || max === "bad") return { ok: false, error: "Word limits must be whole numbers above 0." };
    if (min !== null && max !== null && min > max) return { ok: false, error: "The fewest words can't be more than the most words." };
    base.minWords = min;
    base.maxWords = max;
  }

  const marks = wholeOrNull(r.maxMarks);
  if (marks === "bad" || (marks !== null && marks > 1000)) return { ok: false, error: "Marks must be a whole number from 1 to 1000, or left empty." };
  base.maxMarks = marks;

  if (kind === "quiz") {
    const parsed = parseQuiz(Array.isArray(r.quiz) ? r.quiz.map((q) => ({ ...(q as object), answer: (q as QuizDraft)?.answer ?? -1 })) : []);
    if (!parsed.ok) return { ok: false, error: parsed.error };
    base.quiz = parsed.questions;
  }
  return { ok: true, task: base };
}

// ---------------------------------------------------------------- time ---

const IST_OFFSET_MS = 330 * 60 * 1000; // India has one time zone and no summer time.

/** "Tue 17 Dec, 3:30 pm" on the India clock. */
export function formatDueIST(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const day = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
  const time = d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).replace(/\s?(am|pm)$/i, (m) => ` ${m.trim().toLowerCase()}`);
  return `${day}, ${time}`;
}

/** The value for an `<input type="datetime-local">` showing India time. */
export function istInputValue(iso: string | null | undefined): string {
  if (!iso) return "";
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "";
  return new Date(t + IST_OFFSET_MS).toISOString().slice(0, 16);
}

/** An India time typed in a datetime-local box, as an ISO time. */
export function fromIstInput(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const t = Date.parse(`${value}:00Z`);
  return Number.isFinite(t) ? new Date(t - IST_OFFSET_MS).toISOString() : null;
}

// ------------------------------------------------- due clock at unlock ---
//
// Owner decision: students get the full time from when they can watch the
// lecture. New lectures usually land as "Yet to be live", so when a task is
// saved on a lecture students can't open yet, no due time is stored; the
// hours wait in `admin_settings` (key below, server key only, no new SQL) and
// the clock starts when the lecture is unlocked (setLessonStatus). A date the
// admin moved by hand is always kept as is.

/** The waiting hours for one task. */
export const pendingDueKey = (assignmentId: string) => `task_due_hours:${assignmentId}`;

/** Students can open the lecture: not hidden and not still locked as "Yet to be live". A missing status is open. */
export function lectureIsOpen(status: unknown): boolean {
  return status !== "hidden" && status !== "live";
}

/**
 * What due time to store when a task is saved, and which hours to keep
 * waiting for the unlock. Pure.
 */
export function resolveDue(i: {
  moved: boolean;
  dueAt: string | null;
  hours: number | null;
  lectureOpen: boolean;
  goingLive: boolean;
  existingDue: string | null;
  /** Hours were waiting for the unlock (the clock has not started yet). */
  hadPending: boolean;
  now: number;
}): { dueAt: string | null; pendingHours: number | null } {
  if (i.moved) return { dueAt: i.dueAt, pendingHours: null };
  if (!i.lectureOpen) return { dueAt: null, pendingHours: i.hours };
  if (i.goingLive || (i.existingDue === null && i.hadPending)) return { dueAt: dueFrom(i.now, i.hours), pendingHours: null };
  return { dueAt: i.existingDue, pendingHours: null };
}

/* eslint-disable @typescript-eslint/no-explicit-any -- a Supabase client or the test stand-in */
type AnyDb = { from: (table: string) => any };
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Hours waiting for the unlock (null: none), or `error` when the settings could not be read. */
export async function readPendingDueResult(db: AnyDb, assignmentId: string): Promise<{ hours: number | null; error: boolean }> {
  try {
    const { data, error } = await db.from("admin_settings").select("value").eq("key", pendingDueKey(assignmentId)).maybeSingle();
    if (error) return { hours: null, error: true };
    if (!data) return { hours: null, error: false };
    return { hours: hoursOf((data as { value?: { hours?: unknown } }).value?.hours), error: false };
  } catch {
    return { hours: null, error: true };
  }
}

/** Hours waiting for the unlock, or null (none, or unreadable: for display only). */
export async function readPendingDue(db: AnyDb, assignmentId: string): Promise<number | null> {
  return (await readPendingDueResult(db, assignmentId)).hours;
}

/** Keep (hours) or clear (null) the waiting hours. Answers false when it could not be written. */
export async function writePendingDue(db: AnyDb, assignmentId: string, hours: number | null): Promise<boolean> {
  try {
    const q = db.from("admin_settings");
    const { error } = hours === null ? await q.delete().eq("key", pendingDueKey(assignmentId)) : await q.upsert({ key: pendingDueKey(assignmentId), value: { hours }, updated_at: new Date().toISOString() }, { onConflict: "key" });
    return !error;
  } catch {
    return false;
  }
}

/**
 * The lecture is now open (or its task just went live on an open lecture):
 * start the due clock if hours were waiting and no due time is set.
 * Answers the task, so the caller can send the new-task notice.
 */
export async function startTaskDueClock(db: AnyDb, lessonId: string, now: number = Date.now()): Promise<{ task: { id: string; published: boolean; kind: string | null } | null; dueAt: string | null; error: boolean }> {
  // One task per lecture by convention; an old lecture with two rows is left alone.
  const { data: rows, error } = await db.from("assignments").select("id, is_published, due_at, submission_type").eq("lesson_id", lessonId).limit(2);
  if (error) return { task: null, dueAt: null, error: true };
  const list = (rows ?? []) as unknown[];
  if (list.length !== 1) return { task: null, dueAt: null, error: false };
  const data = list[0];
  const row = data as { id: string; is_published?: boolean; due_at?: string | null; submission_type?: string | null };
  const task = { id: row.id, published: Boolean(row.is_published), kind: row.submission_type ?? null };
  if (!task.published || row.due_at) return { task, dueAt: row.due_at ?? null, error: false };
  // A failed read is not "nothing waiting": report it and leave the row in place.
  const pending = await readPendingDueResult(db, row.id);
  if (pending.error) return { task, dueAt: null, error: true };
  const hours = pending.hours;
  if (hours === null) return { task, dueAt: null, error: false };
  const dueAt = dueFrom(now, hours);
  const { error: upErr } = await db.from("assignments").update({ due_at: dueAt }).eq("id", row.id);
  if (upErr) return { task, dueAt: null, error: true };
  await writePendingDue(db, row.id, null);
  return { task, dueAt, error: false };
}
