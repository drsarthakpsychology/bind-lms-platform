import type { ClinicOpdToMark } from "@/lib/app-api/contract";
import type { ClinicBatch } from "./types";
import { daysBetween } from "./time";

/** "Approve OPD: Tue evening, 2 students. 1 more not sent", or "Mark OPD: Tue evening, 3 students" when nobody sent. A day more than 6 days ago also says its date. */
export function toMarkLabel(x: Pick<ClinicOpdToMark, "date" | "batch" | "waiting" | "left">, today: string): string {
  const d = new Date(`${x.date}T00:00:00Z`);
  const old = Math.abs(daysBetween(x.date, today)) > 6;
  const day = d.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" }) + (old ? ` ${d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" })}` : "");
  const n = x.waiting || x.left;
  return `${x.waiting ? "Approve" : "Mark"} OPD: ${day} ${x.batch}, ${n} ${n === 1 ? "student" : "students"}${x.waiting && x.left ? `. ${x.left} more not sent` : ""}`;
}

/** One list out of several batches: a session two batches share is one row, with both batches' students. */
export function mergeToMark(lists: readonly (readonly ClinicOpdToMark[])[], today: string): ClinicOpdToMark[] {
  const by = new Map<string, ClinicOpdToMark>();
  for (const x of lists.flat()) {
    const have = by.get(x.sessionId);
    const sum = { ...x, count: x.count + (have?.count ?? 0), waiting: x.waiting + (have?.waiting ?? 0), left: x.left + (have?.left ?? 0) };
    by.set(x.sessionId, { ...sum, label: toMarkLabel(sum, today) });
  }
  return [...by.values()].sort((a, b) => a.date.localeCompare(b.date) || (a.batch === b.batch ? 0 : a.batch === "morning" ? -1 : 1));
}
