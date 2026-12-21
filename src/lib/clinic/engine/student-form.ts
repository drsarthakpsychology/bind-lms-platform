/**
 * Pure rules for the student OPD form (no database, no clock).
 *
 * Why this exists (21 Dec 2026, Cohort 2 live): the OPD dates came from the
 * round (22 Dec to 22 Feb) but the settings had no seats per weekday yet
 * (`seats: {}`). The student's dates were built only from weekdays WITH
 * seats, so the list was empty, the calendar had no month to show, and the
 * form showed only "Morning or evening". Rounds already read "no seats set"
 * as Monday to Saturday (rounds.ts settingsWeekdays); the student form now
 * does the same.
 */
import type { ClinicSeats } from "@/lib/app-api/contract";
import { sessionsFor } from "../opd-store";
import { addDays, daysBetween, isDate, weekday } from "../time";

const hasAnySeats = (seats: ClinicSeats | null | undefined) => Object.values(seats ?? {}).some((row) => row && (Number(row.morning ?? 0) > 0 || Number(row.evening ?? 0) > 0));

/** Every OPD date a student can mark, from `from` to `to`: weekdays with seats, or Monday to Saturday when no seats are set yet. Holidays are left out. */
export function studentOpenDates(input: { seats: ClinicSeats | null | undefined; holidays: readonly string[] | null | undefined; from: string; to: string }): string[] {
  const holidays = new Set(input.holidays ?? []);
  if (hasAnySeats(input.seats)) {
    return [...new Set(sessionsFor({ seats: input.seats as ClinicSeats, holidays: [...holidays], cancelled: [], from: input.from, to: input.to }).filter((s) => s.open && s.seats > 0).map((s) => s.date))];
  }
  if (!isDate(input.from) || !isDate(input.to) || input.from > input.to || daysBetween(input.from, input.to) > 800) return [];
  const out: string[] = [];
  for (let d = input.from; d <= input.to; d = addDays(d, 1)) if (weekday(d) !== 0 && !holidays.has(d)) out.push(d);
  return out;
}

/**
 * The admin's "students can change until" date locks a FILLED answer only.
 * A student who has not filled yet can always fill (owner, 21 Dec 2026: never
 * lock a student out of a form they never got to see).
 */
export function answerLocked(lockOn: string | null | undefined, today: string, filled: boolean): boolean {
  const on = typeof lockOn === "string" ? lockOn.slice(0, 10) : null;
  return Boolean(on && today > on && filled);
}
