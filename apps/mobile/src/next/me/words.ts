import { addDays, daysBetween, indiaDayOf, todayIST } from "@/clinic/logic";

/** Small words the pages of Me share. Days are India days, never the phone's. */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const parts = (day: string) => day.slice(0, 10).split("-").map(Number) as [number, number, number];

/** "9 November", with the year when it is another one. */
export function dayMonth(day: string | null | undefined): string {
  if (!day) return "";
  const d = day.length > 10 ? indiaDayOf(day) : day;
  const [y, m, n] = parts(d);
  if (!y || !m || !n) return "";
  return `${n} ${MONTHS[m - 1]}${String(y) === todayIST().slice(0, 4) ? "" : ` ${y}`}`;
}
/** "9 Nov", for a stamp. */
export function stampDay(day: string | null | undefined): string {
  if (!day) return "";
  const [, m, n] = parts(day.length > 10 ? indiaDayOf(day) : day);
  return m && n ? `${n} ${MONTHS[m - 1]!.slice(0, 3)}` : "";
}
/** "today", "yesterday", "on Wednesday", "on 9 November". */
export function whenWas(iso: string): string {
  const d = iso.length > 10 ? indiaDayOf(iso) : iso;
  const ago = daysBetween(d, todayIST());
  if (ago === 0) return "today";
  if (ago === 1) return "yesterday";
  if (ago > 1 && ago < 7) return `on ${WEEK[new Date(`${d}T00:00:00Z`).getUTCDay()]}`;
  return `on ${dayMonth(d)}`;
}
/** "tonight", "tomorrow", "on Monday", "on 9 January". */
export function whenDue(day: string): string {
  const today = todayIST();
  if (day <= today) return "today";
  if (day === addDays(today, 1)) return "tomorrow";
  return daysBetween(today, day) < 7 ? `on ${WEEK[new Date(`${day}T00:00:00Z`).getUTCDay()]}` : `on ${dayMonth(day)}`;
}
export const many = (n: number, one: string, more = `${one}s`): string => `${n} ${n === 1 ? one : more}`;
export const Cap = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
export const firstName = (name: string | null | undefined): string => (name ?? "").trim().split(/\s+/)[0] ?? "";
/** What a student reads after writing to him. The words are his. */
export const REPLIES = "Kavya replies between 11 and 5, sometimes later.";
