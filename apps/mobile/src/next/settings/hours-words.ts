import type { CallSetup } from "@/api/contract";
import { timeWords } from "@/next/kit";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** The week starts on Monday. */
export const ORDER = [1, 2, 3, 4, 5, 6, 0];
export const dayName = (n: number, short = false): string => (short ? DAYS[n]!.slice(0, 3) : DAYS[n]!);

/** "Monday to Friday", "Monday, Wednesday", "Every day". */
export function daysLine(days: number[]): string {
  const at = [...new Set(days)].map((d) => ORDER.indexOf(d)).sort((a, b) => a - b);
  if (at.length === 7) return "Every day";
  const runs: number[][] = [];
  for (const i of at) {
    const last = runs[runs.length - 1];
    if (last && last[last.length - 1] === i - 1) last.push(i);
    else runs.push([i]);
  }
  const name = (i: number) => dayName(ORDER[i]!, at.length > 3 && runs.length > 1);
  return runs.map((r) => (r.length > 2 ? `${name(r[0]!)} to ${name(r[r.length - 1]!)}` : r.map(name).join(", "))).join(", ");
}

/** "4 to 5 pm", "11 am to 1 pm". */
export function spanWords(from: string, to: string): string {
  const a = timeWords(from);
  const b = timeWords(to);
  return `${a.slice(-2) === b.slice(-2) ? a.slice(0, -3) : a} to ${b}`;
}

export type Span = { start: string; end: string; days: number[] };
/** The same times on several days become one row. */
export function spansOf(hours: CallSetup["hours"]): Span[] {
  const by = new Map<string, Span>();
  for (const h of hours) {
    const k = `${h.start}-${h.end}`;
    const s = by.get(k) ?? { start: h.start, end: h.end, days: [] };
    s.days.push(h.weekday);
    by.set(k, s);
  }
  return [...by.values()].sort((a, b) => a.start.localeCompare(b.start));
}

export function hoursLine(s: Pick<CallSetup, "hours" | "paused">): string {
  if (s.paused) return "No new calls just now";
  const spans = spansOf(s.hours);
  if (!spans.length) return "No times yet";
  if (spans.length === 1) return `Calls ${daysLine(spans[0]!.days).replace(/^Every/, "every")}, ${spanWords(spans[0]!.start, spans[0]!.end)}`;
  return `Calls at ${spans.length} times in the week`;
}

/** What is wrong with a time, before it is added. */
export function spanFault(s: { start: string | null; end: string | null; days: number[] }, minutes: number): string | null {
  if (!s.days.length) return "Pick at least one day.";
  if (!s.start || !s.end) return "Choose when it starts and when it ends.";
  const m = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const long = m(s.end) - m(s.start);
  if (long <= 0) return "The end is before the start.";
  if (long < minutes) return `${spanWords(s.start, s.end)} is too short for a ${minutes} minute call.`;
  return null;
}
