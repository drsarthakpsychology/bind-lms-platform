/**
 * Dates you cannot come: the pure rules behind the one calendar students use
 * (single days and stretches of days on the same calendar).
 *
 * Two identical copies: src/components/clinic/away-cal.ts (website) and
 * apps/mobile/src/clinic/away-cal.ts (app). A test fails if they differ, so
 * change both. No imports, so the copies can stay the same file.
 *
 * Dates are "YYYY-MM-DD" strings (India dates, as the server sends them).
 */

/** A stretch of days away. `id` is the server's id (a saved stretch); none means new, not saved yet. */
export type AwaySpan = {
  key: string;
  from: string;
  to: string;
  id?: string;
  status?: "approved" | "pending" | "declined";
  /** Saved and can no longer be taken off by the student. */
  fixed?: boolean;
};

/** What a student has marked: single days and stretches. */
export type AwayDraft = { days: string[]; spans: AwaySpan[] };

export type AwayMode = "day" | "span";

const DAY_MS = 86_400_000;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const isDate = (d: unknown): d is string => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);
const ms = (d: string) => Date.parse(`${d}T00:00:00Z`);

export function plusDays(d: string, n: number): string {
  return new Date(ms(d) + n * DAY_MS).toISOString().slice(0, 10);
}

/** Days from `from` to `to`, both counted. */
export const daysIn = (from: string, to: string) => Math.round((ms(to) - ms(from)) / DAY_MS) + 1;

/** 0 Monday to 6 Sunday. */
export const mondayIndex = (d: string) => (new Date(ms(d)).getUTCDay() + 6) % 7;

/** "3 Jan" */
export function dayWords(d: string): string {
  return `${Number(d.slice(8, 10))} ${MONTHS_SHORT[Number(d.slice(5, 7)) - 1]}`;
}

/** "25 to 31 Jan", "28 Jan to 3 Feb", or "3 Jan" for one day. */
export function spanWords(from: string, to: string): string {
  if (from === to) return dayWords(from);
  if (from.slice(0, 7) === to.slice(0, 7)) return `${Number(from.slice(8, 10))} to ${dayWords(to)}`;
  return `${dayWords(from)} to ${dayWords(to)}`;
}

/** "8 days away", "1 day away", "No days marked yet" */
export function countWords(n: number): string {
  return n === 0 ? "No days marked yet" : `${n} ${n === 1 ? "day" : "days"} away`;
}

export type CalMonth = { key: string; title: string; weeks: (string | null)[][] };

/** The months from `from` to `to`, each as Monday-first weeks of 7 cells (null = blank). At most 13 months. */
export function calMonths(from: string, to: string): CalMonth[] {
  if (!isDate(from) || !isDate(to) || to < from) return [];
  const out: CalMonth[] = [];
  let first = `${from.slice(0, 7)}-01`;
  for (let n = 0; n < 13 && first <= to; n++) {
    const y = Number(first.slice(0, 4));
    const m = Number(first.slice(5, 7));
    const cells: (string | null)[] = Array.from({ length: mondayIndex(first) }, () => null);
    for (let d = first; d.slice(0, 7) === first.slice(0, 7); d = plusDays(d, 1)) cells.push(d);
    while (cells.length % 7) cells.push(null);
    const weeks: (string | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    out.push({ key: first.slice(0, 7), title: `${MONTHS[m - 1]} ${y}`, weeks });
    first = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
  }
  return out;
}

/** The stretches that show on the calendar (a declined one is only in the list). */
const live = (s: AwaySpan) => s.status !== "declined";

/** The stretch a date falls in, if any. */
export function spanAt(draft: AwayDraft, d: string): AwaySpan | null {
  return draft.spans.find((s) => live(s) && d >= s.from && d <= s.to) ?? null;
}

/** Where a date sits in a stretch, to draw one joined band: start, middle, end, or alone (a one-day stretch). */
export function bandAt(draft: AwayDraft, d: string): "start" | "mid" | "end" | "one" | null {
  const s = spanAt(draft, d);
  if (!s) return null;
  if (s.from === s.to) return "one";
  return d === s.from ? "start" : d === s.to ? "end" : "mid";
}

/** Every OPD date marked away (single days and the OPD dates inside stretches), sorted, each once. */
export function awayDates(draft: AwayDraft, open: readonly string[]): string[] {
  const set = new Set(draft.days.filter((d) => open.includes(d)));
  for (const s of draft.spans) if (live(s)) for (const d of open) if (d >= s.from && d <= s.to) set.add(d);
  return [...set].sort();
}

/** Toggle one day. A day inside a stretch is left alone (the stretch comes off from the list). */
export function toggleDay(draft: AwayDraft, d: string): { draft: AwayDraft; inSpan?: AwaySpan } {
  const s = spanAt(draft, d);
  if (s) return { draft, inSpan: s };
  const days = draft.days.includes(d) ? draft.days.filter((x) => x !== d) : [...draft.days, d].sort();
  return { draft: { ...draft, days } };
}

/**
 * The second tap of a stretch. `first` is the first day tapped. Single days
 * inside the stretch fold into it, and a new (not saved) stretch it touches or
 * overlaps joins it. A stretch that would overlap a saved one is refused.
 */
export function addSpan(draft: AwayDraft, first: string, last: string, key: string): { draft: AwayDraft; clash?: AwaySpan } {
  let from = first < last ? first : last;
  let to = first < last ? last : first;
  const clash = draft.spans.find((s) => s.id && live(s) && s.from <= to && s.to >= from);
  if (clash) return { draft, clash };
  const keep: AwaySpan[] = [];
  for (const s of draft.spans) {
    if (!s.id && s.from <= plusDays(to, 1) && s.to >= plusDays(from, -1)) {
      if (s.from < from) from = s.from;
      if (s.to > to) to = s.to;
    } else keep.push(s);
  }
  const span: AwaySpan = { key, from, to };
  return { draft: { days: draft.days.filter((d) => d < from || d > to), spans: [...keep, span].sort((a, b) => (a.from < b.from ? -1 : 1)) } };
}

/** Take a single day or a stretch off (by its list key). */
export function removeMark(draft: AwayDraft, key: string): AwayDraft {
  if (key.startsWith("day:")) return { ...draft, days: draft.days.filter((d) => d !== key.slice(4)) };
  return { ...draft, spans: draft.spans.filter((s) => s.key !== key) };
}

export type AwayItem = { key: string; words: string; from: string; status?: AwaySpan["status"]; removable: boolean; span: boolean };

/** The list under the calendar: every single day and stretch, earliest first. */
export function awayItems(draft: AwayDraft): AwayItem[] {
  const items: AwayItem[] = [
    ...draft.days.map((d) => ({ key: `day:${d}`, words: dayWords(d), from: d, removable: true, span: false })),
    ...draft.spans.map((s) => ({ key: s.key, words: spanWords(s.from, s.to), from: s.from, status: s.status, removable: !s.fixed, span: true })),
  ];
  return items.sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0));
}

/** The draft as the form starts: saved single days, and saved stretches (those past changing are fixed). */
export function draftFrom(days: readonly string[], ranges: readonly { id: string; from: string; to: string; status: "approved" | "pending" | "declined" }[] = [], canTakeOff: (r: { id: string; from: string; to: string; status: "approved" | "pending" | "declined" }) => boolean = () => true): AwayDraft {
  return {
    days: [...days].filter(isDate).sort(),
    spans: ranges.map((r) => ({ key: `range:${r.id}`, id: r.id, from: r.from, to: r.to, status: r.status, fixed: !canTakeOff(r) })).sort((a, b) => (a.from < b.from ? -1 : 1)),
  };
}

/** Everything as single days (for a form that only saves single days). */
export function asDays(draft: AwayDraft, open: readonly string[]): string[] {
  return awayDates(draft, open);
}

/**
 * What Save sends for a form that saves stretches on their own: the single
 * days, the new stretches to add, and the saved stretches taken off.
 */
export function savePlan(start: AwayDraft, draft: AwayDraft): { days: string[]; add: { from: string; to: string }[]; remove: string[] } {
  const now = new Set(draft.spans.map((s) => s.id).filter(Boolean));
  return {
    days: [...draft.days].sort(),
    add: draft.spans.filter((s) => !s.id).map((s) => ({ from: s.from, to: s.to })),
    remove: start.spans.filter((s) => s.id && !now.has(s.id)).map((s) => s.id!),
  };
}

/** True when the draft differs from where it started. */
export function draftChanged(start: AwayDraft, draft: AwayDraft): boolean {
  const p = savePlan(start, draft);
  return p.add.length > 0 || p.remove.length > 0 || p.days.join() !== [...start.days].sort().join();
}

export const AWAY_WORDS = {
  title: "Dates you cannot come",
  help: "Tap the days you cannot come. Tap again to undo.",
  modeDay: "One day at a time",
  modeSpan: "Several days in a row",
  spanFirst: "Tap the first day you are away.",
  spanLast: "Now tap the last day.",
  inSpan: (words: string) => `This day is in ${words}. Remove that below to change it.`,
  clash: (words: string) => `That overlaps ${words}, already saved. Remove it below first.`,
  limit: (max: number) => `You can mark up to ${max} days. Remove some to add more.`,
  none: "No OPD dates to mark yet.",
  remove: (words: string) => `Remove ${words}`,
  prev: "Previous month",
  next: "Next month",
  today: "today",
  pending: "Waiting for the admin's OK",
  declined: "Not approved",
  /** How a picked day and an open day read to a screen reader. */
  marked: "away",
  unmarked: "can come",
};

/** The words the calendar shows; a screen that reuses it for something else passes its own. */
export type CalWords = Pick<typeof AWAY_WORDS, "help" | "spanFirst" | "spanLast" | "none" | "marked" | "unmarked"> & { inSpan: (words: string) => string };

/* ------------------------------------------------ ask for leave */

/**
 * Ask for leave on the same calendar: only days with an upcoming session of
 * this student can be tapped; a picked day picks every session on it. The
 * server counts one leave per session (sessionIds), so the count line counts
 * sessions too.
 */
export type LeaveSessionLite = { id: string; date: string; start?: string };

export const LEAVE_WORDS: CalWords & { label: string; noneYet: string } = {
  label: "Days you will miss",
  help: "Tap the days you will miss. Tap again to undo.",
  spanFirst: "Tap the first day you will miss.",
  spanLast: "Now tap the last day.",
  none: "No upcoming sessions to ask leave for.",
  marked: "picked",
  unmarked: "not picked",
  inSpan: (words: string) => `This day is in ${words}. Remove that below to change it.`,
  noneYet: "No days picked yet.",
};

/** The days that have a session to ask leave for: sorted, each once. */
export function leaveOpenDays(sessions: readonly LeaveSessionLite[]): string[] {
  return [...new Set(sessions.map((s) => s.date).filter(isDate))].sort();
}

/** The session ids on the picked days (single days and stretches), earliest first. This is what is sent. */
export function leavePickedIds(draft: AwayDraft, sessions: readonly LeaveSessionLite[]): string[] {
  const days = new Set(awayDates(draft, leaveOpenDays(sessions)));
  return sessions
    .filter((s) => days.has(s.date))
    .sort((a, b) => (a.date === b.date ? (a.start ?? "").localeCompare(b.start ?? "") : a.date < b.date ? -1 : 1))
    .map((s) => s.id);
}

/** "1 leave", "3 leaves", "no leaves" */
export function leavesWords(n: number): string {
  return n <= 0 ? "no leaves" : `${n} ${n === 1 ? "leave" : "leaves"}`;
}

/** "This uses 3 leaves. You have 5 left." Nothing while no day is picked. */
export function leaveCountLine(uses: number, left: number): string | null {
  if (uses <= 0) return null;
  return `This uses ${leavesWords(uses)}. You have ${Math.max(0, left)} left.`;
}

/** Asking for more than is left: still allowed, and an approved leave never cuts attendance. */
export function leaveOverLine(uses: number, left: number): string | null {
  if (uses <= 0 || uses <= left) return null;
  const l = Math.max(0, left);
  return `You have ${leavesWords(l)} left. You can still ask. If the admin approves, your attendance is not cut.`;
}

/** The small line under a picked day or stretch: how many days, and sessions when a day has more than one. */
export function leaveItemNote(item: { from: string; span: boolean; words?: string }, draft: AwayDraft, sessions: readonly LeaveSessionLite[]): string | null {
  const span = item.span ? draft.spans.find((s) => s.from === item.from && s.status !== "declined") : null;
  const to = span ? span.to : item.from;
  const inside = sessions.filter((s) => s.date >= item.from && s.date <= to);
  const days = new Set(inside.map((s) => s.date)).size;
  const n = inside.length;
  if (span) return n === days ? `${days} ${days === 1 ? "day" : "days"}` : `${days} ${days === 1 ? "day" : "days"}, ${n} sessions`;
  return n > 1 ? `${n} sessions` : null;
}

/**
 * The OPD form (owner, 21 Dec 2026), the same on the website and in the app,
 * all on one page in this order: the dates you cannot come (or "I can come
 * on all OPD days", one of the two is needed), then morning or evening, then
 * Save. Save stays off with one plain line saying what is missing.
 */
export const FORM_WORDS = {
  allDays: "I can come on all OPD days",
  allDaysBusy: "Unmark your dates to tick this.",
  needAway: "Mark the dates you cannot come, or tick I can come on all OPD days.",
  needTime: "Choose morning or evening.",
  time: "Morning or evening?",
  change: "You can change this until the last day the admin set.",
  locked: "Ask the admin to change it.",
  lockedTitle: "Your answers",
  noAway: "You can come on all OPD days.",
  notYet: "Your OPD dates are not set yet. This form opens once they are.",
  problem: "Problem filling this? Tell the admin",
  problemSubject: "OPD form problem",
  problemLabel: "What went wrong?",
  problemSend: "Send to the admin",
  problemShort: "Write a few words about the problem.",
  problemSent: "Sent. The admin replies in Doubts.",
};

/** What still stops Save, as plain lines (empty: Save can go). */
export function formGaps(f: { marked: number; allDays: boolean; shift: string | null; askAway: boolean; askTime: boolean }): string[] {
  const out: string[] = [];
  if (f.askAway && f.marked === 0 && !f.allDays) out.push(FORM_WORDS.needAway);
  if (f.askTime && !f.shift) out.push(FORM_WORDS.needTime);
  return out;
}

/** The tick starts on for a student who saved before with no dates away (they said they can come on all days). */
export const startAllDays = (saved: boolean, draft: AwayDraft) => saved && draft.days.length === 0 && draft.spans.length === 0;

/** How many marks the draft has (single days and stretches). */
export const marksIn = (draft: AwayDraft) => draft.days.length + draft.spans.length;
