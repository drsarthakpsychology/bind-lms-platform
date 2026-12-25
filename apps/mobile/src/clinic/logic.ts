/**
 * Plain helpers for the schedule, attendance, leave and OPD screens: words for
 * times and kinds, India-time dates, the scanned code, the code window, and
 * the lines students read. No React here, so it is all tested directly.
 */
import { ApiFailure } from "@/api/errors";
import type { AttendState, Batch, ClinicSession, LeaveStatus, OpdVisitStatus, RosterState, SessionKind, Weekday } from "./contract";
import { WEEKDAYS } from "./contract";

const IST_MS = 5.5 * 3600_000;

/** An instant as India date and "HH:MM". */
export function istParts(at: number): { date: string; time: string } {
  const s = new Date(at + IST_MS).toISOString();
  return { date: s.slice(0, 10), time: s.slice(11, 16) };
}

/** The instant of an India date and "HH:MM". */
export function istInstant(date: string, time: string): number {
  const [h, m] = time.split(":").map(Number);
  return Date.parse(`${date}T00:00:00Z`) + ((h ?? 0) * 60 + (m ?? 0)) * 60_000 - IST_MS;
}

/** Today in India time, "YYYY-MM-DD". */
export function todayIST(now = Date.now()): string {
  return new Date(now + IST_MS).toISOString().slice(0, 10);
}

/* ------------------------------------------------- India time, one rule */
/*
 * The one date and time rule for the app: days and clock times are India's.
 * "Today", "Yesterday", dates, clinic hours and scan times are all India time.
 * On a phone that is not on India time, clock times carry the words
 * "India time" (`inIndia`), and the session sheet also shows the student's own
 * time (`localRange`). On a phone in India nothing extra is shown. The
 * greeting alone follows the phone's clock: it is about the student's morning.
 */

export const INDIA_OFFSET_MIN = 330;
export const INDIA_TIME = "India time";

let offsetForTest: number | null = null;
/** Tests only: pretend the phone is this many minutes ahead of UTC (null = the real phone). */
export function setPhoneOffsetForTest(minutes: number | null): void {
  offsetForTest = minutes;
}

/** Minutes the phone's clock is ahead of UTC at that moment (India: 330, Dubai: 240, New York: -300). */
export function phoneOffset(at = Date.now()): number {
  if (offsetForTest !== null) return offsetForTest;
  const o = -new Date(at).getTimezoneOffset();
  return Number.isFinite(o) ? o : INDIA_OFFSET_MIN;
}

/** Is the phone set to a time other than India's? */
export const phoneAbroad = (at = Date.now()): boolean => phoneOffset(at) !== INDIA_OFFSET_MIN;

/** A clock time with "India time" after it on a phone abroad; unchanged in India. */
export function inIndia(text: string, at = Date.now()): string {
  return text && phoneAbroad(at) ? `${text} ${INDIA_TIME}` : text;
}

/** An India date and time as the phone's own "YYYY-MM-DD" and "HH:MM". */
function toPhone(date: string, time: string): { date: string; time: string } | null {
  const x = /^(\d{1,2}):(\d{2})/.exec(time ?? "");
  const t = Date.parse(`${date}T00:00:00Z`);
  if (!x || !Number.isFinite(t)) return null;
  const utc = t + (Number(x[1]) * 60 + Number(x[2])) * 60_000 - IST_MS;
  const d = new Date(utc + phoneOffset(utc) * 60_000).toISOString();
  return { date: d.slice(0, 10), time: d.slice(11, 16) };
}

/**
 * A session's hours in the student's own time, for a phone abroad: "11:30 pm to 2:30 am",
 * with the phone's day first when it is not the India day ("Sun 15 Dec, 6:30 to 9:30 am").
 * Null on a phone in India, or when the times cannot be read.
 */
export function localRange(date: string, start: string, end: string): string | null {
  const a = toPhone(date, start);
  const b = toPhone(date, end);
  if (!a || !b || !phoneAbroad(Date.parse(`${date}T12:00:00Z`))) return null;
  const range = rangeLabel(a.time, b.time);
  return a.date === date ? range : `${dateLabel(a.date)}, ${range}`;
}

/** "16 November 2026" for a "YYYY-MM-DD" day. */
export function longDate(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  return y && m && d ? `${d} ${MONTHS[m - 1] ?? ""} ${y}` : day;
}

/** "12 Nov" for a "YYYY-MM-DD" day. */
export function shortDate(day: string): string {
  const [, m, d] = day.split("-").map(Number);
  return m && d ? `${d} ${(MONTHS[m - 1] ?? "").slice(0, 3)}` : day;
}

/** The India day an ISO moment falls on, "YYYY-MM-DD", or "" when it cannot be read. */
export function indiaDayOf(iso: string | null | undefined): string {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isFinite(t) ? todayIST(t) : "";
}

/** Whole India days from `day` to `today` (0 = same day, 1 = yesterday). */
export function daysBetween(day: string, today: string): number {
  return Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${day}T00:00:00Z`)) / 86400_000);
}

/** A date moved by whole days ("2026-11-16" + 1 = "2026-11-17"). */
export function addDays(date: string, days: number): string {
  const t = Date.parse(`${date}T00:00:00Z`);
  if (!Number.isFinite(t)) return date;
  return new Date(t + days * 86400_000).toISOString().slice(0, 10);
}

/** The weekday of a date. */
export function weekdayOf(date: string): Weekday {
  const d = new Date(`${date}T00:00:00Z`).getUTCDay();
  return WEEKDAYS[(d + 6) % 7] ?? "mon";
}

/** Monday of the week the date is in. */
export function mondayOf(date: string): string {
  return addDays(date, -WEEKDAYS.indexOf(weekdayOf(date)));
}

/** The seven dates of the week starting `monday`. */
export function weekDates(monday: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

const DAY_SHORT: Record<Weekday, string> = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" };
const DAY_LONG: Record<Weekday, string> = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export const dayShort = (w: Weekday) => DAY_SHORT[w];
export const dayLong = (w: Weekday) => DAY_LONG[w];

/** "Mon 16 Nov", or "Monday 16 November" when long. */
export function dateLabel(date: string, long = false): string {
  const [, m, d] = date.split("-").map(Number);
  if (!m || !d) return date;
  const month = MONTHS[m - 1] ?? "";
  const w = weekdayOf(date);
  return long ? `${DAY_LONG[w]} ${d} ${month}` : `${DAY_SHORT[w]} ${d} ${month.slice(0, 3)}`;
}

/** "Today", "Tomorrow", "Yesterday" or the short date. */
export function relDay(date: string, today: string): string {
  if (date === today) return "Today";
  if (date === addDays(today, 1)) return "Tomorrow";
  if (date === addDays(today, -1)) return "Yesterday";
  return dateLabel(date);
}

function parts(t: string): { h: number; m: number } | null {
  const x = /^(\d{1,2}):(\d{2})/.exec(t ?? "");
  if (!x) return null;
  return { h: Number(x[1]), m: Number(x[2]) };
}

/** Minutes after midnight, or NaN. */
export function minutesOf(t: string): number {
  const p = parts(t);
  return p ? p.h * 60 + p.m : NaN;
}

/** "17:00" is "5 pm", "08:30" is "8:30 am", "12:00" is "12 noon". */
export function timeLabel(t: string, withHalf = true): string {
  const p = parts(t);
  if (!p) return t;
  if (p.h === 12 && p.m === 0) return "12 noon";
  const h12 = p.h % 12 === 0 ? 12 : p.h % 12;
  const half = p.h < 12 ? "am" : "pm";
  const mm = p.m ? `:${String(p.m).padStart(2, "0")}` : "";
  return withHalf ? `${h12}${mm} ${half}` : `${h12}${mm}`;
}

/** "5 to 8 pm" when both are in the same half of the day, else "10 am to 1 pm". */
export function rangeLabel(start: string, end: string): string {
  const a = parts(start);
  const b = parts(end);
  if (!a || !b) return `${start} to ${end}`;
  const sameHalf = a.h < 12 === b.h < 12 && !(a.h === 12 && a.m === 0) && !(b.h === 12 && b.m === 0);
  return sameHalf ? `${timeLabel(start, false)} to ${timeLabel(end)}` : `${timeLabel(start)} to ${timeLabel(end)}`;
}

export const BATCH_NAME: Record<Batch, string> = { morning: "Morning", evening: "Evening" };

/** "Today is your OPD day, evening 5 to 8" (on a phone abroad, "evening 5 to 8 pm India time"). */
export function opdLine(opd: { batch: Batch; start: string; end: string }): string {
  const hours = rangeLabel(opd.start, opd.end);
  return `Today is your OPD day, ${opd.batch} ${phoneAbroad() ? inIndia(hours) : hours.replace(/ (am|pm)$/, "")}`;
}

export const KIND_NAME: Record<SessionKind, string> = {
  opd_morning: "OPD morning",
  opd_evening: "OPD evening",
  class: "Class",
  online_class: "Online class",
  early_class: "Early class",
  other: "Session",
};
export const KINDS: SessionKind[] = ["class", "online_class", "early_class", "opd_morning", "opd_evening", "other"];
export const isOpd = (k: SessionKind) => k === "opd_morning" || k === "opd_evening";

/** What a session shows as its title: the admin's title, or the kind. */
export function sessionTitle(s: Pick<ClinicSession, "title" | "kind">): string {
  return s.title?.trim() || KIND_NAME[s.kind] || "Session";
}

/** One line under a session's title: time and place, or "Online". "India time" on a phone abroad. */
export function sessionMeta(s: Pick<ClinicSession, "start" | "end" | "place" | "link" | "kind">): string {
  const where = s.place || (s.link || s.kind === "online_class" ? "Online" : "");
  const when = inIndia(rangeLabel(s.start, s.end));
  return where ? `${when} · ${where}` : when;
}

/** A clock time from an ISO moment, in India time ("5:04 pm"). */
export function clockOf(iso: string | null | undefined): string {
  if (!iso) return "";
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "";
  const d = new Date(t + IST_MS);
  return timeLabel(`${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`);
}

/** Online attendance on a student's session (docs/app/ONLINE_ATTENDANCE.md), as the server says it. */
export type OnlineMark = { online?: boolean; onlineHeld?: boolean; /** An OPD day the admin has not marked yet. */ notMarked?: boolean; /** Its case PDF is with the admin. */ casesSent?: boolean } | null | undefined;

/** "Present, online" (watched the recording, full present) or "Online" (given, counted once the class is over; never "waiting", which reads like a request not yet decided); null otherwise. */
export function onlineWord(s: AttendState, o?: OnlineMark): string | null {
  if (o?.online && s === "done") return "Present, online";
  if (o?.onlineHeld && (s === "upcoming" || s === "open" || s === "missed")) return "Online";
  return null;
}

/** OPD attendance is marked by the admin only: it is never scanned (the website's rule in src/lib/clinic/scannable.ts). */
export const isOpdKind = (kind: string): boolean => kind === "opd_morning" || kind === "opd_evening";

type Scannable = { kind: string; status: string; open?: boolean; mine?: { state: AttendState; outAt?: string | null } | null };
/** A session taking this student's scan now: any open class, also an optional one (no `mine`) or one they are on leave for. Never OPD. */
export function scanOpen(s: Scannable): boolean {
  if (isOpdKind(s.kind) || s.status === "cancelled" || s.mine?.outAt) return false;
  return s.open === true || s.mine?.state === "open" || s.mine?.state === "in";
}
/**
 * Offer Scan at all (the website's rule in src/lib/clinic/scannable.ts): hidden only when we know every
 * session today is OPD (or there is none). Not known yet, or any class at all: it shows.
 */
export const offerScan = (d: { scan?: boolean; sessions: readonly Scannable[] } | null | undefined): boolean => !d || (d.scan ?? d.sessions.some((s) => !isOpdKind(s.kind) && s.status !== "cancelled"));

export const NOT_MARKED = "Not marked yet";
/** The words for a student's state in a session. `o`: the session's online attendance, when there is any. */
export function stateWord(s: AttendState, late = false, o?: OnlineMark): string {
  const online = onlineWord(s, o);
  if (online) return online;
  if (o?.casesSent && s === "upcoming") return "Waiting for approval";
  if (o?.notMarked && s === "upcoming") return NOT_MARKED;
  switch (s) {
    case "upcoming":
      return "Later";
    case "open":
      return "Scan in";
    case "in":
      return late ? "In, late" : "In";
    case "done":
      return late ? "Late" : "Present";
    case "left_early":
      return "Left early (approved)";
    case "no_out":
      return "No scan out";
    case "missed":
      return "Absent";
    case "leave":
      return "On leave";
    case "cancelled":
      return "Cancelled";
  }
}

export const ROSTER_WORD: Record<RosterState, string> = { in: "In", out: "Left", missing: "Not here", leave: "On leave", no_out: "No scan out", left_early: "Left early (approved)" };
export const LEAVE_WORD: Record<LeaveStatus, string> = { pending: "Waiting", approved: "Approved", rejected: "Declined", cancelled: "Cancelled" };
export const VISIT_WORD: Record<OpdVisitStatus, string> = { upcoming: "Coming up", today: "Today", to_log: "Cases to send", unmarked: "Not marked yet", sent: "Waiting for approval", logged: "Present", absent: "Absent", leave: "On leave" };

/* ------------------------------------------------------------ the code */

/** The letters and digits in a code: no 0, O, 1 or I, so nothing is mixed up. */
export const CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** What was typed, cleaned: capitals, no spaces or dashes, at most 6. */
export function cleanCode(s: string): string {
  return (s ?? "").toUpperCase().replace(/[\s-]+/g, "").slice(0, 6);
}

export const isCode = (s: string) => /^[A-HJ-NP-Z2-9]{6}$/.test(s);

/** The QR text the server makes ("vibha-att:1:<session>:<window>:<token>"). */
export const QR_PREFIX = "vibha-att:1:";

/**
 * What to send for a scan: the camera's text as `token` (the server checks
 * it), or six typed letters as `code`. Null for anything that cannot be one.
 */
export function scanBody(raw: string, typed = false): { token?: string; code?: string } | null {
  const t = (raw ?? "").trim();
  if (!t) return null;
  if (typed) {
    const c = cleanCode(t);
    return isCode(c) ? { code: c } : null;
  }
  if (t.startsWith(QR_PREFIX) && t.length < 200) return { token: t };
  const c = cleanCode(t);
  return t.length <= 8 && isCode(c) ? { code: c } : null;
}

const SCAN_TITLE: Record<string, string> = {
  not_a_code: "That code did not work",
  code_expired: "That code has changed",
  wrong_cohort: "Not your session",
  not_open_yet: "Not open yet",
  closed: "Marking is closed",
  cancelled: "Session cancelled",
  ticket_expired: "That took too long",
  out_before_in: "Mark IN first",
  opd_manual: "Marked by your admin",
};

/** The phone could not reach the server (no internet, or too slow): nothing was saved. */
export const isUnsent = (e: unknown): boolean => e instanceof ApiFailure && e.code === "network";

/**
 * Plain words for every scan refusal. The server says why in
 * `details.reason` and in its message; nothing is guessed from the text.
 */
export function scanError(e: unknown): { title: string; body: string } {
  const code = e instanceof ApiFailure ? (e.code as string) : "";
  const msg = e instanceof ApiFailure ? e.message : "";
  const reason = e instanceof ApiFailure && typeof e.details.reason === "string" ? e.details.reason : "";
  if (reason && SCAN_TITLE[reason]) return { title: SCAN_TITLE[reason]!, body: msg || "Scan the code again." };
  switch (code) {
    case "forbidden":
      return { title: "Not your session", body: "This code is for a session you are not in. Check you are in the right room." };
    case "conflict":
      return { title: "Marking is closed", body: msg || "This session is not open for marking now." };
    case "rate_limited":
      return { title: "Too many tries", body: "Wait a minute, then scan again." };
    case "network":
      return { title: "No internet", body: "Nothing was marked. Connect and scan again." };
    case "unavailable":
      return { title: "Not set up yet", body: "Attendance is not switched on yet. Ask the admin to mark you." };
    default:
      return { title: "That did not work", body: msg || "Scan the code again, or type the 6 letters under it." };
  }
}

/** Where I stand in the session, in one line. */
export function scanStateLine(s: { state: "none" | "in" | "out"; inAt: string | null; outAt: string | null }): string {
  if (s.state === "none") return "You have not marked IN yet.";
  if (s.state === "in") return `You are IN since ${inIndia(clockOf(s.inAt ?? ""))}.`;
  return `You marked IN at ${clockOf(s.inAt ?? "")} and OUT at ${inIndia(clockOf(s.outAt ?? ""))}. Nothing more to do.`;
}

/** A new id for one Confirm press (sent again unchanged on Try again). */
export function newAttemptId(): string {
  let out = "";
  for (let i = 0; i < 24; i++) out += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)];
  return `${Date.now().toString(36)}-${out}`;
}

/** Seconds left in the code's window, by the server's clock (`skew` = server minus phone). */
export function secondsLeft(validUntil: string, now: number, skew: number): number {
  const end = Date.parse(validUntil);
  if (!Number.isFinite(end)) return 0;
  return Math.max(0, Math.ceil((end - (now + skew)) / 1000));
}

/** Server minus phone time, from a code answer received at `phoneNow`: the server's now is `validUntil - refreshInMs`. */
export function skewOf(validUntil: string, refreshInMs: number, phoneNow: number): number {
  const end = Date.parse(validUntil);
  return Number.isFinite(end) ? end - refreshInMs - phoneNow : 0;
}

/* ------------------------------------------------------ numbers, lines */

/** Whole percent, or null when there is nothing to count yet. */
export function pct(part: number, total: number): number | null {
  if (!total || total < 0) return null;
  return Math.max(0, Math.min(100, Math.round((part / total) * 100)));
}

/** "2 leaves left", "1 leave left", "No leaves left". */
export function leavesLine(left: number): string {
  if (left <= 0) return "No leaves left";
  return `${left} leave${left === 1 ? "" : "s"} left`;
}

/** "5 of 8 cases done". */
export function casesLine(done: number, total: number, extra = 0): string {
  return `${done} of ${caseTarget(total, extra)} case${total === 1 ? "" : "s"} done`;
}

/** Cases to do with the extra ones the admin gave: "8 + 2 extra" (the 8 never changes). `total` holds the extras. */
export function caseTarget(total: number, extra: number): string {
  return extra > 0 ? `${total - extra} + ${extra} extra` : String(total);
}

/** Visits still needed for the cases left. */
export function visitsNeeded(total: number, done: number, perVisit: number): number {
  const left = Math.max(0, total - done);
  return perVisit > 0 ? Math.ceil(left / perVisit) : 0;
}

/** A clock time typed by the admin ("5pm", "17", "5:30 pm", "17:30") as "HH:MM", or null. */
export function parseClock(s: string): string | null {
  const t = (s ?? "").trim().toLowerCase().replace(/\s+/g, "").replace(/\./g, ":");
  const x = /^(\d{1,2})(?::(\d{2}))?(am|pm)?$/.exec(t);
  if (!x) return null;
  let h = Number(x[1]);
  const m = Number(x[2] ?? 0);
  if (m > 59) return null;
  if (x[3]) {
    if (h < 1 || h > 12) return null;
    if (x[3] === "pm" && h !== 12) h += 12;
    if (x[3] === "am" && h === 12) h = 0;
  }
  if (h > 23) return null;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** "YYYY-MM-DD" that is a real date. */
export function isDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s ?? "")) return false;
  const t = Date.parse(`${s}T00:00:00Z`);
  return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === s;
}

/** Sessions sorted by date and start. */
export function byTime<T extends { date: string; start: string }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => (a.date === b.date ? minutesOf(a.start) - minutesOf(b.start) : a.date < b.date ? -1 : 1));
}

/** Can a student still ask to leave this session early? Only today's or later, not cancelled. */
export function canLeaveEarly(s: Pick<ClinicSession, "date" | "status">, today: string): boolean {
  return s.status !== "cancelled" && s.date >= today;
}

/** "2 hours 15 minutes", "45 minutes", "3 hours". */
export function hoursLine(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  const h = Math.floor(m / 60);
  const r = m % 60;
  const hh = h ? `${h} hour${h === 1 ? "" : "s"}` : "";
  const mm = r ? `${r} minute${r === 1 ? "" : "s"}` : "";
  return [hh, mm].filter(Boolean).join(" ") || "0 minutes";
}

/** "Leave", "Leave for 2 sessions", "Leave early at 5 pm", "Missed OPD day". */
export function requestTitle(r: { kind: "leave" | "early" | "missed"; sessions: unknown[]; leaveAt: string | null }): string {
  if (r.kind === "early") return r.leaveAt ? `Leave early at ${timeLabel(r.leaveAt)}` : "Leave early";
  if (r.kind === "missed") return "Missed OPD day";
  if (r.sessions.length && r.sessions.every((s) => /^OPD\b/i.test((s as { title?: string })?.title ?? ""))) return "OPD leave";
  return r.sessions.length > 1 ? `Leave for ${r.sessions.length} sessions` : "Leave";
}

/**
 * The times a student can pick to leave a session early: every half hour strictly inside its
 * hours (every quarter hour for a session of an hour or less), as "HH:MM".
 */
export function earlyTimes(start: string, end: string): string[] {
  const a = minutesOf(start);
  const b = minutesOf(end);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b - a < 30) return [];
  const step = b - a <= 60 ? 15 : 30;
  const out: string[] = [];
  for (let m = Math.ceil((a + 1) / step) * step; m < b; m += step) out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  return out;
}
