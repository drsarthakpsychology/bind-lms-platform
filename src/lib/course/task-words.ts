/**
 * The words and small rules the student's "Your task" block and the
 * "My tasks" page share. Pure (no React, no database), so server pages and
 * client forms can both use it, and it is easy to test.
 */

import { IST } from "@/lib/format";
import { isPastDue, type TaskState } from "@/lib/course/task";

/** "16 Dec, 6:00 pm" in India time (the same on every server and phone). */
export function indiaTime(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: IST }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("day")} ${get("month")}, ${get("hour")}:${get("minute")} ${get("dayPeriod").toLowerCase()}`;
}

/** "Due 16 Dec, 6:00 pm", or null when the task has no due time. */
export function dueLine(dueAt: string | null | undefined): string | null {
  const t = indiaTime(dueAt);
  return t ? `Due ${t}` : null;
}

/**
 * What the pill says. `closed`: nothing sent and the due time has passed
 * with late work not taken.
 */
export type PillState = TaskState | "sent_late" | "closed";

export const PILL_LABELS: Record<PillState, string> = {
  not_done: "Not done",
  sent: "Sent",
  sent_late: "Sent late",
  redo: "Do it again",
  accepted: "Accepted",
  rejected: "Not accepted",
  returned: "Returned with feedback",
  closed: "Due time passed",
};

/** The pill's colour family: action needed, waiting, good, closed. */
export type PillTone = "todo" | "wait" | "good" | "warm" | "quiet";

export const PILL_TONE: Record<PillState, PillTone> = {
  not_done: "todo",
  sent: "wait",
  sent_late: "wait",
  redo: "warm",
  accepted: "good",
  rejected: "quiet",
  returned: "quiet",
  closed: "quiet",
};

export function pillState(state: TaskState, opts: { isLate?: boolean; closed?: boolean }): PillState {
  if (state === "not_done") return opts.closed ? "closed" : "not_done";
  if (state === "sent") return opts.isLate ? "sent_late" : "sent";
  return state;
}

/** "8 of 10 marks", or null when the task has no marks or none are given yet. */
export function marksLine(score: number | null | undefined, maxMarks: number | null | undefined): string | null {
  if (!maxMarks || score === null || score === undefined || !Number.isFinite(score)) return null;
  return `${score} of ${maxMarks} marks`;
}

/** Sent now, after the due time: the server will mark it late. */
export function wouldBeLate(dueAt: string | null | undefined, now: number = Date.now()): boolean {
  return isPastDue(dueAt, now);
}

/** A "My tasks" row, grouped on the page. */
export type TaskGroup = "redo" | "todo" | "sent" | "done" | "closed";

export const GROUP_TITLES: Record<TaskGroup, string> = {
  redo: "Do it again",
  todo: "To do",
  sent: "Sent",
  done: "Accepted",
  closed: "Closed",
};

export function groupOf(state: TaskState): TaskGroup {
  switch (state) {
    case "redo":
      return "redo";
    case "not_done":
      return "todo";
    case "sent":
      return "sent";
    case "accepted":
      return "done";
    default:
      return "closed";
  }
}

/**
 * Rows in their groups, in the page's order. To do: soonest due first, tasks
 * with no due time last. Other groups keep the order they came in (week order).
 */
export function groupTasks<T extends { state: TaskState; dueAt: string | null }>(rows: T[]): { group: TaskGroup; rows: T[] }[] {
  const by: Record<TaskGroup, T[]> = { redo: [], todo: [], sent: [], done: [], closed: [] };
  for (const r of rows) by[groupOf(r.state)].push(r);
  const due = (r: T) => {
    const t = r.dueAt ? Date.parse(r.dueAt) : NaN;
    return Number.isFinite(t) ? t : Number.POSITIVE_INFINITY;
  };
  by.todo = by.todo.map((r, i) => ({ r, i })).sort((a, b) => due(a.r) - due(b.r) || a.i - b.i).map((x) => x.r);
  return (["redo", "todo", "sent", "done", "closed"] as TaskGroup[]).filter((g) => by[g].length).map((g) => ({ group: g, rows: by[g] }));
}
