/**
 * Call-booking time slots. Pure functions so the form and the server agree.
 * Slots are India time; the strings are plain "HH:MM" (24h). A slot is one
 * date plus one time. Sundays are left out (no calls that day).
 */

/** The slots offered each bookable day, India time. */
export const SLOT_TIMES = ["10:00", "11:30", "16:00", "17:30"] as const;

/** How many days ahead (from tomorrow) the picker offers. */
export const BOOKING_WINDOW_DAYS = 14;

const IST_OFFSET_MS = 5.5 * 3600_000;

/** "YYYY-MM-DD" for a moment, in India time. */
export function istDate(at: Date | number = Date.now()): string {
  return new Date(new Date(at).getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

/** Add whole days to a "YYYY-MM-DD" string (in UTC so it never crosses DST). */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isSunday(date: string): boolean {
  return new Date(`${date}T00:00:00Z`).getUTCDay() === 0;
}

/** The bookable dates, from tomorrow onward, Sundays left out. */
export function bookableDates(today: string, days = BOOKING_WINDOW_DAYS): string[] {
  const out: string[] = [];
  let d = today;
  while (out.length < days) {
    d = addDays(d, 1);
    if (!isSunday(d)) out.push(d);
  }
  return out;
}

/** "2026-12-30" to "Tue, 30 Dec" (India day). */
export function formatDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getUTCDay()];
  const day = d.getUTCDate();
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getUTCMonth()];
  return `${weekday}, ${day} ${month}`;
}

/** "10:00" to "10:00 am". */
export function formatTime(time: string): string {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!m) return time;
  let h = Number(m[1]);
  const suffix = h >= 12 ? "pm" : "am";
  h = h % 12 || 12;
  return `${h}:${m[2]} ${suffix}`;
}

/** The unique key for one slot. */
export const slotKey = (date: string, time: string) => `${date}|${time}`;
