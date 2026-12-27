import "server-only";
import { addDays, localDate, weekday } from "@/lib/clinic/time";
import { clockWords, WEEKDAYS } from "@/lib/calls/words";
import { createAdminClient } from "@/lib/supabase/server";
import { readSetting, SETTING, type SettingsDb } from "./app-settings";
import { REPLY_HOURS_FIRST } from "@/lib/site-facts/hours";

/** The line under what a student wrote to us. On a day off (Calls, days off) it says when Kavya is back. */
export const REPLY_HOURS = REPLY_HOURS_FIRST;

const short = (t: string) => clockWords(t).replace(/ (am|pm)$/, "");

/** Pure. A Sunday counts as free only when calls are taken on Sundays. */
export function replyLineOf(today: string, daysOff: ReadonlySet<string>, hours: { from: string; to: string }, sundays: boolean): string {
  if (!daysOff.has(today)) return `Sent. Kavya replies between ${short(hours.from)} and ${short(hours.to)}, sometimes later.`;
  let back = addDays(today, 1);
  for (let i = 0; i < 120 && (daysOff.has(back) || (weekday(back) === 0 && !sundays)); i++) back = addDays(back, 1);
  const days = Math.round((Date.parse(back) - Date.parse(today)) / 86_400_000);
  const when = days === 1 ? "tomorrow" : days < 7 ? `on ${WEEKDAYS[weekday(back)]}` : `on ${new Date(`${back}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })}`;
  return `Kavya is away and is back ${when}.`;
}

let kept: { at: number; line: string } | null = null;
export async function replyLine(now: number, db: SettingsDb = createAdminClient() as SettingsDb): Promise<string> {
  if (process.env.NODE_ENV !== "test" && kept && now - kept.at < 60_000) return kept.line;
  const today = localDate(now);
  const v = await readSetting(SETTING.hours).catch(() => ({}) as Record<string, unknown>);
  const hours = { from: typeof v.from === "string" ? v.from : REPLY_HOURS.from, to: typeof v.to === "string" ? v.to : REPLY_HOURS.to };
  let off = new Set<string>();
  let sundays = false;
  try {
    const [d, h] = await Promise.all([db.from("call_days_off").select("date").gte("date", today), db.from("call_hours").select("weekday").eq("weekday", 0).limit(1)]);
    off = new Set(((d.data ?? []) as { date: string }[]).map((r) => r.date));
    sundays = Boolean((h.data ?? []).length);
  } catch {
    // Before the calls step there are no days off.
  }
  const line = replyLineOf(today, off, hours, sundays);
  kept = { at: now, line };
  return line;
}
