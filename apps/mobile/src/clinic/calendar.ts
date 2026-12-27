/**
 * The quick-access session calendar (admin, website and app): the month grid,
 * what each day holds, the day it opens on, the keys that move around it, and
 * the edit and undo patches. Pure date math on "YYYY-MM-DD" strings, which are
 * always India dates (the server's `today`, src/lib/clinic/time.ts), so the
 * device's own time zone never moves a day.
 *
 * A copy of the website's src/lib/clinic/calendar.ts: keep the two the
 * same (a test compares them).
 */
import { rangeWords } from "@/lib/times";

const DAY_MS = 86_400_000;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

const ms = (date: string) => Date.parse(`${date}T00:00:00Z`);
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
export const plusDays = (date: string, n: number): string => iso(ms(date) + n * DAY_MS);
/** 0 Sunday .. 6 Saturday. */
export const weekdayOf = (date: string): number => new Date(ms(date)).getUTCDay();

/** "2026-12" for "2026-12-20". */
export const monthOf = (date: string): string => date.slice(0, 7);

/** "2027-01" for addMonths("2026-12", 1). */
export function addMonths(month: string, n: number): string {
  const [y = 1970, m = 1] = month.split("-").map(Number);
  const i = y * 12 + (m - 1) + n;
  return `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`;
}

/** Days in a month: 28 to 31. */
export function daysInMonth(month: string): number {
  return new Date(Date.parse(`${addMonths(month, 1)}-01T00:00:00Z`) - DAY_MS).getUTCDate();
}

/** "December 2026". */
export function monthLabel(month: string): string {
  const [y, m = 1] = month.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

/** "Sunday 20 December". */
export function dayLabel(date: string): string {
  const [, m = 1, d = 1] = date.split("-").map(Number);
  return `${WEEKDAY_NAMES[weekdayOf(date)]} ${d} ${MONTHS[m - 1]}`;
}

/**
 * The month as whole weeks, Monday first: from the Monday on or before the 1st
 * to the Sunday on or after the last day (4 to 6 rows).
 */
export function monthGrid(month: string): { month: string; from: string; to: string; weeks: string[][] } {
  const first = `${month}-01`;
  const last = `${month}-${String(daysInMonth(month)).padStart(2, "0")}`;
  const from = plusDays(first, -((weekdayOf(first) + 6) % 7));
  const to = plusDays(last, (7 - weekdayOf(last)) % 7);
  const weeks: string[][] = [];
  for (let d = from; d <= to; d = plusDays(d, 7)) weeks.push(Array.from({ length: 7 }, (_, i) => plusDays(d, i)));
  return { month, from, to, weeks };
}

/** The fields of a session the calendar reads. */
/** `status`: "cancelled" counts as cancelled; anything else ("scheduled", the app's "moved") is on. */
export type CalSession = { id: string; date: string; start: string; end: string; status: string; kind: string; onlineLink?: string | null; /** The app's name for onlineLink. */ link?: string | null; place?: string | null; cohortIds?: string[] };

/** What one day holds: sessions that are on, cancelled ones, how many are online. */
export type DaySummary<S extends CalSession = CalSession> = { date: string; on: number; cancelled: number; online: number; inPerson: number; sessions: S[] };

const isOnline = (s: CalSession) => s.kind === "online_class" || (!!(s.onlineLink ?? s.link) && !s.place);

/** Sessions by day, each day's in start order. */
export function summarise<S extends CalSession>(sessions: readonly S[]): Map<string, DaySummary<S>> {
  const out = new Map<string, DaySummary<S>>();
  for (const s of [...sessions].sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))) {
    const d: DaySummary<S> = out.get(s.date) ?? { date: s.date, on: 0, cancelled: 0, online: 0, inPerson: 0, sessions: [] };
    d.sessions.push(s);
    if (s.status === "cancelled") d.cancelled += 1;
    else {
      d.on += 1;
      if (isOnline(s)) d.online += 1;
      else d.inPerson += 1;
    }
    out.set(s.date, d);
  }
  return out;
}

/** "Sunday 20 December, today, 2 sessions, 1 online, 1 cancelled" (what a screen reader says on a day). */
export function dayA11y(date: string, today: string, d: Pick<DaySummary, "on" | "cancelled" | "online"> | undefined): string {
  const parts = [dayLabel(date)];
  if (date === today) parts.push("today");
  if (!d || (!d.on && !d.cancelled)) parts.push("no sessions");
  else {
    if (d.on) parts.push(d.on === 1 ? "1 session" : `${d.on} sessions`);
    if (d.online) parts.push(`${d.online} online`);
    if (d.cancelled) parts.push(`${d.cancelled} cancelled`);
  }
  return parts.join(", ");
}

/**
 * The day the calendar opens on: today when it has a session that is on,
 * else the next day that has one, else today. Never a random day.
 * `days`: dates with sessions that are on, any order.
 */
export function openingDay(today: string, days: readonly string[]): string {
  const next = [...days].filter((d) => d >= today).sort()[0];
  return next ?? today;
}

/**
 * Moving around the month with the keys, as a grid of days does: arrows a
 * day or a week, Home and End the week's Monday and Sunday, Page Up and Page
 * Down a month (the same day, or the month's last day). Null: not a key it uses.
 */
export function keyMove(date: string, key: string): string | null {
  switch (key) {
    case "ArrowLeft":
      return plusDays(date, -1);
    case "ArrowRight":
      return plusDays(date, 1);
    case "ArrowUp":
      return plusDays(date, -7);
    case "ArrowDown":
      return plusDays(date, 7);
    case "Home":
      return plusDays(date, -((weekdayOf(date) + 6) % 7));
    case "End":
      return plusDays(date, (7 - weekdayOf(date)) % 7);
    case "PageUp":
    case "PageDown": {
      const m = addMonths(monthOf(date), key === "PageUp" ? -1 : 1);
      const day = Math.min(Number(date.slice(8, 10)), daysInMonth(m));
      return `${m}-${String(day).padStart(2, "0")}`;
    }
    default:
      return null;
  }
}

/* ------------------------------------------------------------ edit and undo */

/** The session as the Edit form holds it. */
export type EditDraft = { title: string; date: string; start: string; end: string; kind: string; place: string; onlineLink: string; cohortIds: string[]; compulsory: boolean };
/** What Edit sends: only the fields that changed. */
export type EditPatch = Partial<{ title: string; date: string; start: string; end: string; kind: string; place: string | null; onlineLink: string | null; cohortIds: string[]; compulsory: boolean }>;

type Editable = { title: string; date: string; start: string; end: string; kind: string; place: string | null; onlineLink: string | null; cohortIds: string[]; compulsory: boolean };

const hm = (t: string) => t.slice(0, 5);
const sameSet = (a: readonly string[], b: readonly string[]) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

/** The form filled from a session. */
export function draftOf(s: Editable): EditDraft {
  return { title: s.title, date: s.date, start: hm(s.start), end: hm(s.end), kind: s.kind, place: s.place ?? "", onlineLink: s.onlineLink ?? "", cohortIds: [...s.cohortIds], compulsory: s.compulsory };
}

/** An error line that says what to do, or null when the form can be saved. */
export function checkEdit(d: EditDraft): string | null {
  if (!d.title.trim()) return "Give the session a name.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) return "Pick the date.";
  if (!/^\d{2}:\d{2}$/.test(d.start) || !/^\d{2}:\d{2}$/.test(d.end)) return "Pick the start and end times.";
  if (d.end <= d.start) return "Make the end time later than the start time.";
  if (!d.cohortIds.length) return "Pick at least one cohort.";
  if (d.onlineLink.trim() && !/^https?:\/\//i.test(d.onlineLink.trim())) return "Start the online link with https://";
  return null;
}

/** Only what changed between the session and the form (empty: nothing to save). */
export function editPatch(before: Editable, d: EditDraft): EditPatch {
  const p: EditPatch = {};
  if (d.title.trim() !== before.title) p.title = d.title.trim();
  if (d.date !== before.date) p.date = d.date;
  if (d.start !== hm(before.start)) p.start = d.start;
  if (d.end !== hm(before.end)) p.end = d.end;
  if (d.kind !== before.kind) p.kind = d.kind;
  if ((d.place.trim() || null) !== (before.place ?? null)) p.place = d.place.trim() || null;
  if ((d.onlineLink.trim() || null) !== (before.onlineLink ?? null)) p.onlineLink = d.onlineLink.trim() || null;
  if (!sameSet(d.cohortIds, before.cohortIds)) p.cohortIds = [...d.cohortIds];
  if (d.compulsory !== before.compulsory) p.compulsory = d.compulsory;
  return p;
}

/** Undo: the same fields, back to how they were before the edit. */
export function undoPatch(before: Editable, done: EditPatch): EditPatch {
  const p: EditPatch = {};
  for (const k of Object.keys(done) as (keyof EditPatch)[]) {
    if (k === "start" || k === "end") p[k] = hm(before[k]);
    else if (k === "cohortIds") p.cohortIds = [...before.cohortIds];
    else (p as Record<string, unknown>)[k] = before[k];
  }
  return p;
}

/** "Moved to Tue 22 Dec, 10:00 to 12:00" or "Saved": the line after an edit. */
export function editedLine(p: EditPatch, after: { date: string; start: string; end: string }): string {
  if (p.date || p.start || p.end) return `Moved to ${dayLabel(after.date)}, ${rangeWords(after.start, after.end)}.`;
  return "Saved.";
}

/** ", Cohort 1 and Cohort 2" when a session belongs to two or more cohorts; "" otherwise. */
export const cohortWords = (s: { cohortIds: readonly string[] }, cohorts: readonly { id: string; name: string }[]): string => {
  if (s.cohortIds.length < 2) return "";
  const names = s.cohortIds.map((id) => cohorts.find((c) => c.id === id)?.name).filter(Boolean) as string[];
  return names.length ? `, ${names.slice(0, -1).join(", ")}${names.length > 1 ? " and " : ""}${names[names.length - 1]}` : "";
};
