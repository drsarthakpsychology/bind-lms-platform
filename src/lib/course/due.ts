/**
 * What the Today page's Assignments block shows (owner, 23 Dec 2026): what is
 * due and by when, soonest first with late ones marked, then what is waiting
 * to be checked, then fresh marks and feedback. Pure. The app keeps the same
 * rule in apps/mobile/src/screens/home/assignments-block.tsx.
 */
import type { AssignmentRow } from "@/lib/app-api/contract";

/** How long marks, or a closed task never sent, stay on Today. */
export const KEEP_DAYS = 14;
const KEEP_MS = KEEP_DAYS * 86_400_000;

export type DueItem = AssignmentRow & { group: "todo" | "sent" | "checked"; late: boolean };

const stateOfRow = (r: AssignmentRow) => r.state ?? (r.status === "graded" ? "accepted" : r.status === "submitted" ? "sent" : "not_done");
const since = (at: string | null | undefined, now: number) => (at ? now - Date.parse(at) : Infinity);
const ORDER = { todo: 0, sent: 1, checked: 2 } as const;

export function dueItems(rows: readonly AssignmentRow[], now: number): DueItem[] {
  const out: DueItem[] = [];
  for (const r of rows) {
    const state = stateOfRow(r);
    if (state === "not_done" || state === "redo") {
      if (r.closed && since(r.dueAt, now) > KEEP_MS) continue;
      out.push({ ...r, group: "todo", late: Boolean(r.dueAt) && Date.parse(r.dueAt!) < now });
    } else if (state === "sent") {
      out.push({ ...r, group: "sent", late: false });
    } else if (since(r.checkedAt, now) <= KEEP_MS) {
      out.push({ ...r, group: "checked", late: false });
    }
  }
  const soon = (r: DueItem) => r.dueAt ?? "9999";
  return out.sort((a, b) => ORDER[a.group] - ORDER[b.group] || (a.group === "checked" ? (b.checkedAt ?? "").localeCompare(a.checkedAt ?? "") : soon(a).localeCompare(soon(b))));
}

/** What Today shows of them: at most two still to do and the newest mark. The rest, and what is only waiting to be checked, is a number that opens the Assignments page. */
export function todayItems<T extends Pick<DueItem, "group" | "closed">>(items: readonly T[]): { shown: T[]; more: number } {
  const todo = items.filter((i) => i.group === "todo");
  // One that can still be sent comes before one that is closed.
  const shown = [...[...todo.filter((i) => !i.closed), ...todo.filter((i) => i.closed)].slice(0, 2), ...items.filter((i) => i.group === "checked").slice(0, 1)];
  return { shown, more: items.length - shown.length };
}
