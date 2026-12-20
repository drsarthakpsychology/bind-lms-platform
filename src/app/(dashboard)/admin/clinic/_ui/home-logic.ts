/**
 * Small sums for the clinic home (website). No React, so tests read them directly.
 */

type S = { id: string; date: string; start: string; end: string; status: string };

const minutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

/** Minutes since midnight in India, where the clinic is. */
export function nowInIndia(at: number = Date.now()): number {
  const d = new Date(at + 5.5 * 3600_000);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
}

/** Today's session to open from the top button: the one running now (from 20 minutes before), else the next today, else the last today. Null with none on. */
export function currentSession<T extends S>(list: readonly T[], today: string, now: number): T | null {
  const live = list.filter((s) => s.date === today && s.status !== "cancelled").sort((a, b) => a.start.localeCompare(b.start));
  return live.find((s) => minutes(s.start) - 20 <= now && now < minutes(s.end)) ?? live.find((s) => minutes(s.start) > now) ?? live[live.length - 1] ?? null;
}

/** The next few sessions after `day`, in order, cancelled ones left out. */
export function comingUp<T extends S>(list: readonly T[], day: string, n = 5): T[] {
  return list
    .filter((s) => s.date > day && s.status !== "cancelled")
    .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start))
    .slice(0, n);
}
