import type { StudentRowLite } from "../students/student-table";

export type Sort = "name" | "active" | "lectures" | "roll";
export const isSort = (v: string | undefined): v is Sort => v === "name" || v === "active" || v === "lectures" || v === "roll";

type Row = Pick<StudentRowLite, "name" | "roll" | "lastSeen" | "lecturesDone">;

const BY: Record<Sort, (a: Row, b: Row) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  roll: (a, b) => (a.roll ?? "~").localeCompare(b.roll ?? "~"),
  active: (a, b) => (b.lastSeen ?? "").localeCompare(a.lastSeen ?? ""),
  lectures: (a, b) => b.lecturesDone - a.lecturesDone,
};

/** The list in order; `flip` turns it round. Equal rows stay A to Z either way. */
export function inOrder<T extends Row>(rows: readonly T[], sort: Sort, flip = false): T[] {
  return [...rows].sort((a, b) => (flip ? -1 : 1) * BY[sort](a, b) || BY.name(a, b));
}

/** What a table heading says to a screen reader. Last active and Lectures start with the biggest. */
export function ariaSort(col: Sort, sort: Sort, flip: boolean): "ascending" | "descending" | undefined {
  if (col !== sort) return undefined;
  const natural = col === "active" || col === "lectures" ? "descending" : "ascending";
  if (!flip) return natural;
  return natural === "ascending" ? "descending" : "ascending";
}

/**
 * Ticking one row. With Shift held, everything between the last ticked row and
 * this one gets the same tick, in the order on screen.
 */
export function pickRow(picked: ReadonlySet<string>, shown: readonly string[], id: string, last: string | null, shift: boolean): Set<string> {
  const next = new Set(picked);
  const on = !picked.has(id);
  const a = last ? shown.indexOf(last) : -1;
  const b = shown.indexOf(id);
  const run = shift && a >= 0 && b >= 0 ? shown.slice(Math.min(a, b), Math.max(a, b) + 1) : [id];
  for (const x of run) {
    if (on) next.add(x);
    else next.delete(x);
  }
  return next;
}
