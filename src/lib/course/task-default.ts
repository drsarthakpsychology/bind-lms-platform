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
import { CUSTOM_PARTS, DEFAULT_RESUBMIT, DEFAULT_TASK_INSTRUCTIONS, TASK_KINDS, resubmitOf, type CustomPart, type ResubmitRule, type TaskKind } from "./task";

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
