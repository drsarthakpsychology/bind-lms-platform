/**
 * Every clinic answer goes through one of these before a screen sees it. They
 * read the server's shapes (the `Clinic*` types in src/api/contract.ts) and
 * give the screens' shapes (./contract.ts): a missing list becomes [], a
 * missing number 0, an unknown state a quiet default, so a server that sends
 * a little more or a little less never crashes the app.
 */
import { byName } from "@/admin/find";
import { arr, bool, num, numOr, obj, str, strOr } from "@/admin/safe";
import type * as W from "@/api/contract";
import * as C from "./contract";
import { addDays, isOpdKind, minutesOf, todayIST } from "./logic";
import { readMyPlan, readRanges, readTodayPlan } from "./plan";

type Raw = Record<string, unknown>;
const oneOf = <T extends string>(v: unknown, list: readonly T[], d: T): T => (list.includes(v as T) ? (v as T) : d);
const oneOrNull = <T extends string>(v: unknown, list: readonly T[]): T | null => (list.includes(v as T) ? (v as T) : null);

const KINDS = ["opd_morning", "opd_evening", "class", "online_class", "early_class", "other"] as const;
const BATCHES = ["morning", "evening"] as const;
const LEAVE = ["pending", "approved", "rejected", "cancelled"] as const;

export const ref = (v: unknown): C.Ref => ({ id: str(obj(v).id), name: str(obj(v).name, "Cohort") });

/** The server's per-student status, as the screens' state. `open` says scanning is accepted now. */
export function stateOf(status: unknown, open: boolean, inAt: string | null, outAt: string | null, mark?: unknown): C.AttendState | null {
  // The server's one shared count says how it counts: approved early leave is "left early", never "no scan out".
  if (mark === "left_early" && status !== "in") return "left_early";
  switch (status) {
    case "upcoming":
      return open ? "open" : "upcoming";
    case "in":
      return "in";
    case "present":
      return "done";
    case "late":
      return outAt ? "done" : inAt ? "in" : "missed";
    case "no_scan_out":
      return "no_out";
    case "on_leave":
      return "leave";
    case "absent":
      return "missed";
    case "cancelled":
      return "cancelled";
    case "not_required":
      return inAt ? (outAt ? "done" : "in") : null;
    default:
      return null;
  }
}

/** A session (ClinicSession, or ClinicMySession with `my` for a student). */
/** The check-in line (round 15): only a known state with words; anything else reads as nothing. */
function checkInLine(v: unknown): string | null {
  if (!v || typeof v !== "object") return null;
  const x = v as Record<string, unknown>;
  return (x.state === "stopped" || x.state === "ended") && typeof x.line === "string" && x.line.trim() ? x.line.trim() : null;
}

export function session(v: unknown): C.ClinicSession {
  const r = obj(v);
  const my = r.my && typeof r.my === "object" ? obj(r.my) : null;
  const cancelled = r.status === "cancelled";
  const inAt = my ? strOr(my.inAt) : null;
  const outAt = my ? strOr(my.outAt) : null;
  const state = my ? stateOf(my.status, bool(r.open), inAt, outAt, my.mark) : null;
  const kind = oneOf(r.kind, KINDS, "other");
  return {
    id: str(r.id),
    ...(typeof r.told === "number" ? { told: r.told } : {}),
    date: str(r.date),
    start: str(r.start, "00:00"),
    end: str(r.end, "00:00"),
    kind,
    title: str(r.title),
    place: strOr(r.place),
    ...(r.open === true ? { open: true } : {}),
    link: strOr(r.onlineLink) ?? strOr(r.link),
    ...(strOr(r.recordingLessonId) ? { recording: strOr(r.recordingLessonId)! } : {}),
    compulsory: bool(r.compulsory, !isOpdKind(kind)),
    ...(my && typeof r.required === "boolean" ? { required: r.required } : {}),
    status: cancelled ? "cancelled" : strOr(r.movedFrom) ? "moved" : "scheduled",
    note: strOr(r.note),
    cohortIds: arr<string>(r.cohortIds).map(String),
    batch: oneOrNull(r.batch, BATCHES) ?? (kind === "opd_morning" ? "morning" : kind === "opd_evening" ? "evening" : null),
    // An older server sends no slotId: a timetable session then counts as repeating (with no slot to stop).
    slotId: r.slotId === undefined ? (r.origin === "timetable" ? "" : null) : strOr(r.slotId),
    // Round 15: check-in stopped or the session ended (absent from older servers).
    ...(checkInLine(r.checkIn) ? { checkIn: checkInLine(r.checkIn) } : {}),
    mine: my && state ? { state: cancelled ? "cancelled" : state, inAt, outAt, late: bool(my.late) || my.status === "late", leaveAt: strOr(my.earlyLeaveAt), ...(strOr(my.leaveUndoUntil) ? { leaveUndoUntil: strOr(my.leaveUndoUntil)! } : {}), missedOpd: my.status === "on_leave" && bool(my.missedOpd), ...(my.notMarked === true ? { notMarked: true } : {}), ...(my.casesSent === true ? { casesSent: true } : {}), ...(my.online === true ? { online: true } : {}), ...(my.onlineHeld === true ? { onlineHeld: true } : {}) } : null,
  };
}

/**
 * Which of a student's sessions to show: everything except OPD days they are
 * not assigned to (the server lists the cohort's OPD sessions for everyone).
 */
export function mineOnly(v: unknown): boolean {
  const r = obj(v);
  if (!isOpdKind(str(r.kind))) return true;
  return bool(r.assigned) || bool(r.required) || !!strOr(obj(r.my).inAt);
}

const sortT = <T extends { date: string; start: string }>(rows: T[]) => [...rows].sort((a, b) => (a.date === b.date ? minutesOf(a.start) - minutesOf(b.start) : a.date < b.date ? -1 : 1));

/* ------------------------------------------------------------ student */

/** OPD rounds (optional fields; absent on older servers): the preference card, and the next OPD day with the team. */
export type TodayRound = { prefDue?: { closesAt: string; filled: boolean } | null; nextOpd?: { date: string; batch: C.Batch; start: string | null; end: string | null; teamName: string | null } | null };
const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** Adaptive OPD on Today: only when the server sent it, so an older answer reads exactly as before. */
function todayPlan(r: Record<string, unknown>): { opdPlan?: C.ClinicToday["opdPlan"] } {
  const p = readTodayPlan(r.opdPlan);
  return p ? { opdPlan: p } : {};
}

function todayRound(r: Record<string, unknown>): TodayRound {
  const p = r.prefDue && typeof r.prefDue === "object" ? obj(r.prefDue) : null;
  const n = r.nextOpd && typeof r.nextOpd === "object" ? obj(r.nextOpd) : null;
  // Only when the server sent them, so an older server's answer reads exactly as before.
  return {
    ...("prefDue" in r ? { prefDue: p && str(p.closesAt) ? { closesAt: str(p.closesAt), filled: bool(p.filled) } : null } : {}),
    ...("nextOpd" in r ? { nextOpd: n && DAY.test(str(n.date)) ? { date: str(n.date), batch: oneOf(n.batch, BATCHES, "morning"), start: strOr(n.start), end: strOr(n.end), teamName: strOr(n.teamName) } : null } : {}),
  };
}

export function today(v: unknown): C.ClinicToday & TodayRound {
  const r = obj(v);
  const raw = arr(r.sessions);
  const sessions = sortT(raw.filter(mineOnly).map(session));
  const o = r.opd && typeof r.opd === "object" ? obj(r.opd) : null;
  const opdSession = o ? sessions.find((s) => s.id === strOr(o.sessionId)) : undefined;
  return {
    date: str(r.date, todayIST()),
    note: strOr(r.note),
    sessions,
    opd: o ? { batch: oneOf(o.batch, BATCHES, "morning"), start: str(o.start, opdSession?.start ?? ""), end: str(o.end, opdSession?.end ?? ""), place: opdSession?.place ?? null, sessionId: strOr(o.sessionId) } : null,
    logsDue: num(r.logsDue),
    leavesLeft: numOr(r.leavesLeft),
    ...(typeof r.scan === "boolean" ? { scan: r.scan } : {}),
    ...todayRound(r),
    ...todayPlan(r),
  };
}

export function week(v: unknown): C.ClinicWeek {
  const r = obj(v);
  const days = arr(r.days).map((d) => {
    const o = obj(d);
    const raw = arr(o.sessions);
    return { date: str(o.date), note: strOr(o.note), raw, sessions: sortT(raw.filter(mineOnly).map(session)) };
  });
  const opdDays = days.flatMap((d) =>
    d.raw
      .filter((x) => isOpdKind(str(obj(x).kind)) && bool(obj(x).assigned) && obj(x).status !== "cancelled")
      .map((x) => {
        const s = session(x);
        return { date: d.date, batch: s.batch ?? "morning", start: s.start, end: s.end };
      }),
  );
  return { from: str(r.from), to: str(r.to), days: days.map(({ raw: _r, ...d }) => d), opdDays };
}

export function scanResult(v: unknown): C.ScanResult {
  const r = obj(v);
  return { direction: r.direction === "out" ? "out" : "in", at: str(r.at), session: { id: str(r.sessionId), title: str(r.title, "Session") }, late: bool(r.late), minutes: numOr(r.minutes) };
}

const choice = (v: unknown, fallback: boolean): { allowed: boolean; reason: string | null } => {
  const r = obj(v);
  const reason = typeof r.reason === "string" && r.reason ? r.reason : null;
  return { allowed: typeof r.allowed === "boolean" ? r.allowed : fallback, reason };
};

/** A choice the server did not clearly allow stays off: a broken answer never opens a button. */
export function scanStep(v: unknown): C.ScanStep {
  const r = obj(v);
  const s = obj(r.session);
  const state = oneOf(r.state, ["none", "in", "out"] as const, "none");
  const ms = Date.parse(str(r.ticketExpiresAt)) - Date.parse(str(r.now));
  return {
    ticket: str(r.ticket),
    ticketMs: Number.isFinite(ms) ? Math.max(0, Math.min(ms, 10 * 60_000)) : 0,
    session: { id: str(s.id), title: str(s.title, "Session"), date: str(s.date), start: str(s.start).slice(0, 5), end: str(s.end).slice(0, 5), place: typeof s.place === "string" && s.place ? s.place : null },
    state,
    inAt: typeof r.inAt === "string" ? r.inAt : null,
    outAt: typeof r.outAt === "string" ? r.outAt : null,
    in: choice(r.in, false),
    out: choice(r.out, false),
  };
}

export function markResult(v: unknown): C.MarkResult {
  const r = obj(v);
  return { ...scanResult(v), already: bool(r.already), message: str(r.message) };
}

export function leave(v: unknown): C.LeaveRequest {
  const r = obj(v);
  return {
    id: str(r.id),
    kind: oneOf(r.kind, ["leave", "early", "missed"] as const, "leave"),
    sessions: arr(r.sessions).map((x) => ({ id: str(obj(x).id), title: str(obj(x).title, "Session"), date: str(obj(x).date), start: str(obj(x).start) })),
    reason: str(r.reason),
    leaveAt: strOr(r.leaveAt),
    status: oneOf(r.status, LEAVE, "pending"),
    overLimit: bool(r.overLimit) || bool(r.overLimitNow),
    cost: num(r.cost, r.kind === "early" ? 0 : arr(r.sessions).length),
    adminNote: strOr(r.decisionNote),
    createdAt: str(r.createdAt),
    decidedAt: strOr(r.decidedAt),
  };
}

const balance = (v: unknown) => {
  const b = obj(v);
  return { allowance: num(b.allowance), used: num(b.used), pending: num(b.pending), left: num(b.left) };
};

/** GET /clinic/leave, with the student's sessions from today on to pick from (from the week answers on an older server). */
export function leavePage(v: unknown, weeks: unknown[]): C.LeavePage {
  const r = obj(v);
  const t = todayIST();
  const seen = new Set<string>();
  const mine = Array.isArray(r.upcoming) ? arr(r.upcoming).filter(mineOnly).map(session) : weeks.flatMap((w) => week(w).days.flatMap((d) => d.sessions));
  const upcoming = mine
    .filter((s) => s.date >= t && s.status !== "cancelled" && s.mine && s.mine.state !== "leave" && (s.mine.state !== "done" || s.date > t) && !seen.has(s.id) && !!seen.add(s.id));
  const d = r.daysOff && typeof r.daysOff === "object" ? obj(r.daysOff) : null;
  const today = d ? str(d.today, t) : t;
  const daysOff = d && Array.isArray(d.ranges) ? { ranges: readRanges(d.ranges), editableFrom: str(d.editableFrom, addDays(today, 2)), today, maxDays: Math.max(1, Math.round(num(d.maxDays, 31))), reasonMax: Math.max(20, Math.round(num(d.reasonMax, 300))) } : undefined;
  return { ...balance(r.balance), requests: arr(r.requests).map(leave), upcoming: sortT(upcoming), ...(daysOff ? { daysOff } : {}) };
}

const VISIT: Record<string, C.OpdVisitStatus> = { upcoming: "upcoming", today: "today", due: "to_log", done: "logged", absent: "absent", missed: "absent", on_leave: "leave" };

/** OPD rounds (optional; absent on older servers): the team of that day, and whether it is a day with another team. */
export type OpdVisitRound = C.OpdVisit & { teamName?: string | null; guest?: boolean; teamMateNames?: string[]; travelsWith?: string[]; back?: boolean; backNote?: string | null; /** As the server says it (`status` joins absent and missed). */ state?: W.ClinicVisit["state"] };

export function visit(v: unknown): OpdVisitRound {
  const r = obj(v);
  const log = r.log && typeof r.log === "object" ? obj(r.log) : null;
  const batch = oneOf(r.batch, BATCHES, "morning");
  return { id: str(r.assignmentId) || str(r.id), date: str(r.date), batch, start: str(r.start), end: str(r.end), status: r.sent === true && !log ? "sent" : r.notMarked === true ? "unmarked" : (VISIT[str(r.state)] ?? "upcoming"), cases: log && !log.absent ? num(log.cases) : null, note: log ? strOr(log.note) : null, ...(r.teamName !== undefined ? { teamName: strOr(r.teamName) } : {}), ...(r.guest !== undefined ? { guest: bool(r.guest) } : {}), ...(r.teamMateNames !== undefined ? { teamMateNames: arr<unknown>(r.teamMateNames).map((n) => str(n)).filter(Boolean) } : {}), ...(Array.isArray(r.travelsWith) ? { travelsWith: arr<unknown>(r.travelsWith).map((n) => str(n)).filter(Boolean) } : {}), ...(r.back === true ? { back: true, backNote: strOr(r.backNote) } : {}), ...(str(r.state) in VISIT ? { state: str(r.state) as W.ClinicVisit["state"] } : {}) };
}

export function opdPage(v: unknown): C.OpdPage & { visits: OpdVisitRound[] } {
  const r = obj(v);
  const q = obj(r.quota);
  const extras = arr(q.extras).reduce<number>((n, x) => n + num(obj(x).count), 0);
  const visits = sortT(arr(r.visits).map(visit));
  // Adaptive OPD (absent on older servers and before the database update).
  const plan = readMyPlan(r.plan);
  return { batch: oneOrNull(r.batch, BATCHES), batchLocked: !bool(r.canChooseBatch), total: num(q.total, num(q.base) + extras), extras, done: num(q.done), casesPerVisit: num(r.casesPerVisit, 2), visits, ...(plan ? { plan } : {}) };
}

/** What a certificate needs, in percent: the batch's own setting, 80 until the server sends one. */
export const neededPct = (v: unknown): number => (typeof v === "number" && v >= 0 && v <= 100 ? Math.round(v) : 80);

export function attendance(v: unknown): C.MyAttendance {
  const r = obj(v);
  const s = obj(r.summary);
  const rows = sortT(arr(r.sessions).filter(mineOnly).map(session))
    .filter((x) => x.mine && (x.mine.state !== "upcoming" || x.mine.notMarked || x.mine.casesSent) && x.mine.state !== "open" && x.status !== "cancelled")
    .reverse()
    .map((x) => ({ sessionId: x.id, date: x.date, start: x.start, end: x.end, title: x.title || "Session", kind: x.kind, state: x.mine!.state, inAt: x.mine!.inAt, outAt: x.mine!.outAt, late: x.mine!.late, missedOpd: x.mine!.missedOpd, ...(x.mine!.notMarked ? { notMarked: true } : {}), ...(x.mine!.casesSent ? { casesSent: true } : {}), ...(x.mine!.online ? { online: true } : {}), ...(x.mine!.onlineHeld ? { onlineHeld: true } : {}), ...(x.recording ? { recording: x.recording } : {}), ...(x.required === undefined ? {} : { required: x.required }) }));
  // Every number comes from the server's one shared count. An older server sends no `counted`: fall back to its own numbers.
  const late = num(s.late);
  const leftEarly = num(s.leftEarly);
  const hasCount = typeof s.counted === "number";
  const counted = hasCount ? num(s.counted) : Math.max(0, num(s.required) - num(s.onLeave));
  const came = hasCount ? num(s.countedPresent) : Math.min(num(s.attended), counted);
  const present = typeof s.present === "number" ? num(s.present) : Math.max(0, num(s.attended) - late);
  const online = num(s.online);
  return { pct: numOr(s.percent), present, leftEarly, came, counted, late, missed: num(s.absent), onLeave: num(s.onLeave), noOut: num(s.noScanOut), total: num(s.required), minutes: num(s.minutes), needed: neededPct(r.attendanceMin ?? s.attendanceMin), rows, ...(online > 0 ? { online } : {}) };
}

/* --------------------------------------------------------------- admin */

const counts = (v: unknown): C.SessionCounts => {
  const r = obj(v);
  const expected = num(r.expected);
  const inn = num(r.in);
  const out = num(r.out);
  const leave = num(r.onLeave ?? r.leave);
  return { expected, in: inn, out, late: num(r.late), leave, missing: r.missing !== undefined ? num(r.missing) : Math.max(0, expected - inn - out - leave) };
};

const TRACK_STATES: C.Tracking["state"][] = ["legacy", "not_started", "tracking", "stopped", "ended", "closed", "cancelled"];
/** The admin's Start tracking, or null from an older server. */
export function tracking(v: unknown): C.Tracking | null {
  if (!v || typeof v !== "object") return null;
  const r = obj(v);
  const state = TRACK_STATES.includes(r.state as C.Tracking["state"]) ? (r.state as C.Tracking["state"]) : "legacy";
  return { ready: bool(r.ready), state, startedAt: strOr(r.startedAt), stoppedAt: strOr(r.stoppedAt), line: str(r.line), onTimeUntil: strOr(r.onTimeUntil), canStart: bool(r.canStart), endedAt: strOr(r.endedAt), canEnd: r.canEnd === true, canReopen: r.canReopen === true };
}

export const adminSession = (v: unknown): C.AdminSession => ({ ...session(v), counts: counts(obj(v).counts), tracking: tracking(obj(v).tracking), removable: obj(v).removable === true, removeKeeps: obj(v).removeKeeps === "open" || obj(v).removeKeeps === "repeats" ? (obj(v).removeKeeps as "open" | "repeats") : null });

/** GET /clinic/admin/sessions?from=&to=: the calendar's month, in start order. */
export const sessionMonth = (v: unknown): C.AdminSession[] => sortT(arr(obj(v).sessions).map(adminSession));

/** GET /clinic/admin/overview, with today's note from GET /clinic/admin/sessions. */
export function adminToday(v: unknown, sessions?: unknown): C.AdminClinicToday {
  const r = obj(v);
  const today = str(r.today, todayIST());
  const date = str(r.date, today);
  const note = arr(obj(sessions).notes).map(obj).find((n) => n.date === date);
  return {
    cohorts: arr(r.cohorts).map((c) => ({ ...ref(c), ...(obj(c).ended ? { ended: true } : {}) })).filter((c) => c.id),
    older: arr(r.older).map(ref).filter((c) => c.id),
    cohortId: strOr(r.cohortId),
    date,
    today,
    sessionDays: arr<string>(r.sessionDays).map(String),
    note: note ? strOr(note.note) : null,
    sessions: sortT(arr(r.sessions).map(adminSession)),
    pendingLeaves: num(r.pendingLeave),
    logsDue: num(r.logsDue),
    toMark: arr(r.toMark).map(obj).filter((x) => x.sessionId && x.label).map((x) => ({ sessionId: str(x.sessionId), label: str(x.label), waiting: num(x.waiting) })),
    needsDay: arr(r.needsDay).map(obj).filter((x) => x.userId).map((x) => ({ userId: str(x.userId), name: strOr(x.name), dates: arr(x.dates).map(String) })),
    canWrite: bool(r.canWrite),
    lastSession: r.lastSession && typeof r.lastSession === "object" && str(obj(r.lastSession).date) ? session(r.lastSession) : null,
  };
}

function rosterState(status: unknown, outAt: string | null, inAt: string | null, mark?: unknown): C.RosterState {
  if (mark === "left_early" && status !== "in") return "left_early";
  switch (status) {
    case "in":
      return "in";
    case "present":
      return "out";
    case "late":
      return outAt ? "out" : inAt ? "in" : "missing";
    case "no_scan_out":
      return "no_out";
    case "on_leave":
      return "leave";
    default:
      return inAt ? (outAt ? "out" : "in") : "missing";
  }
}

/** GET /clinic/admin/sessions/:id/attendance */
export function sessionDetail(v: unknown): C.AdminSessionDetail {
  const r = obj(v);
  const roster = arr(r.rows)
    .map(obj)
    .filter((o) => o.status !== "not_required" || !!o.inAt)
    .map((o) => {
      const inAt = strOr(o.inAt);
      const outAt = strOr(o.outAt);
      return { studentId: str(o.userId), name: str(o.name, str(o.roll, "Student")), roll: strOr(o.roll), state: rosterState(o.status, outAt, inAt, o.mark), inAt, outAt, late: bool(o.late) || o.status === "late", manual: bool(o.manual), ...(o.how === "scanned" || o.how === "typed" ? { how: o.how as "scanned" | "typed" } : {}), ...(arr(o.backs).length ? { backs: arr(o.backs).map((b) => ({ left: str(obj(b).left), back: str(obj(b).back) })).filter((b) => b.left && b.back) } : {}), note: strOr(o.note), leaveAt: strOr(o.earlyLeaveAt), onTime: bool(o.onTime), onTimeBy: strOr(o.onTimeBy), onTimeAt: strOr(o.onTimeAt), ...(o.online === true ? { online: true } : {}), ...(o.onlineHeld === true ? { onlineHeld: true } : {}), ...(o.markedAbsent === true ? { markedAbsent: true } : {}), ...(o.missedOpd === true ? { missedOpd: true } : {}), ...(sessionVisit(o.visit) ? { visit: sessionVisit(o.visit)! } : {}) };
    })
    .sort(byName);
  const t = tracking(r.tracking);
  const ec = r.endCounts && typeof r.endCounts === "object" ? obj(r.endCounts) : null;
  return { session: { ...session(r.session), counts: counts(r.counts), tracking: t }, roster, open: bool(r.open), lateMinutes: num(r.lateMinutes, 10), tracking: t, endCounts: ec ? { checkOut: num(ec.checkOut), checkedIn: num(ec.checkedIn), expected: num(ec.expected) } : null, canApprove: typeof r.canApprove === "boolean" ? r.canApprove : null };
}

/** What a student sent for that OPD day. */
function sessionVisit(v: unknown): C.SessionVisit | null {
  if (!v || typeof v !== "object") return null;
  const r = obj(v);
  return { state: oneOf(r.state, ["to_send", "waiting", "sent_back", "accepted"] as const, "to_send"), cases: numOr(r.cases), paperId: strOr(r.paperId), note: strOr(r.note), files: arr(r.files).map((f) => ({ paperId: str(obj(f).paperId), name: strOr(obj(f).name), caseNo: numOr(obj(f).caseNo) })).filter((f) => f.paperId), ...(str(r.same) ? { same: str(r.same) } : {}), ...(r.noCase && typeof r.noCase === "object" ? { noCase: { note: strOr(obj(r.noCase).note) } } : {}) };
}

/**
 * POST .../attendance (one mark by hand): the list now, and whether this mark
 * CREATED the check-in or check-out. `made` is null from a server that does
 * not say (then nothing is claimed either way, and no Undo is offered).
 */
export function handMarkResult(v: unknown): { live: C.AdminSessionDetail; made: boolean | null } {
  const m = obj(v).madeMark;
  return { live: sessionDetail(v), made: typeof m === "boolean" ? m : null };
}

/** POST .../attendance/bulk and .../attendance/on-time: how many changed, and the list now. `made`: whose check-in or check-out this call created (null when the server does not say). */
export function bulkResult(v: unknown): { changed: number; skipped: number; live: C.AdminSessionDetail; onTimeSaved: boolean; outLater: boolean; made: string[] | null; undoId: string | null; onLeave: string[] } {
  const r = obj(v);
  const strings = (x: unknown) => (Array.isArray(x) ? x.filter((y): y is string => typeof y === "string") : []);
  return { changed: num(r.changed), skipped: num(r.skipped), live: sessionDetail(r.live), onTimeSaved: r.onTimeSaved !== false, outLater: r.outLater === true, made: Array.isArray(r.made) ? r.made.filter((x): x is string => typeof x === "string") : null, undoId: strOr(r.undoId), onLeave: strings(r.onLeave) };
}

/** GET /clinic/admin/attendance/sessions */
export function sessionList(v: unknown): C.SessionList {
  const r = obj(v);
  return { from: str(r.from), to: str(r.to), sessions: arr(r.sessions).map(adminSession) };
}

/** GET .../attendance/csv */
export function csvFile(v: unknown): { filename: string; csv: string } {
  const r = obj(v);
  return { filename: str(r.filename, "attendance.csv"), csv: str(r.csv) };
}

export function showCode(v: unknown): C.ShowCode {
  const r = obj(v);
  return { qr: str(r.qr), code: str(r.code), validUntil: str(r.validUntil), refreshInMs: num(r.refreshInMs, 30_000) };
}

/** GET /clinic/admin/trackers: everyone's leaves, cases, visits and attendance. */
export function trackers(v: unknown): C.ClinicStudents {
  const r = obj(v);
  return {
    cohortId: strOr(r.cohortId),
    attendanceMin: Math.max(0, Math.min(100, Math.round(num(r.attendanceMin, 80)))),
    items: arr(r.rows)
      .map((x) => {
        const o = obj(x);
        const a = obj(o.attendance);
        const l = balance(o.leave);
        const q = obj(o.cases);
        const vs = obj(o.visits);
        const extras = arr(q.extras).reduce<number>((n, e) => n + num(obj(e).count), 0);
        return {
          studentId: str(o.userId),
          name: str(o.name, str(o.roll, "Student")),
          roll: strOr(o.roll),
          batch: oneOrNull(o.batch, BATCHES),
          leaveAllowance: l.allowance,
          leavesUsed: l.used,
          leavesLeft: l.left,
          opdTotal: num(q.total),
          extras,
          ...(extras ? { extraList: arr(q.extras).map((e) => ({ id: strOr(obj(e).id), count: num(obj(e).count), note: strOr(obj(e).note) })) } : {}),
          casesDone: num(q.done),
          visits: num(vs.done),
          absences: num(vs.absent) + num(vs.missed),
          attendancePct: numOr(a.percent),
          unsubmitted: num(vs.due),
          ...(o.opd === false ? { opd: false as const } : {}),
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}

export function slot(v: unknown): C.Slot {
  const r = obj(v);
  return { id: str(r.id), weekday: C.weekdayFrom(num(r.weekday, 1)), kind: oneOf(r.kind, KINDS, "class"), title: str(r.title), start: str(r.start, "00:00"), end: str(r.end, "00:00"), place: strOr(r.place), link: strOr(r.onlineLink), cohortIds: arr<string>(r.cohortIds).map(String), compulsory: bool(r.compulsory, true), validFrom: strOr(r.validFrom), validTo: strOr(r.validTo) };
}

/** GET /clinic/admin/timetable and GET /clinic/admin/sessions (the next two weeks). */
export function timetable(slots: unknown, sessions: unknown): C.Timetable {
  const s = arr(obj(slots).slots)
    .filter((x) => obj(x).active !== false)
    .map(slot)
    .sort((a, b) => C.WEEKDAYS.indexOf(a.weekday) - C.WEEKDAYS.indexOf(b.weekday) || minutesOf(a.start) - minutesOf(b.start));
  return { slots: s, upcoming: sortT(arr(obj(sessions).sessions).map(adminSession)) };
}

export function opdSettings(v: unknown): C.OpdSettings {
  const r = obj(v);
  const seats = obj(r.seats);
  const t = todayIST();
  return {
    from: str(r.startDate, t),
    to: str(r.endDate, addDays(t, 56)),
    casesPerVisit: num(r.casesPerVisit, 2),
    seats: Object.fromEntries(C.WEEKDAYS.map((w) => [w, { morning: num(obj(seats[String(C.weekdayNumber(w))]).morning), evening: num(obj(seats[String(C.weekdayNumber(w))]).evening) }])) as C.OpdSettings["seats"],
    lateMinutes: num(r.lateMinutes, 10),
    holidays: arr<string>(r.holidays).map(String),
    freezeDays: num(r.freezeDays, 2),
  };
}

/** The screens' settings as the server's ClinicOpdSettings body. */
export function settingsBody(cohortId: string, s: C.OpdSettings): Raw {
  return {
    cohortId,
    seats: Object.fromEntries(C.WEEKDAYS.map((w) => [String(C.weekdayNumber(w)), { morning: s.seats[w].morning, evening: s.seats[w].evening }])),
    casesPerVisit: s.casesPerVisit,
    startDate: s.from || null,
    endDate: s.to || null,
    lateMinutes: s.lateMinutes,
    holidays: s.holidays,
    freezeDays: s.freezeDays,
  };
}

export function plan(v: unknown): C.OpdPlan {
  const r = obj(v);
  const t = todayIST();
  const days = arr(r.days).map((d) => {
    const o = obj(d);
    const side = (b: unknown) => {
      const x = obj(b);
      return { seats: num(x.seats), people: arr(x.people).map((p) => ({ assignmentId: str(obj(p).assignmentId), studentId: str(obj(p).userId), name: str(obj(p).name, "Student"), fixed: str(o.date) < t, source: oneOf(obj(p).source, ["kept", "new", "moved"] as const, "kept") })) };
    };
    const m = side(o.morning);
    const e = side(o.evening);
    return { date: str(o.date), morning: m.people, evening: e.people, seats: { morning: m.seats, evening: e.seats } };
  });
  const status = bool(r.hasDraft) || r.state === "draft" ? "draft" : days.some((d) => d.morning.length || d.evening.length) ? "published" : "none";
  return {
    status,
    days,
    short: arr(r.short).map((x) => ({ studentId: str(obj(x).userId), name: str(obj(x).name, "Student"), visits: num(obj(x).visits) })),
    noBatch: arr(r.noBatch).map((x) => ({ studentId: str(obj(x).userId), name: str(obj(x).name, "Student") })),
  };
}
