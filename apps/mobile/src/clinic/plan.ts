import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { arr, bool, num, obj, str, strOr } from "@/admin/safe";
import { caseTarget, dateLabel, inIndia, rangeLabel, relDay, timeLabel } from "./logic";

/**
 * Adaptive OPD (docs/app/API_CONTRACT_CLINIC.md, "Adaptive OPD"): days are
 * planned ahead per student and can change as others finish their cases.
 * Every answer goes through the readers below, so a missing or odd field never
 * breaks a screen, and every field the server added is optional: an older
 * server, or one before the OPD planning database update, simply has no plan
 * and nothing new shows (the student screens), or the screen says calmly that
 * OPD planning is not set up yet (the admin board).
 *
 * Pure: no calls here (those are in ./plan-api.ts), so ./api.ts can read the
 * plan block of GET /clinic/opd without a loop between the files.
 */

type Raw = Record<string, unknown>;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const CLOCK = /^\d{1,2}:\d{2}$/;
const day = (v: unknown): string | null => (typeof v === "string" && DATE.test(v) ? v : null);
const days = (v: unknown): string[] => [...new Set(arr<unknown>(v).map(day).filter((x): x is string => !!x))].sort();
const clock = (v: unknown, d: string): string => (typeof v === "string" && CLOCK.test(v) ? v : d);
function oneOf<T extends string>(v: unknown, list: readonly T[], d: T): T;
function oneOf<T extends string>(v: unknown, list: readonly T[], d: null): T | null;
function oneOf<T extends string>(v: unknown, list: readonly T[], d: T | null): T | null {
  return list.includes(v as T) ? (v as T) : d;
}
/** Server text is written without dashes; a stray one never reaches a student. */
export const noDash = (s: string): string => s.replace(/\s*[\u2013\u2014]\s*/g, ", ");

export const BATCHES = ["morning", "evening"] as const;
export const SHIFTS = ["morning", "evening", "both"] as const;
export const DURATIONS = ["1m", "2m", "3m", "other"] as const;
export const PRIORITIES = ["high", "normal", "low"] as const;
export const STUDENT_STATUSES = ["active", "on_hold", "finished_by_admin", "withdrawn", "needs_details"] as const;
export const PLAN_STATUSES = ["needs_details", "not_started", "waiting", "scheduled", "finished", "on_hold"] as const;
export const BOARD_LISTS = ["to_schedule", "waiting", "cases_left", "papers_upload", "papers_review", "finished", "not_started", "changed_week"] as const;
const MODES = ["off", "review", "auto"] as const;
const TRIGGERS = ["weekly", "manual", "finish", "missed", "dirty", "fill"] as const;
const RUN_STATUSES = ["running", "applied", "proposed", "noop", "refused", "failed", "discarded", "stale"] as const;

/** The OPD planning update is not in the database yet (503), or the server is older (404). */
/** The planner is off (the server's guard.ts ENGINE_OFF_LINE). */
export const ENGINE_OFF_LINE = "Automatic planning is off. You make the schedule in step 4.";

/** The words for "not set up": the database update only when that is really the reason (the server says so), else the server's own reason. */
export function offWords(why: string | undefined, fallback: { title: string; body: string }): { title: string; body: string } {
  if (!why || /database update/i.test(why)) return fallback;
  return { title: "OPD is not set up for this cohort yet", body: why };
}

export function notSetUp(e: unknown): boolean {
  return e instanceof ApiFailure && (e.code === "unavailable" || e.status === 503 || e.code === "not_found" || e.status === 404);
}

/* ---------------------------------------------------------------- student */

export function readSeat(v: unknown): W.ClinicOpdSeat | null {
  const r = obj(v);
  const d = day(r.date);
  const b = oneOf(r.batch, BATCHES, null);
  return d && b ? { date: d, batch: b } : null;
}

function readDuration(v: unknown): W.ClinicMyOpdPlan["duration"] {
  if (!v || typeof v !== "object") return null;
  const r = obj(v);
  const key = oneOf(r.key, DURATIONS, null);
  if (!key) return null;
  const weeks = r.weeks === null || r.weeks === undefined ? null : Math.max(0, Math.round(num(r.weeks)));
  return { key, weeks, label: noDash(str(r.label, durationLabel(key, weeks))) };
}

export function durationLabel(key: W.ClinicOpdDurationKey, weeks: number | null): string {
  if (key === "1m") return "1 month";
  if (key === "2m") return "2 months";
  if (key === "3m") return "3 months";
  return weeks ? `${weeks} ${weeks === 1 ? "week" : "weeks"}` : "Other";
}

function readAvailability(v: unknown): W.ClinicOpdAvailability {
  const r = obj(v);
  const weeks = r.durationWeeks === null || r.durationWeeks === undefined ? null : Math.max(1, Math.round(num(r.durationWeeks, 1)));
  return {
    shift: oneOf(r.shift, SHIFTS, null),
    durationKey: oneOf(r.durationKey, DURATIONS, null),
    durationWeeks: weeks,
    away: days(r.away),
    blocked: days(r.blocked),
    canEdit: bool(r.canEdit),
    canEditDetails: bool(r.canEditDetails),
    editableFrom: day(r.editableFrom) ?? "",
    openDates: days(r.openDates),
    // Stretches of days away: only when the server sends them (newer servers, after the update).
    ...(Array.isArray(r.ranges) ? { ranges: readRanges(r.ranges), maxRangeDays: Math.max(1, Math.round(num(r.maxRangeDays, 31))) } : {}),
    // After the admin's "change choices until" date (newer servers).
    ...(r.locked === true ? { locked: true } : {}),
    // Newer servers: false until the admin sets the OPD dates (nothing to fill yet).
    ...(r.datesSet === false ? { datesSet: false } : r.datesSet === true ? { datesSet: true } : {}),
  };
}

const RANGE_STATUSES = ["approved", "pending", "declined"] as const;
/** One stretch of days away; null when it cannot be read. */
export function readRange(v: unknown): W.ClinicOpdAwayRange | null {
  const r = obj(v);
  const from = day(r.from);
  const to = day(r.to);
  const status = oneOf(r.status, RANGE_STATUSES, null);
  if (!str(r.id) || !from || !to || to < from || !status) return null;
  return { id: str(r.id), from, to, days: Math.max(1, Math.round(num(r.days, rangeDays(from, to)))), status, reason: strOr(r.reason) ? noDash(str(r.reason)) : null, byAdmin: bool(r.byAdmin), createdAt: str(r.createdAt) };
}
export function readRanges(v: unknown): W.ClinicOpdAwayRange[] {
  return arr(v)
    .map(readRange)
    .filter((x): x is W.ClinicOpdAwayRange => !!x);
}
/** Calendar days from first to last, both included. */
export function rangeDays(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000) + 1;
}
/** "Mon 4 Jan to Wed 10 Feb, 38 days" (one day: "Mon 4 Jan, 1 day"). */
export function rangeLine(r: { from: string; to: string; days?: number }): string {
  const n = r.days ?? rangeDays(r.from, r.to);
  return r.from === r.to ? `${dateLabel(r.from)}, 1 day` : `${dateLabel(r.from)} to ${dateLabel(r.to)}, ${n} days`;
}
export const RANGE_STATE: Record<W.ClinicOpdAwayRangeStatus, string> = { approved: "Counted", pending: "Waiting for the admin's OK", declined: "Not approved" };
/** A student may take back a waiting stretch, or a counted one that starts on or after the first date they can still change. */
export const canTakeBack = (r: W.ClinicOpdAwayRange, editableFrom: string): boolean => r.status === "pending" || (r.status === "approved" && (!editableFrom || r.from >= editableFrom));

/** The plan block of GET /clinic/opd; null when the server sends none (older server, or before the update). */
export function readMyPlan(v: unknown): W.ClinicMyOpdPlan | null {
  if (!v || typeof v !== "object") return null;
  const r = obj(v);
  const status = oneOf(r.status, PLAN_STATUSES, null);
  if (!status) return null;
  const c = obj(r.cases);
  const p = obj(r.papers);
  const required = Math.max(0, num(c.required));
  const done = Math.max(0, num(c.done));
  return {
    status,
    tentative: true,
    duration: readDuration(r.duration),
    startDate: day(r.startDate),
    endDate: day(r.endDate),
    shift: oneOf(r.shift, SHIFTS, null),
    upcoming: arr<Raw>(r.upcoming)
      .map((x): W.ClinicOpdPlanDay | null => {
        const s = readSeat(x);
        if (!s) return null;
        const t = DEFAULT_HOURS[s.batch];
        return { assignmentId: str(x.assignmentId), ...s, start: clock(x.start, t.start), end: clock(x.end, t.end), pinned: bool(x.pinned), teamMates: Math.max(0, Math.round(num(x.teamMates))), teamMateNames: arr<unknown>(x.teamMateNames).map((n) => str(n)).filter(Boolean) };
      })
      .filter((x): x is W.ClinicOpdPlanDay => !!x)
      .sort((a, b) => (a.date === b.date ? (a.batch < b.batch ? 1 : -1) : a.date < b.date ? -1 : 1)),
    cases: { done, offline: Math.max(0, num(c.offline)), required, remaining: Math.max(0, typeof c.remaining === "number" ? num(c.remaining) : required - done), ...(num(c.extra) > 0 ? { extra: num(c.extra) } : {}) },
    papers: { due: Math.max(0, num(p.due)), overdue: Math.max(0, num(p.overdue)), changes: Math.max(0, num(p.changes)) },
    updates: arr<Raw>(r.updates)
      .map((x) => ({ id: str(x.id), at: str(x.at), text: noDash(str(x.text)), was: readSeat(x.was), now: readSeat(x.now) }))
      .filter((x) => x.text)
      .slice(0, 10),
    availability: readAvailability(r.availability),
    // Every published OPD day (newer servers): the whole schedule calendar.
    ...(Array.isArray(r.schedule)
      ? {
          schedule: arr<Raw>(r.schedule)
            .map((x) => {
              const s = readSeat(x);
              return s ? { date: s.date, batch: s.batch, done: bool(x.done) } : null;
            })
            .filter((x): x is { date: string; batch: W.ClinicBatch; done: boolean } => !!x)
            .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)),
        }
      : {}),
  };
}

export type TodayPlan = NonNullable<W.ClinicTodayOpdPlanFields["opdPlan"]>;
/** The OPD line of GET /clinic/today; null when the server sends none. */
export function readTodayPlan(v: unknown): TodayPlan | null {
  if (!v || typeof v !== "object") return null;
  const r = obj(v);
  const status = oneOf(r.status, PLAN_STATUSES, null);
  if (!status) return null;
  const n = r.next && typeof r.next === "object" ? obj(r.next) : null;
  const seat = n ? readSeat(n) : null;
  return {
    status,
    next: seat ? { ...seat, start: clock(n!.start, DEFAULT_HOURS[seat.batch].start), end: clock(n!.end, DEFAULT_HOURS[seat.batch].end) } : null,
    casesDone: Math.max(0, num(r.casesDone)),
    casesRequired: Math.max(0, num(r.casesRequired)),
    ...(num(r.casesExtra) > 0 ? { casesExtra: num(r.casesExtra) } : {}),
    papersDue: Math.max(0, num(r.papersDue)),
  };
}

/** The usual OPD hours, when a day comes without its session's own times. */
export const DEFAULT_HOURS: Record<W.ClinicBatch, { start: string; end: string }> = { morning: { start: "11:00", end: "14:00" }, evening: { start: "17:00", end: "20:00" } };

export const SHIFT_NAME: Record<W.ClinicOpdShift, string> = { morning: "Morning", evening: "Evening", both: "Either" };

/** "Morning, 11 am to 2 pm" (with India time on a phone abroad). */
export function shiftLine(s: W.ClinicOpdShift): string {
  if (s === "both") return "Either, morning or evening";
  const h = DEFAULT_HOURS[s];
  return `${SHIFT_NAME[s]}, ${inIndia(rangeLabel(h.start, h.end))}`;
}

/** "Tue 8 Dec, morning, 11 am to 2 pm" ("Today" or "Tomorrow" for those days). */
export function seatLine(d: { date: string; batch: W.ClinicBatch; start: string; end: string }, today: string): string {
  return `${relDay(d.date, today)}, ${d.batch}, ${inIndia(rangeLabel(d.start, d.end))}`;
}

/** "Riya", "Riya and Aman", "Riya, Aman and Priya", "Riya, Aman, Priya and 2 more". */
export function namesLine(names: readonly string[], max = 3): string {
  const shown = names.slice(0, max);
  if (names.length > max) return `${shown.join(", ")} and ${names.length - max} more`;
  return shown.length <= 2 ? shown.join(" and ") : `${shown.slice(0, -1).join(", ")} and ${shown[shown.length - 1]}`;
}

/** Every line the student plan shows. No dashes anywhere. */
export const PLAN_WORDS = {
  title: "My OPD",
  tentative: "Planned ahead. Your days can change as others finish their cases.",
  next: (d: { date: string; batch: W.ClinicBatch; start: string; end: string }, today: string) => `Next OPD: ${seatLine(d, today)}`,
  cases: (done: number, required: number) => {
    if (!required) return done ? `Cases: ${done} done.` : "Cases: none yet.";
    const left = Math.max(0, required - done);
    return left ? `Cases: ${done} of ${required} done. ${left} to go.` : `Cases: all ${required} done.`;
  },
  offline: (n: number) => (n ? `Includes ${n} done offline.` : ""),
  internship: (p: Pick<W.ClinicMyOpdPlan, "duration" | "startDate">) => {
    const parts = [p.duration ? `Internship: ${p.duration.label}.` : "", p.startDate ? `OPD from ${dateLabel(p.startDate)}.` : ""].filter(Boolean);
    return parts.join(" ");
  },
  papers: (p: W.ClinicMyOpdPlan["papers"]) => {
    const n = p.due + p.overdue + p.changes;
    if (!n) return "";
    const extra = [p.overdue ? `${p.overdue} late` : "", p.changes ? `${p.changes} to redo` : ""].filter(Boolean).join(", ");
    return `Case PDFs to send: ${n}${extra ? ` (${extra})` : ""}`;
  },
  status: (p: Pick<W.ClinicMyOpdPlan, "status" | "startDate" | "cases">): string => {
    switch (p.status) {
      case "needs_details":
        return "Tell us about your internship so we can plan your OPD days.";
      case "not_started":
        return p.startDate ? `Your OPD starts on ${dateLabel(p.startDate)}. Your days will show here before then.` : "Your OPD has not started yet. Your days will show here before then.";
      case "waiting":
        return "Your OPD days show here once the schedule is published.";
      case "finished":
        return p.cases.required ? `You have finished all ${p.cases.required} cases. No more OPD days are needed.` : "You have finished your cases. No more OPD days are needed.";
      case "on_hold":
        return "Your OPD is on hold. The admin will let you know.";
      default:
        return "";
    }
  },
  fillIn: "Fill in",
  teamMates: (n: number, names?: readonly string[]) => {
    if (names && names.length) return `With ${namesLine(names)}`;
    return n ? `Also in this session: ${n} from your team` : "";
  },
  changes: "Recent changes",
  availability: "Your OPD availability",
  papersLink: "My cases",
};

/* ------------------------------------------------------------------ admin */

export function readRules(v: unknown): W.ClinicOpdRules {
  const r = obj(v);
  const n = (k: string, d: number) => Math.max(0, Math.round(num(r[k], d)));
  return {
    mode: oneOf(r.mode, MODES, "off"),
    holdDays: n("holdDays", 2),
    noticeDays: n("noticeDays", 2),
    changeBudget: n("changeBudget", 2),
    minGainDays: n("minGainDays", 2),
    maxPerWeek: n("maxPerWeek", 0),
    bump: r.bump === "high_only" ? "high_only" : "off",
    expectedCasesPerVisit: n("expectedCasesPerVisit", 2),
    weeklyRunDay: Math.min(6, n("weeklyRunDay", 0)),
    weeklyRunTime: clock(r.weeklyRunTime, "21:00"),
    autoTopUps: bool(r.autoTopUps),
    docGraceDays: n("docGraceDays", 2),
    offlineDocDays: n("offlineDocDays", 14),
    paperMaxMb: n("paperMaxMb", 15) || 15,
    docKinds: arr<unknown>(r.docKinds).filter((k): k is "case" | "mmcq" => k === "case" || k === "mmcq"),
    startRules: arr<Raw>(r.startRules)
      .map((x) => ({ durationKey: oneOf(x.durationKey, DURATIONS, null), startDate: day(x.startDate) }))
      .filter((x): x is { durationKey: W.ClinicOpdDurationKey; startDate: string } => !!x.durationKey && !!x.startDate),
    // Newer servers, after the choices lock database step.
    ...("choicesLockOn" in r ? { choicesLockOn: day(r.choicesLockOn) } : {}),
    ...("choicesLockAt" in r && typeof r.choicesLockAt === "string" ? { choicesLockAt: r.choicesLockAt } : {}),
    ...("startDate" in r ? { startDate: day(r.startDate) } : {}),
    ...("endDate" in r ? { endDate: day(r.endDate) } : {}),
    version: num(r.version),
  };
}

function readViolation(v: unknown): W.ClinicOpdViolation {
  const r = obj(v);
  const s = readSeat(r);
  return { rule: str(r.rule), userId: strOr(r.userId), name: strOr(r.name), date: s?.date ?? day(r.date), batch: s?.batch ?? null, text: noDash(str(r.text, "A rule was broken.")) };
}

export function readRun(v: unknown): W.ClinicOpdRun | null {
  if (!v || typeof v !== "object") return null;
  const r = obj(v);
  if (!str(r.id)) return null;
  const c = obj(r.counts);
  return {
    id: str(r.id),
    trigger: oneOf(r.trigger, TRIGGERS, "manual"),
    status: oneOf(r.status, RUN_STATUSES, "failed"),
    startedAt: str(r.startedAt),
    finishedAt: strOr(r.finishedAt),
    counts: { added: num(c.added), moved: num(c.moved), removed: num(c.removed), students: num(c.students) },
    violations: arr(r.violations).map(readViolation),
    error: strOr(r.error) ? noDash(str(r.error)) : null,
    by: strOr(r.by),
  };
}

/** A board row, with the staff note when the server sends it (newer servers; absent means not known). */
export type BoardRow = W.ClinicOpdBoardRow & { staffNote?: string | null; /** The student's stretches of days away, when the server sends them on the row. */ ranges?: W.ClinicOpdAwayRange[] };

export function readBoardRow(v: unknown): BoardRow | null {
  const r = obj(v);
  if (!str(r.userId)) return null;
  const c = obj(r.cases);
  const p = obj(r.papers);
  const required = Math.max(0, num(c.required));
  const done = Math.max(0, num(c.done));
  return {
    userId: str(r.userId),
    name: strOr(r.name),
    roll: strOr(r.roll),
    status: oneOf(r.status, STUDENT_STATUSES, "active"),
    priority: oneOf(r.priority, PRIORITIES, "normal"),
    duration: readDuration(r.duration),
    shift: oneOf(r.shift, SHIFTS, null),
    startDate: day(r.startDate),
    endDate: day(r.endDate),
    cases: { done, offline: Math.max(0, num(c.offline)), required, remaining: Math.max(0, typeof c.remaining === "number" ? num(c.remaining) : required - done), ...(num(c.extra) > 0 ? { extra: num(c.extra) } : {}) },
    next: readSeat(r.next),
    papers: { due: Math.max(0, num(p.due)), overdue: Math.max(0, num(p.overdue)), toReview: Math.max(0, num(p.toReview)) },
    lists: arr<unknown>(r.lists).filter((x): x is W.ClinicOpdBoardList => BOARD_LISTS.includes(x as W.ClinicOpdBoardList)),
    note: strOr(r.note) ? noDash(str(r.note)) : null,
    ...("staffNote" in r ? { staffNote: strOr(r.staffNote) } : {}),
    ...(Array.isArray(r.ranges) ? { ranges: readRanges(r.ranges) } : {}),
    ...(Array.isArray(r.travelsWith) ? { travelsWith: readPairMembers(r.travelsWith) } : {}),
    ...(r.prefs === "filled" || r.prefs === "waiting" ? { prefs: r.prefs } : {}),
    ...("onList" in r ? { onList: r.onList === true ? true : r.onList === false ? false : null } : {}),
  };
}

/** Students linked as travelling together (admins only). Odd entries are dropped. */
export function readPairMembers(v: unknown): W.ClinicOpdPairMember[] {
  return arr<Raw>(v)
    .filter((x) => str(x.userId))
    .map((x) => ({ userId: str(x.userId), name: strOr(x.name), roll: strOr(x.roll) }));
}

/** POST and DELETE /clinic/admin/opd/pairs answer: the group after a link, or as it was before an unlink. */
export function readPairResult(v: unknown): W.ClinicOpdPairResult {
  const r = obj(v);
  return { pairId: str(r.pairId), members: readPairMembers(r.members) };
}

/** Sessions where students who travel together are apart, with why (the "and more" line has no date). */
export function readPairSplits(v: unknown): W.ClinicOpdPairSplitView[] {
  return arr<Raw>(v)
    .map((x) => ({ pairId: str(x.pairId), date: day(x.date), batch: oneOf(x.batch, BATCHES, null), userIds: arr<unknown>(x.userIds).filter((u): u is string => typeof u === "string"), text: noDash(str(x.text)) }))
    .filter((x) => x.pairId && x.text);
}

/** "Travels with Ravi and Mira" (an empty group: "Travels with"). */
export function pairTitle(partners: readonly W.ClinicOpdPairMember[]): string {
  const names = partners.map((m) => m.name?.trim() || m.roll || "Student");
  if (!names.length) return "Travels with";
  return `Travels with ${names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`}`;
}

/** The student typed in the box: a roll number, or a name only one student has. Null when none or more than one. */
export function findPartner<R extends Pick<W.ClinicOpdBoardRow, "userId" | "name" | "roll">>(text: string, rows: readonly R[]): R | null {
  const t = text.trim().toLowerCase();
  if (!t) return null;
  const byRoll = rows.find((r) => (r.roll ?? "").toLowerCase() === t);
  if (byRoll) return byRoll;
  const byName = rows.filter((r) => (r.name ?? "").trim().toLowerCase() === t);
  return byName.length === 1 ? byName[0]! : null;
}

const AUDIENCES = ["active", "papers", "all"] as const;
/** GET and PUT /clinic/admin/opd/email-reminders. `test` is the answer to a test send, when one was asked for. */
export function readEmailReminders(v: unknown): W.ClinicOpdEmailReminders & { test?: { sent: boolean; reason: string | null } } {
  const r = obj(v);
  const t = r.test && typeof r.test === "object" ? obj(r.test) : null;
  return {
    cohortId: str(r.cohortId),
    enabled: bool(r.enabled),
    everyDays: Math.min(14, Math.max(1, Math.round(num(r.everyDays, 7)))),
    sendTime: clock(r.sendTime, "18:00"),
    audience: oneOf(r.audience, AUDIENCES, "active"),
    subject: str(r.subject),
    body: str(r.body),
    lastRunOn: day(r.lastRunOn),
    ...("nextSendAt" in r ? { nextSendAt: strOr(r.nextSendAt) } : {}),
    ...("changeEmails" in r ? { changeEmails: bool(r.changeEmails) } : {}),
    ...("changeEmailsReady" in r ? { changeEmailsReady: bool(r.changeEmailsReady) } : {}),
    ...(t ? { test: { sent: bool(t.sent), reason: strOr(t.reason) ? noDash(str(t.reason)) : null } } : {}),
  };
}

export type Board = W.ClinicOpdBoard & { ready: true };
export type BoardState = Board | { ready: false; cohortId: string | null; why?: string };

export function readBoard(v: unknown): Board {
  const r = obj(v);
  const counts = obj(r.counts);
  const proposal = r.proposal && typeof r.proposal === "object" ? obj(r.proposal) : null;
  const run = proposal ? readRun(proposal) : null;
  const dirty = r.dirty && typeof r.dirty === "object" ? obj(r.dirty) : null;
  return {
    ready: true,
    v: 1,
    cohortId: str(r.cohortId),
    cohorts: arr<Raw>(r.cohorts)
      .filter((x) => str(x.id))
      .map((x) => ({ id: str(x.id), name: str(x.name, "Cohort"), completed: bool(x.completed) })),
    readOnly: bool(r.readOnly),
    canWrite: bool(r.canWrite),
    counts: Object.fromEntries(BOARD_LISTS.map((k) => [k, Math.max(0, num(counts[k]))])) as Record<W.ClinicOpdBoardList, number>,
    rows: arr(r.rows)
      .map(readBoardRow)
      .filter((x): x is W.ClinicOpdBoardRow => !!x),
    free: arr<Raw>(r.free)
      .map((x) => {
        const s = readSeat(x);
        return s ? { ...s, free: Math.max(0, num(x.free)), text: noDash(str(x.text)) } : null;
      })
      .filter((x): x is W.ClinicOpdBoard["free"][number] => !!x),
    needsFix: arr<Raw>(r.needsFix)
      .map((x) => {
        const s = readSeat(x);
        return s && str(x.userId) ? { ...s, userId: str(x.userId), name: strOr(x.name), text: noDash(str(x.text)) } : null;
      })
      .filter((x): x is W.ClinicOpdBoard["needsFix"][number] => !!x),
    rules: readRules(r.rules),
    lastRun: readRun(r.lastRun),
    proposal:
      run && proposal
        ? {
            ...run,
            changes: arr<Raw>(proposal.changes)
              .map((x) => ({ userId: str(x.userId), name: strOr(x.name), text: noDash(str(x.text)) }))
              .filter((x) => x.text),
          }
        : null,
    ...(Array.isArray(r.awayRequests)
      ? {
          awayRequests: arr<Raw>(r.awayRequests)
            .map((x) => {
              const g = readRange(x);
              return g && str(x.userId) ? { ...g, userId: str(x.userId), name: strOr(x.name) } : null;
            })
            .filter((x): x is NonNullable<W.ClinicOpdBoard["awayRequests"]>[number] => !!x),
        }
      : {}),
    ...(Array.isArray(r.pairSplits) ? { pairSplits: readPairSplits(r.pairSplits) } : {}),
    ...(r.prefsCount && typeof r.prefsCount === "object" ? { prefsCount: { filled: num(obj(r.prefsCount).filled), waiting: num(obj(r.prefsCount).waiting), onList: num(obj(r.prefsCount).onList) } } : {}),
    dirty: dirty ? { since: str(dirty.since), reasons: arr<unknown>(dirty.reasons).map((x) => noDash(str(x))).filter(Boolean) } : null,
  };
}

export function readWhy(v: unknown): W.ClinicOpdWhy {
  const r = obj(v);
  const lines = (x: unknown) => arr<unknown>(x).map((s) => noDash(str(s))).filter(Boolean);
  return { why: lines(r.why), others: lines(r.others), rules: lines(r.rules) };
}

export function readHistory(v: unknown): W.ClinicOpdHistory {
  const r = obj(v);
  return {
    v: 1,
    items: arr<Raw>(r.items)
      .filter((x) => str(x.id))
      .map((x) => ({ id: str(x.id), at: str(x.at), userId: strOr(x.userId), name: strOr(x.name), action: str(x.action), code: strOr(x.code), auto: bool(x.auto), by: strOr(x.by), was: readSeat(x.was), now: readSeat(x.now), text: noDash(str(x.text)), reason: strOr(x.reason) })),
    cursor: strOr(r.cursor),
  };
}

/** Why a day change was refused, from the 409 or 422 details. */
export function readRefusal(e: unknown): W.ClinicOpdApplyRefusal | null {
  if (!(e instanceof ApiFailure)) return null;
  const d = obj(e.details);
  const status = oneOf(d.status, ["stale", "refused", "conflict", "over_seats", "completed", "no_settings", "engine_off"] as const, null);
  if (!status) return null;
  return {
    status,
    rows: arr<Raw>(d.rows).map((x) => ({ id: strOr(x.id) ?? undefined, userId: strOr(x.userId) ?? undefined, date: day(x.date) ?? undefined, batch: oneOf(x.batch, BATCHES, null) ?? undefined, why: str(x.why) })),
    sessions: arr<Raw>(d.sessions)
      .map((x) => {
        const s = readSeat(x);
        return s ? { ...s, used: num(x.used), seats: num(x.seats) } : null;
      })
      .filter((x): x is W.ClinicOpdSeat & { used: number; seats: number } => !!x),
    version: typeof d.version === "number" ? d.version : undefined,
  };
}

/* ---------------------------------------------------------- admin words */

export const LIST_NAME: Record<W.ClinicOpdBoardList, string> = {
  to_schedule: "To schedule",
  waiting: "Waiting",
  cases_left: "Cases left",
  papers_upload: "Papers to upload",
  papers_review: "Papers to review",
  finished: "Finished",
  not_started: "Not started yet",
  changed_week: "Changed this week",
};
export const MODE_NAME: Record<W.ClinicOpdEngineMode, string> = { off: "Off", review: "Show me first", auto: "On" };
export const PRIORITY_NAME: Record<W.ClinicOpdPriority, string> = { high: "High", normal: "Normal", low: "Lower" };
export const STATUS_NAME: Record<W.ClinicOpdStudentStatus, string> = { active: "Active", on_hold: "On hold", finished_by_admin: "Finished", withdrawn: "Left", needs_details: "Details missing" };

/** "6:10 pm" today, "Tue 8 Dec, 6:10 pm" another day (India time). */
export function whenLine(iso: string, today: string): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "";
  const d = new Date(t + 330 * 60_000);
  const date = d.toISOString().slice(0, 10);
  const hm = `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
  return date === today ? timeLabel(hm) : `${dateLabel(date)}, ${timeLabel(hm)}`;
}

/** The planner strip: "Automatic planning: On · Last planned 6:10 pm". */
export function plannerLine(b: Pick<W.ClinicOpdBoard, "rules" | "lastRun">, today: string): string {
  // Off is a calm fact, never "not switched on": the admin makes the schedule in step 4 (owner, 21 Dec 2026).
  const mode = b.rules.mode === "off" ? ENGINE_OFF_LINE : `Automatic planning: ${MODE_NAME[b.rules.mode]}`;
  const last = b.lastRun?.finishedAt ?? b.lastRun?.startedAt;
  return last ? `${mode} · Last planned ${whenLine(last, today)}` : mode;
}

/** What a run did, in a few words: "3 added, 2 moved, 1 removed". */
export function runCounts(c: W.ClinicOpdRun["counts"]): string {
  const parts = [c.added ? `${c.added} added` : "", c.moved ? `${c.moved} moved` : "", c.removed ? `${c.removed} removed` : ""].filter(Boolean);
  return parts.length ? parts.join(", ") : "No changes";
}

/** The answer to "Plan now", as one toast line. */
export function runResultLine(r: W.ClinicOpdRun): string {
  switch (r.status) {
    case "proposed":
      return `Ready to review: ${runCounts(r.counts).toLowerCase()}.`;
    case "applied":
      return `Planned: ${runCounts(r.counts).toLowerCase()}.`;
    case "noop":
      return "Planned. Nothing needed to change.";
    case "refused":
      return "The plan broke a rule, so nothing was changed. See why below.";
    case "running":
      return "Planning is running. Pull to refresh in a minute.";
    default:
      return r.error ?? "The plan could not be made. Nothing was changed. Try again in a few minutes.";
  }
}

/** "Mon 7 Dec, morning" for a seat. */
export const seatShort = (s: W.ClinicOpdSeat): string => `${dateLabel(s.date)}, ${s.batch}`;

/** The row's second line on the board: "1 month · 4 of 7 cases · Next Tue 8 Dec, morning". */
export function boardMeta(r: W.ClinicOpdBoardRow): string {
  const parts = [r.duration?.label ?? "", `${r.cases.done} of ${caseTarget(r.cases.required, r.cases.extra ?? 0)} cases`, r.next ? `Next ${seatShort(r.next)}` : "", r.priority !== "normal" ? `${PRIORITY_NAME[r.priority]} priority` : "", r.status !== "active" ? STATUS_NAME[r.status] : ""];
  return parts.filter(Boolean).join(" · ");
}

/* ------------------------------------------------- planner rules screen */

/** The numbers of the planner rules (same limits as the server). */
export type RuleNumber = "expectedCasesPerVisit" | "holdDays" | "noticeDays" | "changeBudget" | "minGainDays" | "maxPerWeek" | "docGraceDays" | "offlineDocDays" | "paperMaxMb";
export const RULE_NUMBERS: { key: RuleNumber; label: string; hint: string; min: number; max: number; step?: number; group: "steady" | "papers" }[] = [
  { key: "expectedCasesPerVisit", label: "Cases expected in one visit", hint: "Only for planning how many visits a student needs.", min: 0.5, max: 10, step: 0.5, group: "steady" },
  { key: "holdDays", label: "Do not move days within the next", hint: "Days from today. These stay as they are, unless a student has finished.", min: 0, max: 14, group: "steady" },
  { key: "noticeDays", label: "Give new days at least this many days ahead", hint: "Closer seats are listed as free for you to fill.", min: 0, max: 14, group: "steady" },
  { key: "changeBudget", label: "Most automatic changes for one student in a week", hint: "Your own changes do not count.", min: 0, max: 7, group: "steady" },
  { key: "minGainDays", label: "Move a day earlier only if it gains at least", hint: "Days. Stops small moves that only confuse students.", min: 1, max: 14, group: "steady" },
  { key: "maxPerWeek", label: "Most OPD days for one student in a week", hint: "Monday to Saturday.", min: 1, max: 6, group: "steady" },
  { key: "docGraceDays", label: "Case paper due within", hint: "Days after the visit.", min: 0, max: 14, group: "papers" },
  { key: "offlineDocDays", label: "Paper for an offline case due within", hint: "Days after you add the case.", min: 1, max: 90, group: "papers" },
  { key: "paperMaxMb", label: "Largest paper", hint: "MB, one PDF.", min: 1, max: 20, group: "papers" },
];
export const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

/** What the rules screen edits (everything but the mode, start rules and version). */
export type RulesDraft = Pick<W.ClinicOpdRules, RuleNumber | "weeklyRunDay" | "weeklyRunTime" | "autoTopUps" | "bump" | "docKinds">;
export const rulesDraft = (r: W.ClinicOpdRules): RulesDraft => ({
  ...(Object.fromEntries(RULE_NUMBERS.map((n) => [n.key, r[n.key]])) as Record<RuleNumber, number>),
  weeklyRunDay: r.weeklyRunDay,
  weeklyRunTime: r.weeklyRunTime,
  autoTopUps: r.autoTopUps,
  bump: r.bump,
  docKinds: r.docKinds.length ? r.docKinds : ["case"],
});

/** Only the fields that differ, as a PATCH body; null when nothing changed. A number out of range: its line says what to write. */
export function rulesChange(was: RulesDraft, next: RulesDraft, cohortId: string): { body: W.ClinicOpdRulesBody; undo: W.ClinicOpdRulesBody } | { error: string } | null {
  const body: W.ClinicOpdRulesBody = { cohortId };
  const undo: W.ClinicOpdRulesBody = { cohortId };
  for (const n of RULE_NUMBERS) {
    const v = next[n.key];
    if (v === was[n.key]) continue;
    if (!Number.isFinite(v) || v < n.min || v > n.max) return { error: `${n.label}: choose from ${n.min} to ${n.max}.` };
    (body as Record<string, unknown>)[n.key] = v;
    (undo as Record<string, unknown>)[n.key] = was[n.key];
  }
  for (const k of ["weeklyRunDay", "weeklyRunTime", "autoTopUps", "bump"] as const)
    if (next[k] !== was[k]) {
      (body as Record<string, unknown>)[k] = next[k];
      (undo as Record<string, unknown>)[k] = was[k];
    }
  if (next.docKinds.join() !== was.docKinds.join()) {
    body.docKinds = next.docKinds;
    undo.docKinds = was.docKinds;
  }
  return Object.keys(body).length > 1 ? { body, undo } : null;
}

/** The start date per internship length, every length listed (empty: the cohort's OPD start date). */
export const START_KEYS = DURATIONS;
export function startDates(r: Pick<W.ClinicOpdRules, "startRules">): Record<W.ClinicOpdDurationKey, string> {
  return Object.fromEntries(START_KEYS.map((k) => [k, r.startRules.find((x) => x.durationKey === k)?.startDate ?? ""])) as Record<W.ClinicOpdDurationKey, string>;
}
export const startRulesBody = (cohortId: string, dates: Record<W.ClinicOpdDurationKey, string>): W.ClinicOpdStartRulesBody => ({ cohortId, rules: START_KEYS.map((k) => ({ durationKey: k, startDate: dates[k] || null })) });
/** "1 month students start on" ("Other length students start on"). */
export const startLabel = (k: W.ClinicOpdDurationKey): string => `${k === "other" ? "Other length" : durationLabel(k, null)} students start on`;

/* ------------------------------------------------- cases and case logs */

/** POST /clinic/admin/opd/case-logs/catch-up answer. */
export type CatchUp = { ok: boolean; logs: number; added: number; restored: number; voided: number; blocked: number; note: string | null };
export function readCatchUp(v: unknown): CatchUp {
  const r = obj(v);
  const n = (k: string) => Math.max(0, Math.round(num(r[k])));
  return { ok: r.ok === undefined ? true : bool(r.ok), logs: n("logs"), added: n("added"), restored: n("restored"), voided: n("voided"), blocked: n("blocked"), note: strOr(r.note) ? noDash(str(r.note)) : null };
}
/** The toast after a catch-up, in a few words. */
export function catchUpLine(c: CatchUp): string {
  if (c.note) return c.note;
  const parts = [c.added ? `${c.added} added` : "", c.restored ? `${c.restored} put back` : "", c.voided ? `${c.voided} taken off` : ""].filter(Boolean);
  const head = parts.length ? `Case records match the case logs: ${parts.join(", ")}.` : "Case records already match the case logs.";
  return c.blocked ? `${head} ${c.blocked} could not change because a paper is uploaded for them.` : head;
}

/** PATCH /clinic/admin/opd/case-logs/:assignmentId answers the visit; only its log matters here. */
export function readVisitLog(v: unknown): { assignmentId: string; date: string | null; cases: number; absent: boolean } {
  const r = obj(v);
  const log = obj(r.log);
  return { assignmentId: str(r.assignmentId), date: day(r.date), cases: Math.max(0, Math.round(num(log.cases))), absent: bool(log.absent) };
}

export const COMPLETION_NAME: Record<W.ClinicOpdCaseCompletion, string> = { completed: "Not checked yet", verified: "Checked by staff", void: "Marked not done" };
export const SOURCE_NAME: Record<W.ClinicOpdCaseSource, string> = { opd: "OPD day", offline: "Done offline", admin: "Added by staff" };

/* ------------------------------------------------------- email words */

export const EMAIL_FIELDS = ["first_name", "link"] as const;
export const AUDIENCE_NAME: Record<W.ClinicOpdEmailReminders["audience"], string> = { active: "Students still doing OPD", papers: "Only students with papers late or sent back", all: "Every student in the cohort" };
/** Fields in curly brackets that the email cannot fill. */
export function badFields(text: string): string[] {
  return [...new Set([...text.matchAll(/\{\s*([a-zA-Z_]+)\s*\}/g)].map((m) => m[1]!.toLowerCase()).filter((k) => !(EMAIL_FIELDS as readonly string[]).includes(k)))];
}
/** The words as a student named Asha would see them (the server fills the real name and link). */
export function previewText(text: string, link: string): string {
  return noDash(text.replace(/\{\s*([a-zA-Z_]+)\s*\}/g, (_w, k: string) => (k.toLowerCase() === "first_name" ? "Asha" : k.toLowerCase() === "link" ? link : "")));
}
export type EmailWords = Pick<W.ClinicOpdEmailReminders, "sendTime" | "audience" | "subject" | "body">;
/** The words checked like the website: an error line, or the fields that changed (with how to put them back). */
export function emailWordsChange(was: EmailWords, next: EmailWords): { error: string } | { body: Partial<EmailWords>; undo: Partial<EmailWords> } | null {
  if (next.sendTime < "06:00" || next.sendTime > "22:00") return { error: "Choose a send time from 6 am to 10 pm." };
  if (!next.subject.trim()) return { error: "Write a subject." };
  if (!next.body.trim()) return { error: "Write the email." };
  const bad = badFields(`${next.subject} ${next.body}`);
  if (bad.length) return { error: `Only {first_name} and {link} can be used. Remove {${bad[0]}}.` };
  const clean: EmailWords = { ...next, subject: next.subject.trim(), body: next.body.trim() };
  const body: Partial<EmailWords> = {};
  const undo: Partial<EmailWords> = {};
  for (const k of ["sendTime", "audience", "subject", "body"] as const)
    if (clean[k] !== was[k]) {
      (body as Record<string, string>)[k] = clean[k];
      (undo as Record<string, string>)[k] = was[k];
    }
  return Object.keys(body).length ? { body, undo } : null;
}
