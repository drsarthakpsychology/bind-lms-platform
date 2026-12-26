import type { TodayCard, TodayKind, TodayLaterChoice } from "@/lib/app-api/contract-today";
import { addDays, instant, localDate } from "@/lib/clinic/time";

/**
 * The order of Kavya's Today (docs/plans-next/today.md, "Order rules") and Later. Pure.
 * Times are India time, on a server that runs on UTC.
 */
const DAY = 86_400_000;
const HOUR = 3_600_000;
export const EVENING = "18:00";
export const TOMORROW = "11:00";
/** A call shows this long before it begins. */
export const CALL_SOON_MS = 30 * 60_000;
/** Waiting this long lifts a card to this place. */
const LIFTS = [{ days: 7, place: 5 }, { days: 3, place: 7 }] as const;

const PLACE: Record<Exclude<TodayKind, "leave" | "dayChange" | "online" | "freeSeat" | "cancelledOpd">, number> = { sessionStart: 1, concern: 2, call: 4, callAfter: 4, paper: 7, opdDay: 8, needsDay: 9, doubtReport: 11, leftEarly: 12, letter: 13, task: 14, written: 14, emails: 15, deletion: 16 };

/** `day`: the day a leave, day change, online request, free seat or cancelled OPD is about. */
export function placeOf(kind: TodayKind, day: string | null, since: string | null, now: number): number {
  let place: number;
  if (kind === "leave" || kind === "dayChange" || kind === "online") {
    const today = localDate(now);
    place = day === today ? 3 : day === addDays(today, 1) ? 5 : 10;
  } else if (kind === "freeSeat") place = day && day <= addDays(localDate(now), 3) ? 6 : 10;
  else if (kind === "cancelledOpd") place = day && day <= addDays(localDate(now), 1) ? 5 : 9;
  else place = PLACE[kind];
  const age = since ? now - Date.parse(since) : 0;
  for (const l of LIFTS) if (age >= l.days * DAY) return Math.min(place, l.place);
  return place;
}

/** By place; in it what he asked back for now, then by its own date (requests, letters), then oldest first. Papers of one OPD day stay together. */
export function inOrder(cards: readonly TodayCard[]): TodayCard[] {
  const late = "9999";
  const since = (c: TodayCard) => c.since ?? (c.kind === "needsDay" ? (c.about.dates[0] ?? late) : late);
  const dayOf = (c: TodayCard) => (c.kind === "paper" ? `${c.place}|${c.about.sessionId ?? `${c.batch?.id}|${c.about.date}`}` : null);
  const oldest = new Map<string, string>();
  for (const c of cards) {
    const d = dayOf(c);
    if (d && !c.back && (oldest.get(d) ?? late) > since(c)) oldest.set(d, since(c));
  }
  const keyOf = (c: TodayCard): string[] => {
    const d = dayOf(c);
    // A call that comes goes before one that is only to be written down.
    const dated = c.place === 4 || ((c.place === 10 || c.place === 13) && c.kind !== "needsDay") ? (c.by ?? late) : "";
    return [String(c.place).padStart(2, "0"), c.back ? "0" : "1", dated, d && !c.back ? oldest.get(d)! : since(c), d ?? "", since(c), c.key];
  };
  return cards
    .map((c) => ({ c, k: keyOf(c) }))
    .sort((a, b) => {
      for (let i = 0; i < a.k.length; i++) if (a.k[i] !== b.k[i]) return a.k[i]! < b.k[i]! ? -1 : 1;
      return 0;
    })
    .map((x) => x.c);
}

/** When a choice brings a card back, or null when it makes no sense now (this evening, after 6 pm). */
export function laterAt(choice: TodayLaterChoice, now: number): number | null {
  const today = localDate(now);
  if (choice === "hour") return now + HOUR;
  if (choice === "tomorrow") return instant(addDays(today, 1), TOMORROW);
  const at = instant(today, EVENING);
  return at > now ? at : null;
}

/** What Later may offer: never past the card's own last moment, and nothing once that is over. */
export function laterChoices(by: string | null, now: number): { choice: TodayLaterChoice; at: string }[] {
  const last = by ? Date.parse(by) : Infinity;
  return (["hour", "evening", "tomorrow"] as const).flatMap((choice) => {
    const at = laterAt(choice, now);
    return at !== null && at < last ? [{ choice, at: new Date(at).toISOString() }] : [];
  });
}

/**
 * Put off, or back? A card never stays away past its own last moment, whatever was chosen.
 * Two days after it came back the choice is old and the card stands where it always would.
 */
export function laterState(until: string, by: string | null, now: number): { away: true; until: string } | { away: false; back: boolean } {
  const end = Math.min(Date.parse(until), by ? Date.parse(by) : Infinity);
  if (now < end) return { away: true, until: new Date(end).toISOString() };
  return { away: false, back: now - end < 2 * DAY };
}

/** Counts for the sentence on top. */
export function dueToday(cards: readonly Pick<TodayCard, "by">[], now: number): { count: number; first: string; last: string } | null {
  const today = localDate(now);
  const due = cards.flatMap((c) => (c.by && Date.parse(c.by) > now && localDate(Date.parse(c.by)) === today ? [c.by] : [])).sort();
  return due.length ? { count: due.length, first: due[0]!, last: due.at(-1)! } : null;
}
