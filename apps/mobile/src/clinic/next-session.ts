import { addDays } from "./logic";

/** 0 Sunday to 6 Saturday. */
const weekday = (date: string): number => new Date(`${date}T00:00:00Z`).getUTCDay();

/**
 * "Add next session": the New session form filled from the cohort's last
 * session. The same rules as the website's src/lib/clinic/next-session.ts
 * (keep the two the same).
 */

type Last = { date: string; start: string; end: string; kind: string; status: string; slotId?: string | null; origin?: "timetable" | "one_off" };

const OPD = new Set(["opd_morning", "opd_evening"]);

/**
 * "DAY 2" is "DAY 3", "Day 09" is "Day 10", "Day 3 (12 Dec)" is "Day 4 (12 Dec)".
 * Only a number of 1 to 3 digits right after the series word at the start
 * moves; anything else (no such number, "Batch 2026", "12 Dec class") is
 * copied as it is.
 */
export function nextTitle(title: string): string {
  const m = /^(\s*\p{L}[\p{L}\s.#:-]*?)(\d{1,3})(?!\d)/u.exec(title);
  if (!m) return title;
  const n = String(Number(m[2]) + 1).padStart(m[2]!.length, "0");
  return `${m[1]}${n}${title.slice(m[0].length)}`;
}

/** One week after the last session. */
export function nextDate(lastDate: string): string {
  return addDays(lastDate, 7);
}

/** The next day after `today` that falls on `day` (0 Sunday to 6 Saturday): never today itself. */
export function nextWeekday(today: string, day: number): string {
  const gap = (day - weekday(today) + 7) % 7;
  return addDays(today, gap === 0 ? 7 : gap);
}

/** One day sessions made by hand count first; the weekly timetable is only a fallback. */
const oneDay = (s: Last) => (s.slotId === undefined ? s.origin !== "timetable" : s.slotId === null);

/**
 * The session "Add next session" copies: the latest one that is on (not
 * cancelled), not an OPD day, made for one day; else the latest of any that
 * is on and not OPD. Null when there is none.
 */
export function lastSessionOf<S extends Last>(sessions: readonly S[]): S | null {
  const on = sessions.filter((s) => s.status !== "cancelled" && !OPD.has(s.kind));
  const latest = (list: readonly S[]) => [...list].sort((a, b) => (a.date === b.date ? a.start.localeCompare(b.start) : a.date.localeCompare(b.date))).pop() ?? null;
  return latest(on.filter(oneDay)) ?? latest(on);
}

/** The form's starting values: next title, a week later, the same times, one day (not repeating). */
export function nextSessionDraft<S extends Last & { title: string }>(last: S): { title: string; date: string; start: string; end: string; repeat: false } {
  return { title: nextTitle(last.title), date: nextDate(last.date), start: last.start.slice(0, 5), end: last.end.slice(0, 5), repeat: false };
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

/** The quick date chips under the date: Today, Tomorrow, and "Next Sunday" (the weekday of the last session) when there is one. */
export function dateChips(today: string, lastDate?: string | null): { label: string; date: string }[] {
  const chips = [
    { label: "Today", date: today },
    { label: "Tomorrow", date: addDays(today, 1) },
  ];
  if (lastDate) {
    const day = weekday(lastDate);
    chips.push({ label: `Next ${DAY_NAMES[day]}`, date: nextWeekday(today, day) });
  }
  return chips;
}
