/**
 * Words and small pure rules of the lecture task review, shared by the
 * website's review screen, its server actions, the CSV and the app API.
 * No server imports, so client components can use it.
 */

import { DECIDED, TASK_REASONS } from "@/lib/admin/decision-words";

export type ReviewTab = "check" | "redo" | "accepted" | "rejected" | "notsent" | "all";

export const REVIEW_TABS: { id: ReviewTab; label: string }[] = [
  { id: "check", label: "To check" },
  { id: "redo", label: DECIDED.sendBack },
  { id: "accepted", label: "Accepted" },
  { id: "rejected", label: "Not accepted" },
  { id: "notsent", label: "Not sent" },
  { id: "all", label: "All" },
];

export function reviewTabOf(v: unknown): ReviewTab {
  return REVIEW_TABS.some((t) => t.id === v) ? (v as ReviewTab) : "check";
}

/** Admin words for each state of a hand-in (task.ts TaskState plus "not sent"). */
export const REVIEW_STATE_LABELS: Record<string, string> = {
  not_done: "Not sent",
  sent: "Sent",
  redo: DECIDED.sendBack,
  accepted: "Accepted",
  rejected: "Not accepted",
  returned: "Graded (old)",
};

/** The one-tap notes for Send back: three about a post, then the phone app's three about the work. */
export const REDO_NOTES = [
  "I could not open this post. Make it public and send the link again.",
  "This post is not about this lecture.",
  "This is not your own post.",
  ...TASK_REASONS,
] as const;

export const REVIEW_MESSAGES = {
  changed: "This changed since you opened it. Reload the page.",
  sqlStep: "Run the database step 2026_12_13_lecture_tasks.sql first.",
  noteNeeded: "Write a note for the student first.",
  notAuthorized: "Not authorized.",
  failed: "Could not save. Try again.",
} as const;

/** Marks must be a whole number from 0 to max. Null max: the task has no marks, any marks given are ignored. */
export function checkMarks(raw: unknown, max: number | null): { ok: true; marks: number | null } | { ok: false; message: string } {
  if (raw === null || raw === undefined || raw === "") return { ok: true, marks: null };
  if (max === null) return { ok: true, marks: null };
  const n = typeof raw === "number" ? raw : Number(String(raw).trim());
  if (!Number.isInteger(n) || n < 0 || n > max) return { ok: false, message: `Marks must be a whole number from 0 to ${max}.` };
  return { ok: true, marks: n };
}

/** A reviewer's note: trimmed, at most 2000 characters, null when empty. */
export function cleanNote(raw: unknown): string | null {
  const s = typeof raw === "string" ? raw.trim() : "";
  return s ? s.slice(0, 2000) : null;
}

/** Does a hand-in belong under a Submissions status filter (`?status=`)? No filter takes everything. */
export function inStatus(status: string, filter: string | null | undefined): boolean {
  if (filter === "pending") return status === "pending_review";
  if (filter === "graded") return status === "returned" || status === "approved";
  if (filter === "redo") return status === "redo";
  if (filter === "accepted") return status === "approved";
  if (filter === "rejected") return status === "rejected";
  return true;
}
