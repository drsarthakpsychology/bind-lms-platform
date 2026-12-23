// No imports: the learn engine reads this file, so it must not read the engine back.
const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
/** The Monday of a day's week. */
const weekOf = (day: string) => addDays(day, -((new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7));

/**
 * Days in a row, with a rest day. One missed day in each week (Monday to
 * Sunday, India time) is forgiven by itself; a second one in the same week
 * starts the count again. A rest day keeps the count going but does not add
 * to it. Today only counts once it is done, and is never "missed" yet.
 * Study days, class days and OPD days all count (the caller joins them). Pure.
 */
export type DayState = "done" | "rest" | "missed" | "today" | "later";
export type Streak = {
  days: number;
  todayDone: boolean;
  /** This week's rest day is still free. */
  restLeft: boolean;
  /** Monday to Sunday of this week. */
  week: { day: string; state: DayState }[];
};

/** The count of days in a row ending today (or yesterday, while today is still open). */
export function daysInARow(done: ReadonlySet<string>, today: string): number {
  if (!done.size) return 0;
  const first = [...done].reduce((a, d) => (d < a ? d : a));
  const missedIn = new Map<string, number>();
  let n = 0;
  for (let d = today; d >= first; d = addDays(d, -1)) {
    if (done.has(d)) {
      n++;
      continue;
    }
    if (d === today) continue;
    const week = weekOf(d);
    const missed = (missedIn.get(week) ?? 0) + 1;
    if (missed > 1) break;
    missedIn.set(week, missed);
  }
  return n;
}

export function streakOf(done: ReadonlySet<string>, today: string): Streak {
  const monday = weekOf(today);
  const days = daysInARow(done, today);
  let rests = 0;
  // Before a student's very first day nothing was missed.
  const first = done.size ? [...done].reduce((a, d) => (d < a ? d : a)) : null;
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(monday, i);
    if (done.has(day)) return { day, state: "done" as DayState };
    if (day === today) return { day, state: "today" as DayState };
    if (day > today || !first || day < first) return { day, state: "later" as DayState };
    rests++;
    return { day, state: (rests === 1 ? "rest" : "missed") as DayState };
  });
  return { days, todayDone: done.has(today), restLeft: rests === 0, week };
}
