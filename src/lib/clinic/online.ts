import type { ClinicOnlineRequest, ClinicOnlineSession } from "@/lib/app-api/contract";
import { sessionTimes } from "./tracking";
import { addDays, daysBetween, hhmm, weekday } from "./time";
import type { SessionRow } from "./types";

/**
 * Online attendance for in-person classes: the rules, with no database.
 *
 * A student who cannot come to an in-person class watches the recording and
 * asks for online attendance; the admin approves. The admin can also mark
 * students online present for classes past or future (college days, for
 * example every Tuesday for a month). Online present is FULL present in every
 * count; it only carries a quiet "Online" label.
 *
 * A mark for a class not over yet waits ("held") and is written to attendance
 * once scanning for that class has closed. If the student scans in person,
 * the scan wins and the mark does nothing.
 *
 * Database: supabase/migrations_pending/2026_12_20_online_attendance.sql.
 * Rules and routes: docs/app/ONLINE_ATTENDANCE.md.
 */

/** In-person class kinds that take online attendance (OPD and online classes do not). */
export const ONLINE_KINDS: readonly SessionRow["kind"][] = ["class", "early_class", "other"];
/** A student may ask until this long after the class ends. */
export const ASK_AFTER_MS = 2 * 24 * 3_600_000;
/** The longest date range one weekday rule may cover. */
export const RULE_MAX_DAYS = 186;
/** The most student and class pairs one assign may make. */
export const ASSIGN_MAX = 5000;

export const NOT_READY = "Online attendance is not switched on yet.";
/** A mark the admin gives is told to the student this long after it counts, so an Undo in that time sends nothing. */
export const NOTICE_GRACE_MS = 2 * 60_000;

export type OnlineRequestRow = {
  id: string;
  cohort_id: string;
  user_id: string;
  session_id: string;
  reason: string | null;
  status: "pending" | "approved" | "declined" | "withdrawn";
  decided_by: string | null;
  decided_at: string | null;
  decision_note: string | null;
  created_at: string;
};

export type OnlineMarkRow = {
  id: string;
  cohort_id: string;
  session_id: string;
  user_id: string;
  session_date: string;
  source: "request" | "admin";
  request_id: string | null;
  batch_id: string | null;
  reason: string | null;
  granted_by: string | null;
  created_at?: string;
  applied_at: string | null;
  outcome: "online" | "in_person" | null;
  /** When the student was told (null: not yet). Absent before the database step. */
  notified_at?: string | null;
};

export type OnlineBatchRow = {
  id: string;
  cohort_id: string;
  kind: "assign" | "decide";
  actor: string | null;
  detail: OnlineBatchDetail;
  created_at: string;
  undone_at: string | null;
};

/** What a batch changed, enough to put it back exactly. */
export type OnlineBatchDetail = {
  reason?: string | null;
  userIds?: string[];
  sessionIds?: string[];
  /** decide: each request's state before. */
  changes?: { id: string; from: OnlineRequestRow["status"]; to: OnlineRequestRow["status"]; decidedBy: string | null; decidedAt: string | null; note: string | null }[];
};

/** An in-person class that takes online attendance. */
export function takesOnline(s: Pick<SessionRow, "kind">): boolean {
  return ONLINE_KINDS.includes(s.kind);
}

/** The last moment a student may ask for a class. */
export function askUntil(s: Pick<SessionRow, "date" | "end_time">): number {
  return sessionTimes({ date: s.date, start: "00:00", end: hhmm(s.end_time) }).endsAt + ASK_AFTER_MS;
}

/** A held mark is written once scanning for the class has closed (so a scan in person can still win). Never for a cancelled class. */
export function markDue(s: Pick<SessionRow, "date" | "start_time" | "end_time" | "status">, now: number): boolean {
  if (s.status === "cancelled") return false;
  return now >= sessionTimes({ date: s.date, start: hhmm(s.start_time), end: hhmm(s.end_time) }).closesAt;
}

export function toOnlineSession(s: SessionRow): ClinicOnlineSession {
  return { id: s.id, date: s.date, start: hhmm(s.start_time), end: hhmm(s.end_time), title: s.title, kind: s.kind };
}

export function toOnlineRequest(r: OnlineRequestRow, s: SessionRow | undefined): ClinicOnlineRequest {
  return {
    id: r.id,
    userId: r.user_id,
    cohortId: r.cohort_id,
    session: s ? toOnlineSession(s) : { id: r.session_id, date: "", start: "", end: "", title: "Class", kind: "class" },
    reason: r.reason,
    status: r.status,
    decidedAt: r.decided_at,
    decisionNote: r.decision_note,
    createdAt: r.created_at,
    canWithdraw: r.status === "pending",
  };
}

/** The attendance row an online mark writes: in at the planned start, out at the planned end, so it is full present and never late. */
export function onlineAttendance(m: Pick<OnlineMarkRow, "id" | "session_id" | "user_id" | "granted_by">, s: Pick<SessionRow, "date" | "start_time" | "end_time">, stamp: string) {
  const t = sessionTimes({ date: s.date, start: hhmm(s.start_time), end: hhmm(s.end_time) });
  return {
    session_id: m.session_id,
    user_id: m.user_id,
    in_at: new Date(t.startsAt).toISOString(),
    out_at: new Date(Math.max(t.endsAt, t.startsAt)).toISOString(),
    in_method: "manual" as const,
    out_method: "manual" as const,
    marked_by: m.granted_by,
    note: null,
    mode: "online" as const,
    online_mark_id: m.id,
    updated_at: stamp,
  };
}

export type AskCheck = { ok: true } | { ok: false; message: string };

/**
 * The classes a student picked: real, of their cohort, in person, required for
 * them, not cancelled, not past the 2 day limit, not asked for already, not
 * attended in person, not on approved leave.
 */
export function checkAsk(input: {
  ids: readonly string[];
  sessions: ReadonlyMap<string, SessionRow>;
  cohortId: string;
  now: number;
  /** Classes with a waiting or approved request. */
  asked: ReadonlySet<string>;
  /** Classes with a declined request. */
  declined: ReadonlySet<string>;
  /** Classes already online present (given by the admin). */
  marked: ReadonlySet<string>;
  /** Classes the student scanned in to. */
  attended: ReadonlySet<string>;
  /** Classes on approved leave. */
  onLeave: ReadonlySet<string>;
}): AskCheck {
  if (!input.ids.length) return { ok: false, message: "Pick at least one class." };
  if (new Set(input.ids).size !== input.ids.length) return { ok: false, message: "A class is picked twice." };
  for (const id of input.ids) {
    const s = input.sessions.get(id);
    if (!s || !s.cohort_ids.includes(input.cohortId)) return { ok: false, message: "One of those classes is not on your schedule." };
    if (s.status === "cancelled") return { ok: false, message: `${s.title} was cancelled, so there is nothing to ask for.` };
    if (!takesOnline(s)) return { ok: false, message: `${s.title} is not an in-person class. Pick an in-person class.` };
    if (!s.compulsory) return { ok: false, message: `${s.title} is optional, so it does not need online attendance.` };
    if (input.now > askUntil(s)) return { ok: false, message: `It is more than 2 days since ${s.title} ended. Ask the admin if you still need it.` };
    if (input.attended.has(id)) return { ok: false, message: `You were present in person for ${s.title}.` };
    if (input.onLeave.has(id)) return { ok: false, message: `You have approved leave for ${s.title}.` };
    if (input.marked.has(id)) return { ok: false, message: `You are already marked online for ${s.title}.` };
    if (input.declined.has(id)) return { ok: false, message: `Your request for ${s.title} was declined. Talk to the admin if you need it changed.` };
    if (input.asked.has(id)) return { ok: false, message: `You already asked for ${s.title}.` };
  }
  return { ok: true };
}

export type Rule = { weekdays: readonly number[]; from: string; to: string };

/** The rule's date range in words when it is not allowed, else null. */
export function ruleProblem(r: Rule): string | null {
  if (!r.weekdays.length) return "Pick at least one weekday.";
  if (r.to < r.from) return "The end date is before the start date.";
  if (daysBetween(r.from, r.to) > RULE_MAX_DAYS) return "Pick at most six months at once.";
  return null;
}

/** In-person classes of a cohort on the rule's weekdays between its dates (both included), not cancelled. */
export function sessionsForRule(sessions: readonly SessionRow[], cohortId: string, r: Rule): SessionRow[] {
  const days = new Set(r.weekdays);
  return sessions
    .filter((s) => s.cohort_ids.includes(cohortId) && takesOnline(s) && s.status === "scheduled" && s.date >= r.from && s.date <= r.to && days.has(weekday(s.date)))
    .sort((a, b) => a.date.localeCompare(b.date) || a.start_time.localeCompare(b.start_time));
}

export type AssignPlan = {
  make: { userId: string; session: SessionRow }[];
  already: number;
  inPerson: number;
  onLeave: number;
};

/**
 * Who gets a new mark: every student and class pair, except one already marked
 * online, one where the student came in person, and one on approved leave.
 */
export function planAssign(input: {
  userIds: readonly string[];
  sessions: readonly SessionRow[];
  /** "session|user" keys. */
  marked: ReadonlySet<string>;
  attended: ReadonlySet<string>;
  onLeave: ReadonlySet<string>;
}): AssignPlan {
  const out: AssignPlan = { make: [], already: 0, inPerson: 0, onLeave: 0 };
  for (const s of input.sessions) {
    for (const userId of input.userIds) {
      const k = pairKey(s.id, userId);
      if (input.marked.has(k)) out.already++;
      else if (input.attended.has(k)) out.inPerson++;
      else if (input.onLeave.has(k)) out.onLeave++;
      else out.make.push({ userId, session: s });
    }
  }
  return out;
}

export const pairKey = (sessionId: string, userId: string) => `${sessionId}|${userId}`;

/** Default dates for the assign screen: today to 30 days on. */
export function defaultRange(today: string): { from: string; to: string } {
  return { from: today, to: addDays(today, 30) };
}
