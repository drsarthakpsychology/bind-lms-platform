import type { ClinicSeatChange } from "@/lib/app-api/contract";

/**
 * Students per day for some dates only (owner, 20 Dec 2026: "change it for a
 * day, a week, any dates, on a calendar"). The last change covering a date
 * wins; a side left null keeps the usual number; 0 takes that session out.
 * Only sessions that exist change (it never opens a closed day or a holiday).
 */
export function applySeatChanges<D extends { date: string; batch: string; seats: number }>(days: D[], changes: readonly ClinicSeatChange[] | null | undefined): D[] {
  if (!changes?.length) return days;
  const out: D[] = [];
  for (const d of days) {
    let n = d.seats;
    for (const c of changes) {
      if (d.date < c.from || d.date > c.to) continue;
      const v = d.batch === "morning" ? c.morning : d.batch === "evening" ? c.evening : null;
      if (v !== null && v !== undefined) n = Math.max(0, Math.floor(v));
    }
    if (n > 0) out.push(n === d.seats ? d : { ...d, seats: n });
  }
  return out;
}

/** The dates a change covers, in words: "Mon 5 Jan" or "Mon 5 Jan to Sat 10 Jan". */
export function seatChangeDates(c: Pick<ClinicSeatChange, "from" | "to">, day: (d: string) => string): string {
  return c.from === c.to ? day(c.from) : `${day(c.from)} to ${day(c.to)}`;
}
