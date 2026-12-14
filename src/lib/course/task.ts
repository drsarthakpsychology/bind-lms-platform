/**
 * Lecture tasks: the kinds, statuses and send rules shared by the website,
 * the app API and the admin screens. Pure (no database), tested in task.test.ts.
 *
 * The kind lives in the existing `assignments.submission_type` column as one
 * lowercase token. `custom` carries the parts the student may send after it:
 * "custom,text,link". Older values (comma lists of formats such as
 * "pdf,docx", or "audio") are file tasks.
 */

export const TASK_KINDS = ["linkedin", "link", "text", "file", "quiz", "custom"] as const;
export type TaskKind = (typeof TASK_KINDS)[number];

/** What a student may send for a custom task (the admin ticks at least one). */
export const CUSTOM_PARTS = ["text", "link", "file"] as const;
export type CustomPart = (typeof CUSTOM_PARTS)[number];

/** Admin labels, in the order the editor lists them. */
export const TASK_KIND_LABELS: Record<TaskKind, string> = {
  linkedin: "LinkedIn post",
  text: "Written reflection",
  quiz: "Quiz",
  file: "File or document",
  link: "External link",
  custom: "Custom task",
};

/** Instructions the editor starts from, per kind (student text rules apply). */
export const DEFAULT_TASK_INSTRUCTIONS: Record<TaskKind, string> = {
  linkedin: "Write a LinkedIn post about what you learned from this lecture. Make the post public, then paste its link here.",
  link: "Share what you learned from this lecture in a public post, then paste its link here.",
  text: "Write what you learned from this lecture and how you would use it.",
  file: "Upload your work as a PDF or Word file.",
  quiz: "Answer each question, then send your answers.",
  custom: "Follow the steps below, then send your work.",
};

export type ResubmitRule = "until_accepted" | "once" | "never";
export const RESUBMIT_RULES: ResubmitRule[] = ["until_accepted", "once", "never"];
export const DEFAULT_RESUBMIT: ResubmitRule = "until_accepted";

export function resubmitOf(v: unknown): ResubmitRule {
  return v === "once" || v === "never" || v === "until_accepted" ? v : DEFAULT_RESUBMIT;
}

export type ParsedKind = { kind: TaskKind; parts: CustomPart[] };

/** Read `assignments.submission_type`. Unknown and old values are file tasks. */
export function kindOf(submissionType: string | null | undefined): ParsedKind {
  const raw = (submissionType ?? "").trim().toLowerCase();
  const tokens = raw.split(",").map((t) => t.trim()).filter(Boolean);
  const first = tokens[0];
  if (first === "custom") {
    const parts = CUSTOM_PARTS.filter((p) => tokens.slice(1).includes(p));
    return { kind: "custom", parts: parts.length ? parts : ["text"] };
  }
  if (tokens.length === 1 && (first === "linkedin" || first === "link" || first === "text" || first === "file" || first === "quiz")) {
    return { kind: first, parts: allowsFor(first, []) };
  }
  return { kind: "file", parts: ["file"] };
}

/** The value to store in `assignments.submission_type` (fits the live check `^[a-z]+(,[a-z]+)*$`). */
export function submissionTypeFor(kind: TaskKind, parts: CustomPart[] = []): string {
  if (kind !== "custom") return kind;
  const clean = CUSTOM_PARTS.filter((p) => parts.includes(p));
  return ["custom", ...(clean.length ? clean : ["text"])].join(",");
}

/** What the student may send, for any kind (a quiz sends answers, not parts). */
export function allowsFor(kind: TaskKind, parts: CustomPart[]): CustomPart[] {
  switch (kind) {
    case "linkedin":
    case "link":
      return ["link"];
    case "text":
      return ["text"];
    case "file":
      return ["file"];
    case "quiz":
      return [];
    case "custom":
      return parts.length ? CUSTOM_PARTS.filter((p) => parts.includes(p)) : ["text"];
  }
}

/**
 * `submissionType` for app builds that know only text, file and audio. Link
 * kinds say "text": an old build shows its text box, the student pastes the
 * link, and the server checks it as a link (the /text route bridges).
 */
export function wireSubmissionType(kind: TaskKind, parts: CustomPart[], raw: string | null | undefined): string {
  if (kind === "linkedin" || kind === "link" || kind === "text") return "text";
  if (kind === "quiz") return "quiz";
  if (kind === "custom") return parts.includes("text") || parts.includes("link") ? "text" : "file";
  const r = (raw ?? "").trim().toLowerCase();
  return r === "audio" ? "audio" : "file";
}

// ---------------------------------------------------------------- status ---

/** Database `submissions.status` values (after the SQL step; the first three exist today). */
export type DbStatus = "pending_review" | "approved" | "returned" | "redo" | "rejected";

/**
 * What the student's hand-in is, in task words:
 * not_done (nothing sent), sent (waiting for a person), redo (asked to do it
 * again, can send), accepted, rejected (final, with a note), returned (the
 * old "graded with feedback", locked).
 */
export type TaskState = "not_done" | "sent" | "redo" | "accepted" | "rejected" | "returned";
export type SubmittedState = Exclude<TaskState, "not_done">;

export function stateOf(status: string | null | undefined): TaskState {
  switch (status) {
    case null:
    case undefined:
      return "not_done";
    case "approved":
      return "accepted";
    case "returned":
      return "returned";
    case "redo":
      return "redo";
    case "rejected":
      return "rejected";
    default:
      return "sent";
  }
}

/** Student labels. */
export const TASK_STATE_LABELS: Record<TaskState, string> = {
  not_done: "Not done",
  sent: "Sent",
  redo: "Do it again",
  accepted: "Accepted",
  rejected: "Not accepted",
  returned: "Returned with feedback",
};

/**
 * The status older app builds understand ("pending_review" | "returned" |
 * "approved"). Redo shows as returned but editable; rejected as returned and locked.
 */
export function legacyStatus(state: SubmittedState): "pending_review" | "returned" | "approved" {
  if (state === "accepted") return "approved";
  if (state === "sent") return "pending_review";
  return "returned";
}

/** `AssignmentRow.status` for older builds: redo sits under "To hand in". */
export function rowStatus(state: TaskState): "not_started" | "submitted" | "graded" {
  if (state === "not_done" || state === "redo") return "not_started";
  if (state === "sent") return "submitted";
  return "graded";
}

// ------------------------------------------------------------------ time ---

/** Absolute due time `hours` after `now`, or null for no due time. */
export function dueFrom(now: Date | number, hours: number | null | undefined): string | null {
  if (hours === null || hours === undefined || !Number.isFinite(hours) || hours <= 0) return null;
  const t = typeof now === "number" ? now : now.getTime();
  return new Date(t + Math.round(hours * 3600) * 1000).toISOString();
}

export function isPastDue(dueAt: string | null | undefined, now: number = Date.now()): boolean {
  if (!dueAt) return false;
  const t = Date.parse(dueAt);
  return Number.isFinite(t) && t < now;
}

/** Past the due time and late work is not taken. */
export function isClosed(task: { dueAt: string | null; allowLate: boolean }, now: number = Date.now()): boolean {
  return !task.allowLate && isPastDue(task.dueAt, now);
}

// ------------------------------------------------------------ send rules ---

/** Quiz attempts: one, or two when the rule is "once". A reviewer's "Do it again" always opens one more. */
export function quizAttempts(rule: ResubmitRule): number {
  return rule === "once" ? 2 : 1;
}

export const SEND_MESSAGES = {
  accepted: "This task has already been accepted and can't be edited.",
  rejected: "This task was closed by the reviewer and can't be edited.",
  returned: "This assignment has already been graded and can't be edited.",
  never: "This task is already sent and can't be edited.",
  once: "You have already changed this task once, so it can't be edited again.",
  quizDone: "You have already taken this quiz, so it can't be edited.",
  closed: "The due time has passed.",
} as const;

export type SendCheck = { ok: true; late: boolean } | { ok: false; message: string; reason: keyof typeof SEND_MESSAGES };

/**
 * May the student send (or change) work now? One rule for every door.
 * `resends`: times a sent hand-in was changed (submissions.resend_count, 0 when unknown).
 */
export function canSend(
  task: { kind: TaskKind; resubmit: ResubmitRule; dueAt: string | null; allowLate: boolean },
  sub: { status: string | null; resends?: number | null } | null,
  now: number = Date.now(),
): SendCheck {
  const state = stateOf(sub?.status ?? null);
  const resends = Math.max(0, Number(sub?.resends) || 0);
  const late = isPastDue(task.dueAt, now);
  const no = (reason: keyof typeof SEND_MESSAGES): SendCheck => ({ ok: false, reason, message: SEND_MESSAGES[reason] });
  if (state === "redo") return { ok: true, late };
  if (state === "rejected") return no("rejected");
  if (state === "returned") return no("returned");
  if (task.kind === "quiz" && (state === "accepted" || state === "sent")) {
    if (resends + 1 >= quizAttempts(task.resubmit)) return no("quizDone");
  } else if (state === "accepted") {
    return no("accepted");
  } else if (state === "sent") {
    if (task.resubmit === "never") return no("never");
    if (task.resubmit === "once" && resends >= 1) return no("once");
  }
  if (late && !task.allowLate) return no("closed");
  return { ok: true, late };
}
