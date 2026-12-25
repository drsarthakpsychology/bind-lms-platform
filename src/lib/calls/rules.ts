import type { CallDay, CallSetup } from "@/lib/app-api/contract";
import { addDays, instant, localDate, weekday } from "@/lib/clinic/time";

/**
 * Which call times are free. Pure: no database and no clock of its own.
 * Times are India time. A time is offered when it lies inside the admin's
 * hours, is not on a day off, is far enough away, and nothing is booked in it.
 */
export type Taken = { from: number; to: number };
export const DEFAULT_SETUP: CallSetup = { minutes: 15, noticeHours: 3, daysAhead: 14, paused: false, hours: [], daysOff: [] };
const MIN = 60_000;

const clock = (at: number) => {
  const m = Math.round((at + 330 * MIN) / MIN) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

/** Every time of one day, taken or not. */
function startsOf(setup: CallSetup, date: string): number[] {
  if (setup.daysOff.includes(date)) return [];
  const out = new Set<number>();
  for (const h of setup.hours) {
    if (h.weekday !== weekday(date)) continue;
    const end = instant(date, h.end);
    for (let t = instant(date, h.start); t + setup.minutes * MIN <= end; t += setup.minutes * MIN) out.add(t);
  }
  return [...out].sort((a, b) => a - b);
}

export function freeDays(setup: CallSetup, taken: readonly Taken[], now: number): CallDay[] {
  if (setup.paused) return [];
  const from = now + setup.noticeHours * 60 * MIN;
  const len = setup.minutes * MIN;
  const today = localDate(now);
  const out: CallDay[] = [];
  for (let i = 0; i <= setup.daysAhead; i++) {
    const date = addDays(today, i);
    // Hours written twice (10 to 12 and 11 to 1) never offer two times that overlap.
    let last = 0;
    const times = startsOf(setup, date).filter((t) => {
      if (t < from || t < last || taken.some((x) => t < x.to && t + len > x.from)) return false;
      last = t + len;
      return true;
    });
    if (times.length) out.push({ date, times: times.map((t) => ({ startsAt: new Date(t).toISOString(), time: clock(t) })) });
  }
  return out;
}

/** Is this one of the free times, right now? */
export const isFree = (setup: CallSetup, taken: readonly Taken[], startsAt: number, now: number): boolean => freeDays(setup, taken, now).some((d) => d.times.some((t) => Date.parse(t.startsAt) === startsAt));

/** What is wrong with these hours, or null. */
export function hoursProblem(hours: CallSetup["hours"], minutes: number): string | null {
  const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  for (const h of hours) if (mins(h.end) - mins(h.start) < minutes) return `Each time needs at least ${minutes} minutes, and has to end after it starts.`;
  return null;
}
