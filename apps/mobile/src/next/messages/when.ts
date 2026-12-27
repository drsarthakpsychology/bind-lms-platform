import { addDays, dayWords as kitDay, todayIn } from "@/next/kit";

/** Clock words in India time: "4:15", and with am or pm where it could be both. */
export function clockOf(iso: string): string {
  const t = new Date(Date.parse(iso) + 330 * 60_000);
  const h = t.getUTCHours();
  return `${h % 12 || 12}:${String(t.getUTCMinutes()).padStart(2, "0")}`;
}
/** Ten digits in two halves: +91 90000 10370. */
export const phoneWords = (p: string): string => p.replace(/(\d{5})(\d{5})$/, "$1 $2");
export const dayIn = (iso: string): string => new Date(Date.parse(iso) + 330 * 60_000).toISOString().slice(0, 10);
/** A day inside a sentence: "tomorrow", but "Monday 21 December". */
export const midDay = (words: string): string => (/^(Today|Tomorrow|Yesterday)/.test(words) ? words.charAt(0).toLowerCase() + words.slice(1) : words);
/** "Today", "Tomorrow", "Yesterday", else "Monday 21 December". */
export function dayWords(d: string, short = false): string {
  const now = todayIn();
  return d === now ? "Today" : d === addDays(now, 1) ? "Tomorrow" : d === addDays(now, -1) ? "Yesterday" : kitDay(d, short);
}
/** A long address may break before its @ when the words are large. Only for looking at, never for sending. */
export const breaks = (email: string): string => email.replace("@", "\u200b@");
