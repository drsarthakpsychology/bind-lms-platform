import type { ClinicOpdToMark } from "@/lib/app-api/contract";
import type { ClinicBatch } from "./types";
import { daysBetween } from "./time";

/** "Mark OPD: Tue evening, 3 students". A day more than 6 days ago also says its date. */
export function toMarkLabel(x: { date: string; batch: ClinicBatch; count: number }, today: string): string {
  const d = new Date(`${x.date}T00:00:00Z`);
  const old = Math.abs(daysBetween(x.date, today)) > 6;
  const day = d.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" }) + (old ? ` ${d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" })}` : "");
  return `Mark OPD: ${day} ${x.batch}, ${x.count} ${x.count === 1 ? "student" : "students"}`;
}

/** One list out of several batches: a session two batches share is one row, with both batches' students. */
export function mergeToMark(lists: readonly (readonly ClinicOpdToMark[])[], today: string): ClinicOpdToMark[] {
  const by = new Map<string, ClinicOpdToMark>();
  for (const x of lists.flat()) {
    const have = by.get(x.sessionId);
    const count = x.count + (have?.count ?? 0);
    by.set(x.sessionId, { ...x, count, label: toMarkLabel({ ...x, count }, today) });
  }
  return [...by.values()].sort((a, b) => a.date.localeCompare(b.date) || (a.batch === b.batch ? 0 : a.batch === "morning" ? -1 : 1));
}
