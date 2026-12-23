import type { ClinicSession, ClinicToday, ClinicWeek, OpdPage } from "@/clinic/contract";
import { addDays, daysBetween, isOpdKind, minutesOf } from "@/clinic/logic";

/**
 * What Today and the Clinic tab show, worked out from the clinic's own
 * answers. No React here, so every state is tested.
 */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** "Today", "Tomorrow", else "5 Jan": the words read across the room. */
export function bigDay(date: string, today: string): string {
  // daysBetween counts back: a day still to come is negative.
  const n = -daysBetween(date, today);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  const [, m = 1, d = 1] = date.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

/** "Tuesday". */
export function dayName(date: string): string {
  return DAYS[new Date(`${date}T00:00:00Z`).getUTCDay()] ?? "";
}

export type NextOpd = { date: string; start: string; end: string; batch: "morning" | "evening" };

/** My next OPD day: today's visit until it is over, else the first coming one. `minute`: minutes since midnight in India. */
export function nextOpd(today: string, minute: number, opd: OpdPage | undefined, day: ClinicToday | undefined): NextOpd | null {
  const toCome = (date: string, end: string) => date > today || (date === today && minutesOf(end) > minute);
  if (day?.opd && day.date === today && toCome(today, day.opd.end)) return { date: today, start: day.opd.start, end: day.opd.end, batch: day.opd.batch };
  const v = [...(opd?.visits ?? [])].filter((x) => (x.status === "upcoming" || x.status === "today") && toCome(x.date, x.end)).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))[0];
  if (v) return { date: v.date, start: v.start, end: v.end, batch: v.batch };
  const p = day?.opdPlan?.next;
  return p && toCome(p.date, p.end) ? { date: p.date, start: p.start, end: p.end, batch: p.batch } : null;
}

/** My next class (never OPD): one that is not over, not cancelled, and not on leave. `minute`: minutes since midnight in India. */
export function nextClass(today: string, minute: number, day: ClinicToday | undefined, weeks: readonly (ClinicWeek | undefined)[]): ClinicSession | null {
  const seen = new Map<string, ClinicSession>();
  for (const s of [...(day?.sessions ?? []), ...weeks.flatMap((w) => (w ? w.days.flatMap((d) => d.sessions) : []))]) if (!seen.has(s.id)) seen.set(s.id, s);
  return (
    [...seen.values()]
      .filter((s) => !isOpdKind(s.kind) && s.status !== "cancelled" && s.mine?.state !== "leave")
      .filter((s) => s.date > today || (s.date === today && minutesOf(s.end) > minute))
      .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))[0] ?? null
  );
}

/** The class open for scanning right now (or waiting for the scan out), if any. */
export function openToScan(day: ClinicToday | undefined): ClinicSession | null {
  return day?.sessions.find((s) => s.status !== "cancelled" && !isOpdKind(s.kind) && s.mine && (s.mine.state === "open" || s.mine.state === "in")) ?? null;
}

/** This student goes to OPD: a time of day picked, days given, or a plan. Students not doing OPD see no OPD tile. */
export function doesOpd(opd: OpdPage | undefined): boolean {
  return !!opd && (!!opd.batch || opd.visits.length > 0 || !!opd.plan);
}

/** "2/8", and "+ 2 extra" beside it: extra cases never change the 8. */
export function casesTile(opd: Pick<OpdPage, "done" | "total" | "extras">): { big: string; note: string; pct: number } {
  const must = Math.max(0, opd.total - opd.extras);
  const left = Math.max(0, opd.total - opd.done);
  const extra = opd.extras ? `+ ${opd.extras} extra` : "";
  return { big: `${opd.done}/${must}`, note: extra || (left ? `${left} to go` : "All done"), pct: opd.total ? Math.min(100, Math.round((opd.done / opd.total) * 100)) : 0 };
}

/** The Monday after `monday`. */
export const nextMonday = (monday: string): string => addDays(monday, 7);
