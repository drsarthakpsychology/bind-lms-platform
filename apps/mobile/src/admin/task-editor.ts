/**
 * A lecture's task and the "Default task", edited on the phone. The server
 * runs the website's own actions (src/app/(dashboard)/admin/courses/[courseId]
 * assignment-actions.ts saveLessonTask, task-default-actions.ts), so a task
 * saved here is exactly the task the website saves, and students see it the
 * same way. Everything here is pure apart from the hooks, the calls and the
 * draft store, and the words match the website's "Task for students" block.
 */
import { useQuery } from "@tanstack/react-query";

import { keys } from "@/api/queries";
import { api } from "@/auth";
import { prefs, type KeyValue } from "@/lib/storage";
import type { LessonTaskEditor, LessonTaskKind, LessonTaskPart, LessonTaskQuestion, LessonTaskResubmit, LessonTaskSaveResult, LessonTaskSetup, TaskDefaultData, TaskDefaultSetup } from "./contract";
import { arr, bool, numOr, obj, str } from "./safe";
import { isMissingRoute } from "./screens/review-tasks";

const k = keys.admin;
const enc = encodeURIComponent;

/* ---------------------------------------------------------------- words */

export const TASK_KINDS: readonly LessonTaskKind[] = ["linkedin", "text", "quiz", "file", "link", "custom"];
export const TASK_PARTS: readonly LessonTaskPart[] = ["text", "link", "file"];
export const RESUBMIT_RULES: readonly LessonTaskResubmit[] = ["until_accepted", "once", "never"];

/** src/lib/course/task.ts TASK_KIND_LABELS. */
export const TASK_KIND_LABELS: Record<LessonTaskKind, string> = {
  linkedin: "LinkedIn post",
  text: "Written reflection",
  quiz: "Quiz",
  file: "File or document",
  link: "External link",
  custom: "Custom task",
};
/** The website's choices, in the owner's order (task-block.tsx TASK_CHOICES). */
export const TASK_CHOICES: { value: LessonTaskKind | "none"; label: string; hint: string }[] = [
  { value: "none", label: "No task", hint: "Students only watch." },
  { value: "linkedin", label: TASK_KIND_LABELS.linkedin, hint: "They paste the link to their post." },
  { value: "text", label: TASK_KIND_LABELS.text, hint: "They write it here." },
  { value: "quiz", label: TASK_KIND_LABELS.quiz, hint: "Marked for them when they send it." },
  { value: "file", label: TASK_KIND_LABELS.file, hint: "They upload a PDF or Word file." },
  { value: "link", label: TASK_KIND_LABELS.link, hint: "They paste any public link." },
  { value: "custom", label: TASK_KIND_LABELS.custom, hint: "You choose what they can send." },
];
export const PART_LABELS: Record<LessonTaskPart, string> = { text: "Written answer", link: "A link", file: "A file" };
export const RESUBMIT_LABELS: Record<LessonTaskResubmit, string> = {
  until_accepted: "Can change it until it is accepted",
  once: "Can change it once",
  never: "Cannot change it after sending",
};
/** Instructions a kind starts from (src/lib/course/task.ts DEFAULT_TASK_INSTRUCTIONS, student text). */
export const DEFAULT_TASK_INSTRUCTIONS: Record<LessonTaskKind, string> = {
  linkedin: "Write a LinkedIn post about what you learned from this lecture. Make the post public, then paste its link here.",
  link: "Share what you learned from this lecture in a public post, then paste its link here.",
  text: "Write what you learned from this lecture and how you would use it.",
  file: "Upload your work as a PDF or Word file.",
  quiz: "Answer each question, then send your answers.",
  custom: "Follow the steps below, then send your work.",
};
export const KIND_LOCKED = "Students have already sent work for this task.";
export const DB_STEP_LINE = "Must do, objectives, prompts, guidelines, word limits, rubric, marks and the resubmission rule save after the database update 2026_12_13_lecture_tasks.sql.";

export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 5;
export const MAX_QUESTIONS = 50;
export const MAX_PROMPTS = 20;

/* ------------------------------------------------------------ reading */

const pick = <T extends string>(v: unknown, list: readonly T[], d: T): T => (list.includes(v as T) ? (v as T) : d);
const text = (v: unknown) => (typeof v === "string" ? v : "");

function questionFrom(v: unknown, i: number): LessonTaskQuestion {
  const q = obj(v);
  const options = arr(q.options).map((o) => text(o));
  const a = numOr(q.answer);
  return { id: str(q.id, `q${i + 1}`), q: text(q.q), options: options.length ? options : ["", ""], answer: a !== null && Number.isInteger(a) && a >= 0 && a < options.length ? a : null, why: text(q.why) };
}

export function setupFrom(v: unknown): LessonTaskSetup {
  const s = obj(v);
  const kind = pick(s.kind, TASK_KINDS, "linkedin");
  return {
    on: bool(s.on),
    kind,
    parts: arr(s.parts).filter((p): p is LessonTaskPart => TASK_PARTS.includes(p as LessonTaskPart)),
    instructions: text(s.instructions),
    dueHours: numOr(s.dueHours),
    dueMoved: bool(s.dueMoved),
    dueAt: typeof s.dueAt === "string" && s.dueAt ? s.dueAt : null,
    allowLate: bool(s.allowLate, true),
    required: bool(s.required, true),
    lockWatched: bool(s.lockWatched),
    objectives: text(s.objectives),
    prompts: arr(s.prompts).map((p) => text(p)),
    guidelines: text(s.guidelines),
    minWords: numOr(s.minWords),
    maxWords: numOr(s.maxWords),
    rubric: text(s.rubric),
    maxMarks: numOr(s.maxMarks),
    resubmit: pick(s.resubmit, RESUBMIT_RULES, "until_accepted"),
    quiz: arr(s.quiz).map(questionFrom),
  };
}

export function editorFrom(v: unknown, id: string): LessonTaskEditor {
  const r = obj(v);
  return { id: str(r.id, id), setup: setupFrom(r.setup), exists: bool(r.exists), live: bool(r.live), hasHandIns: bool(r.hasHandIns), needsDbStep: bool(r.needsDbStep), lectureOpen: bool(r.lectureOpen, true) };
}

export function saveResultFrom(v: unknown, id: string): LessonTaskSaveResult {
  const r = obj(v);
  const notice = typeof r.notice === "string" && r.notice.trim() ? r.notice.trim() : null;
  return { id: str(r.id, id), notice, needsDbStep: bool(r.needsDbStep), wentLive: bool(r.wentLive), task: r.task && typeof r.task === "object" ? editorFrom(r.task, id) : null };
}

const DEFAULT_KINDS = TASK_KINDS.filter((x): x is TaskDefaultSetup["kind"] => x !== "quiz");
export function defaultFrom(v: unknown): TaskDefaultData {
  const r = obj(v);
  const d = obj(r.value);
  const kind = pick(d.kind, DEFAULT_KINDS, "linkedin");
  return {
    canWrite: bool(r.canWrite),
    value: {
      on: bool(d.on, true),
      kind,
      parts: arr(d.parts).filter((p): p is LessonTaskPart => TASK_PARTS.includes(p as LessonTaskPart)),
      dueHours: numOr(d.dueHours),
      allowLate: bool(d.allowLate, true),
      required: bool(d.required, true),
      lockWatched: bool(d.lockWatched),
      instructions: str(d.instructions, DEFAULT_TASK_INSTRUCTIONS[kind]),
    },
  };
}

/* ------------------------------------------------------------ editing */

let seq = 0;
/** A fresh question with two empty options (the website's blankQuestion). */
export function blankQuestion(): LessonTaskQuestion {
  seq += 1;
  return { id: `q-${Date.now().toString(36).slice(-5)}${seq}`, q: "", options: ["", ""], answer: null, why: "" };
}

/** Pick a kind, as the website's block does: keep written instructions, else start from the kind's own. */
export function pickKind(v: LessonTaskSetup, next: LessonTaskKind | "none"): LessonTaskSetup {
  if (next === "none") return { ...v, on: false };
  const keepWords = v.instructions.trim() && v.instructions !== DEFAULT_TASK_INSTRUCTIONS[v.kind];
  return {
    ...v,
    on: true,
    kind: next,
    instructions: keepWords ? v.instructions : DEFAULT_TASK_INSTRUCTIONS[next],
    parts: next === "custom" && !v.parts.length ? ["text"] : v.parts,
    quiz: next === "quiz" && !v.quiz.length ? [blankQuestion()] : v.quiz,
  };
}

/** The default's kind picker (no quiz). */
export function pickDefaultKind(d: TaskDefaultSetup, next: TaskDefaultSetup["kind"] | "none"): TaskDefaultSetup {
  if (next === "none") return { ...d, on: false };
  const keep = d.instructions.trim() && d.instructions !== DEFAULT_TASK_INSTRUCTIONS[d.kind];
  return { ...d, on: true, kind: next, instructions: keep ? d.instructions : DEFAULT_TASK_INSTRUCTIONS[next], parts: next === "custom" && !d.parts.length ? ["text"] : d.parts };
}

export const togglePart = (parts: LessonTaskPart[], p: LessonTaskPart): LessonTaskPart[] => (parts.includes(p) ? parts.filter((x) => x !== p) : TASK_PARTS.filter((x) => x === p || parts.includes(x)));

/** Take one option out; the right answer follows its option (or is cleared when it was the one taken out). */
export function removeOption(q: LessonTaskQuestion, k: number): LessonTaskQuestion {
  if (q.options.length <= MIN_OPTIONS) return q;
  const options = q.options.filter((_, m) => m !== k);
  const answer = q.answer === null ? null : q.answer === k ? null : q.answer > k ? q.answer - 1 : q.answer;
  return { ...q, options, answer };
}
export const addOption = (q: LessonTaskQuestion): LessonTaskQuestion => (q.options.length >= MAX_OPTIONS ? q : { ...q, options: [...q.options, ""] });

/** Typed text to a whole number, or null when empty. Pure. */
export function numberFrom(t: string): number | null {
  if (t.trim() === "") return null;
  const n = Number(t.trim());
  return Number.isFinite(n) ? n : null;
}

/** Takes word limits: a written reflection, or a custom task with a written answer. */
export const takesWords = (kind: LessonTaskKind, parts: LessonTaskPart[]) => kind === "text" || (kind === "custom" && parts.includes("text"));

/**
 * The first thing the server would refuse, in the website's own words
 * (cleanTaskSetup and parseQuiz), so it shows before sending. Null: fine.
 * The server checks again.
 */
export function taskProblem(v: LessonTaskSetup): string | null {
  if (!v.on) return null;
  if (!v.instructions.trim()) return "Add instructions for the task, or choose No task.";
  if (v.kind === "custom" && !v.parts.length) return "Tick at least one thing students can send.";
  if (v.dueMoved && v.dueAt && !Number.isFinite(Date.parse(v.dueAt))) return "Pick a due date and time, or clear it.";
  const whole = (n: number | null) => n === null || (Number.isInteger(n) && n > 0);
  if (takesWords(v.kind, v.parts)) {
    if (!whole(v.minWords) || !whole(v.maxWords)) return "Word limits must be whole numbers above 0.";
    if (v.minWords !== null && v.maxWords !== null && v.minWords > v.maxWords) return "The fewest words can't be more than the most words.";
  }
  if (!whole(v.maxMarks) || (v.maxMarks !== null && v.maxMarks > 1000)) return "Marks must be a whole number from 1 to 1000, or left empty.";
  if (v.kind === "quiz") {
    if (!v.quiz.length) return "Add at least one question.";
    if (v.quiz.length > MAX_QUESTIONS) return `Keep the quiz to ${MAX_QUESTIONS} questions or fewer.`;
    for (let i = 0; i < v.quiz.length; i++) {
      const q = v.quiz[i]!;
      const n = i + 1;
      if (!q.q.trim()) return `Question ${n} has no text.`;
      if (q.options.length < MIN_OPTIONS || q.options.length > MAX_OPTIONS) return `Question ${n} needs 2 to 5 options.`;
      if (q.options.some((o) => !o.trim())) return `Question ${n} has an empty option.`;
      if (q.answer === null || q.answer < 0 || q.answer >= q.options.length) return `Pick the right option for question ${n}.`;
    }
  }
  return null;
}

/** The default's own check (the website's saveTaskDefault). */
export function defaultProblem(d: TaskDefaultSetup): string | null {
  if (d.on && d.kind === "custom" && !d.parts.length) return "Tick at least one thing students can send.";
  return null;
}

/* ----------------------------------------------------------- due time */

const IST = 330 * 60 * 1000;
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Tue 17 Dec, 3:30 pm" on the India clock (the website's formatDueIST). */
export function formatDueIST(iso: string | null | undefined): string {
  if (!iso) return "";
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "";
  const d = new Date(t + IST);
  const h = d.getUTCHours();
  const m = d.getUTCMinutes();
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}, ${h12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

/** An instant as its India day (yyyy-mm-dd) and time (HH:MM). */
export function istParts(iso: string | null | undefined): { day: string; time: string } {
  const t = iso ? Date.parse(iso) : NaN;
  if (!Number.isFinite(t)) return { day: "", time: "" };
  const s = new Date(t + IST).toISOString();
  return { day: s.slice(0, 10), time: s.slice(11, 16) };
}

/** India day and time typed as "17:30" or "5:30" to an instant, or null. */
export function fromIst(day: string, time: string): string | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day.trim());
  const m = /^(\d{1,2})[:.](\d{2})$/.exec(time.trim());
  if (!d || !m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  const t = Date.UTC(Number(d[1]), Number(d[2]) - 1, Number(d[3]), h, min) - IST;
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

/** Hours from now, for "Move the date" (the website's dueFrom). */
export const dueFrom = (now: number, hours: number | null) => (hours && hours > 0 ? new Date(now + hours * 3600_000).toISOString() : null);

/** The line under the due setting (the website's DueField line). */
export function dueLine(v: Pick<LessonTaskSetup, "dueMoved" | "dueAt" | "dueHours">, lectureOpen: boolean | null, now = Date.now()): string {
  const preview = v.dueMoved ? v.dueAt : lectureOpen === true ? dueFrom(now, v.dueHours) : null;
  if (preview) return `Due ${formatDueIST(preview)} India time.`;
  if (v.dueMoved || v.dueHours === null) return "No due time.";
  const afterWatch = `Due ${v.dueHours} hours after students can watch it.`;
  return lectureOpen === false ? `${afterWatch} Due date is set when you open the lecture.` : afterWatch;
}

/** One line for the lecture sheet: what the task is now. */
export function taskSummary(e: Pick<LessonTaskEditor, "exists" | "live" | "setup">): string {
  if (!e.exists) return "No task for this lecture.";
  const kind = TASK_KIND_LABELS[e.setup.kind];
  const due = e.live && e.setup.dueAt ? `, due ${formatDueIST(e.setup.dueAt)}` : "";
  return `${kind}${due}. ${e.live ? "Shown to students." : "Hidden from students."}`;
}

/** What new lectures start with (the website's defaultSummary). */
export function defaultSummary(d: TaskDefaultSetup): string {
  if (!d.on) return "New lectures start with no task.";
  const due = d.dueHours ? `due ${d.dueHours} hours after students can watch it` : "no due time";
  return `New lectures start with: ${TASK_KIND_LABELS[d.kind]}, ${due}.`;
}

/* -------------------------------------------------------------- drafts */

/**
 * Unsaved edits, kept on the phone per lecture, so a sheet closed by
 * accident (a swipe, a call) loses nothing. `base` is the task as the
 * server sent it when editing began: a draft over an older base is still
 * offered, with a line that the task has changed since.
 */
export type TaskDraft = { base: LessonTaskSetup; setup: LessonTaskSetup; at: number };
const draftKey = (lessonId: string) => `admin-task-draft:${lessonId}`;
export const DEFAULT_DRAFT_KEY = "admin-task-default-draft";

export const sameSetup = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function draftStore(store: KeyValue = prefs) {
  return {
    async read(lessonId: string): Promise<TaskDraft | null> {
      try {
        const raw = await store.get(draftKey(lessonId));
        if (!raw) return null;
        const d = obj(JSON.parse(raw));
        if (!d.setup || !d.base) return null;
        return { base: setupFrom(d.base), setup: setupFrom(d.setup), at: typeof d.at === "number" ? d.at : 0 };
      } catch {
        return null;
      }
    },
    async write(lessonId: string, d: TaskDraft): Promise<void> {
      try {
        if (sameSetup(d.base, d.setup)) await store.remove(draftKey(lessonId));
        else await store.set(draftKey(lessonId), JSON.stringify(d));
      } catch {
        // A full or locked store: the edits stay in the open sheet.
      }
    },
    async clear(lessonId: string): Promise<void> {
      try {
        await store.remove(draftKey(lessonId));
      } catch {
        // nothing to do
      }
    },
  };
}
export const drafts = draftStore();

/* ---------------------------------------------------------- reads, writes */

/** "missing": an older server without the editor route (the editor stays hidden). */
export type LessonTaskRead = LessonTaskEditor | "missing";

export const useLessonTask = (lessonId: string | null, enabled = true) =>
  useQuery({
    queryKey: k("lesson-task", lessonId ?? ""),
    enabled: Boolean(lessonId) && enabled,
    staleTime: 0,
    retry: (n, e) => !isMissingRoute(e) && n < 2,
    queryFn: async (): Promise<LessonTaskRead> => {
      try {
        return editorFrom(await api.get<unknown>(`/admin/lessons/${enc(lessonId ?? "")}/task`), lessonId ?? "");
      } catch (e) {
        if (isMissingRoute(e)) return "missing";
        throw e;
      }
    },
  });

/** null: an older server without the route (the Default task button stays hidden). */
export const useTaskDefault = () =>
  useQuery({
    queryKey: k("task-default"),
    staleTime: 30_000,
    retry: (n, e) => !isMissingRoute(e) && n < 2,
    queryFn: async (): Promise<TaskDefaultData | null> => {
      try {
        return defaultFrom(await api.get<unknown>("/admin/task-default"));
      } catch (e) {
        if (isMissingRoute(e)) return null;
        throw e;
      }
    },
  });

export const taskCalls = {
  save: async (lessonId: string, setup: LessonTaskSetup) => saveResultFrom(await api.put<unknown>(`/admin/lessons/${enc(lessonId)}/task`, { setup }), lessonId),
  saveDefault: async (value: TaskDefaultSetup) => defaultFrom(await api.put<unknown>("/admin/task-default", { value })),
};
