/**
 * The lecture task review's small rules, pure so they are tested: the tabs,
 * the words for each state, marks and note checks, and the optimistic layer
 * (a decision shows at once, then the server's answer replaces it, or it is
 * rolled back).
 */
import { notJson } from "@/api/client";
import { ApiFailure, messageOf } from "@/api/errors";
import type { AdminTaskStats, AdminTaskTab } from "../contract";
import type { TaskRow } from "../extra";
import type { Tone } from "../format";

export type TaskState = TaskRow["state"];

/** The website's tabs, in its order (review-words.ts REVIEW_TABS). */
export const TASK_TABS: { id: AdminTaskTab; name: string }[] = [
  { id: "check", name: "To check" },
  { id: "redo", name: "Do it again" },
  { id: "accepted", name: "Accepted" },
  { id: "rejected", name: "Not accepted" },
  { id: "notsent", name: "Not sent" },
  { id: "all", name: "All" },
];

/** Admin words for each state (review-words.ts REVIEW_STATE_LABELS) and a tone. "Sent" is never "verified". */
export const STATE_WORD: Record<TaskState, { label: string; tone: Tone }> = {
  not_done: { label: "Not sent", tone: "quiet" },
  sent: { label: "To check", tone: "warn" },
  redo: { label: "Do it again", tone: "info" },
  accepted: { label: "Accepted", tone: "ok" },
  rejected: { label: "Not accepted", tone: "alert" },
  returned: { label: "Graded (old)", tone: "quiet" },
  unknown: { label: "Other", tone: "quiet" },
};

export function tabOfState(s: TaskState): Exclude<AdminTaskTab, "all"> | null {
  if (s === "not_done") return "notsent";
  if (s === "sent") return "check";
  if (s === "redo" || s === "accepted" || s === "rejected") return s;
  return null; // the old "returned" and a word the app does not know: under All only
}

export const NOTE_NEEDED = "Write a note for the student first.";

/** Marks: empty is none; otherwise a whole number from 0 to max. No max: the task has no marks. */
export function checkMarks(raw: string, max: number | null): { marks: number | null } | { error: string } {
  const t = raw.trim();
  if (!t || max === null) return { marks: null };
  const n = Number(t);
  if (!/^\d+$/.test(t) || !Number.isInteger(n) || n < 0 || n > max) return { error: `Marks must be a whole number from 0 to ${max}.` };
  return { marks: n };
}

/** A note for Ask to redo, Not accepted and Reopen: required, at most 2000 characters. */
export function checkNote(raw: string): { note: string } | { error: string } {
  const t = raw.trim();
  return t ? { note: t.slice(0, 2000) } : { error: NOTE_NEEDED };
}

/** Tab and name (or email or roll number) filter. To check: oldest first; the rest in the server's order. */
export function filterRows(rows: TaskRow[], tab: AdminTaskTab, q: string): TaskRow[] {
  const needle = q.trim().toLowerCase();
  const out = rows.filter((r) => (tab === "all" || tabOfState(r.state) === tab) && (!needle || [r.name, r.email ?? "", r.rollNumber ?? ""].some((v) => v.toLowerCase().includes(needle))));
  if (tab === "check") out.sort((a, b) => String(a.sentAt ?? "").localeCompare(String(b.sentAt ?? "")) || a.name.localeCompare(b.name));
  return out;
}

/* ------------------------------------------------------------ optimism */

/**
 * A decision shown before the server answers. `at` is when it was made, so a
 * fresher list replaces it. The reviewer's words (accept feedback, or the
 * redo, not accepted and reopen note) go in `feedback`, as on the server;
 * a row's `note` is the student's own note and is never touched.
 */
export type Override = { state: TaskState; score?: number | null; feedback?: string | null; at: number };
export type Overrides = Record<string, Override>;

export function applyOverrides(rows: TaskRow[], o: Overrides): TaskRow[] {
  return rows.map((r) => {
    const x = r.submissionId ? o[r.submissionId] : undefined;
    if (!x) return r;
    return { ...r, state: x.state, ...(x.score !== undefined ? { score: x.score } : {}), ...(x.feedback !== undefined ? { feedback: x.feedback } : {}) };
  });
}

/** Drops the decisions made before the list was last read: the server's answer now holds them. */
export function freshOverrides(o: Overrides, readAt: number): Overrides {
  const out: Overrides = {};
  for (const [id, x] of Object.entries(o)) if (x.at > readAt) out[id] = x;
  return out;
}

const STAT_OF: Partial<Record<TaskState, keyof AdminTaskStats>> = { sent: "toCheck", accepted: "accepted", redo: "redo", rejected: "rejected" };

/** The strip and the tab counts with the shown decisions moved across (the server's numbers, adjusted). */
export function adjustCounts(stats: AdminTaskStats, counts: Record<AdminTaskTab, number>, rows: TaskRow[], o: Overrides): { stats: AdminTaskStats; counts: Record<AdminTaskTab, number> } {
  const s = { ...stats };
  const c = { ...counts };
  for (const r of rows) {
    const x = r.submissionId ? o[r.submissionId] : undefined;
    if (!x || x.state === r.state) continue;
    const from = STAT_OF[r.state];
    const to = STAT_OF[x.state];
    if (from) (s[from] as number) = Math.max(0, (s[from] as number) - 1);
    if (to) (s[to] as number) += 1;
    const tf = tabOfState(r.state);
    const tt = tabOfState(x.state);
    if (tf) c[tf] = Math.max(0, c[tf] - 1);
    if (tt) c[tt] += 1;
  }
  return { stats: s, counts: c };
}

/* --------------------------------------------------------------- words */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "16 Dec, 6:30 pm" in India time; "" when missing. */
export function dueLine(iso: string | null): string {
  const t = iso ? Date.parse(iso) : NaN;
  if (Number.isNaN(t)) return "";
  const d = new Date(t + 5.5 * 3600_000);
  const h = d.getUTCHours();
  const m = d.getUTCMinutes();
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}, ${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

/** Where a link goes, shortened for a row: "linkedin.com/posts/...". */
export function linkPlace(url: string): string {
  const s = url.replace(/^https:\/\/(www\.)?/i, "");
  return s.length > 44 ? `${s.slice(0, 43)}…` : s;
}

/**
 * The words of an older server that has no such route. Its /api/app/v1
 * catch-all (src/app/api/app/v1/[...path]/route.ts, word for word, a test
 * compares) answers a JSON not_found with this sentence; a server without
 * the catch-all sends a plain 404 page, which the client words as notJson(404).
 * Any other not_found (the server's "Not found.") means the thing itself is gone.
 */
export const CATCH_ALL_SENTENCE = "This part of the app is not on the server yet. Update the app, or try again later.";
export const MISSING_ROUTE_WORDS: readonly string[] = [CATCH_ALL_SENTENCE, notJson(404).message];

export function isMissingRoute(e: unknown): boolean {
  return e instanceof ApiFailure && e.code === "not_found" && MISSING_ROUTE_WORDS.includes(e.message);
}
export function isMissingLecture(e: unknown): boolean {
  return e instanceof ApiFailure && e.code === "not_found" && !isMissingRoute(e);
}

export type DecisionFail = { line: string; changed: boolean; missingStep: boolean };
/** A failed decision in plain words, and what kind it was (changed since opened, database step not pasted). */
export function decisionFail(e: unknown): DecisionFail {
  const api = e instanceof ApiFailure ? e : null;
  return { line: messageOf(e), changed: api?.code === "conflict", missingStep: api?.code === "unavailable" && api.details.missingStep === true };
}
