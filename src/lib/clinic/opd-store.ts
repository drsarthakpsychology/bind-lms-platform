/**
 * OPD planner data layer: pure mapping between database rows and the engine.
 *
 * No database, no network, no clock: the caller (WP3 load.ts / run.ts) reads the
 * rows of ONE cohort, passes `now`, and gets back the `EngineInput`; after
 * `planOpd` and `checkPlan` it turns the output into the arguments of the
 * database function `clinic_opd_apply` (supabase/migrations_pending/2026_12_20_opd_adaptive.sql)
 * and into the run row's summary.
 *
 * Row types mirror the columns of that SQL file (snake_case, as Supabase returns them).
 */
import type { ClinicSeats } from "@/lib/app-api/contract";
import { CLINIC_BATCHES } from "./types";
import { addDays, dateRange, daysBetween, isDate, localDate, weekday } from "./time";
import type {
  ChangeCode,
  EngineChange,
  EngineDay,
  EngineInput,
  EngineOutput,
  EngineRules,
  EngineSession,
  EngineStudent,
  Priority,
  SeatRef,
  Shift,
  ShiftChoice,
  StudentStatus,
  Violation,
} from "./engine/types";

/* ------------------------------------------------------------------ rows */

export type EngineMode = "off" | "review" | "auto";
export type DurationKey = "1m" | "2m" | "3m" | "other";

/** clinic_opd_settings (the columns the planner reads). */
export type OpdSettingsRow = {
  cohort_id: string;
  seats: ClinicSeats;
  start_date: string | null;
  end_date: string | null;
  holidays: string[] | null;
  engine_mode: EngineMode;
  hold_days: number;
  notice_days: number;
  change_budget: number;
  min_gain_days: number;
  max_per_week: number;
  bump: "off" | "high_only";
  /** numeric comes back from Supabase as a number or a string. */
  expected_cases_per_visit: number | string;
  engine_seed: number | string;
  plan_version: number;
  dirty_at: string | null;
  last_applied_hash: string | null;
  doc_grace_days?: number;
};

/** clinic_opd_start_rules */
export type OpdStartRuleRow = { duration_key: DurationKey; start_date: string };

/** clinic_opd_students (students can read their own row, so nothing staff-only is here). */
export type OpdStudentRow = {
  user_id: string;
  status: "active" | "on_hold" | "finished_by_admin" | "withdrawn";
  duration_key: DurationKey | null;
  duration_weeks: number | null;
  shift: ShiftChoice | null;
  start_override: string | null;
  end_override: string | null;
  /**
   * On the cohort's OPD list (2026_12_20_opd_refill.sql): true on it (asked to
   * fill OPD preferences), false taken off by an admin (never planned, never
   * asked), null or absent not decided (as before the list).
   */
  on_list?: boolean | null;
  /**
   * Whether this student's extra-day cases count toward the required total
   * (true, default: count together) or stay separate (false). Absent on older
   * rows and before the extras step: read as true.
   */
  extra_cases_count?: boolean | null;
};

/** clinic_opd_student_staff: staff-only details (priority, note, cases per visit set by an admin). */
export type OpdStudentStaffRow = {
  user_id: string;
  priority: Priority;
  cases_per_visit_override: number | string | null;
  note?: string | null;
};

/** cohort_members, plus the older time-of-day pick (clinic_opd_prefs.batch) when there is one. */
export type OpdMemberRow = { user_id: string; added_at: string; batch?: Shift | null };

/** clinic_opd_away */
export type OpdAwayRow = { user_id: string; date: string; kind: "away" | "blocked"; /** From an approved stretch of days away (not a row of its own). */ range?: true };

/** clinic_case_quotas base and the sum of clinic_case_extras. */
export type OpdQuotaRow = { user_id: string; base: number | null; extras: number };

/** clinic_opd_assignments (published rows of the cohort). */
export type OpdAssignmentRow = {
  id: string;
  user_id: string;
  date: string;
  batch: Shift;
  state?: "draft" | "published";
  origin: "legacy" | "round" | "engine" | "admin" | null;
  pinned: boolean | null;
  /** 'extra' for a voluntary extra day; absent on older rows (read as 'regular'). */
  kind?: "regular" | "extra";
  extra_id?: string | null;
};

/** clinic_case_logs (only the fields the planner needs). */
export type OpdCaseLogRow = { assignment_id: string; user_id: string; cases: number; absent: boolean };

/** clinic_case_records (only the fields the planner needs). `assignment_id` is present for opd cases (absent for offline/admin). */
export type OpdCaseRecordRow = { user_id: string; source: "opd" | "offline" | "admin"; completion: "completed" | "verified" | "void"; assignment_id?: string | null };

/** clinic_opd_events of assignment changes (the last 7 days is enough). */
export type OpdEventRow = {
  user_id: string | null;
  entity: string;
  action: string;
  auto: boolean;
  counts_to_budget: boolean;
  from_date: string | null;
  created_at: string;
};

/** A cancelled OPD session (clinic_sessions with kind opd_morning or opd_evening and status cancelled). */
export type OpdCancelledRow = { date: string; batch: Shift };

/** Everything for one cohort, as read. */
export type OpdBundle = {
  cohortId: string;
  settings: OpdSettingsRow;
  startRules: readonly OpdStartRuleRow[];
  members: readonly OpdMemberRow[];
  profiles: readonly OpdStudentRow[];
  /** Staff-only rows; a student with none is Normal priority. */
  staff: readonly OpdStudentStaffRow[];
  away: readonly OpdAwayRow[];
  /** Approved leave dates per student. */
  leave: Readonly<Record<string, readonly string[]>>;
  quotas: readonly OpdQuotaRow[];
  assignments: readonly OpdAssignmentRow[];
  logs: readonly OpdCaseLogRow[];
  records: readonly OpdCaseRecordRow[];
  /** Assignment ids the student scanned in for (attended), logged or not. */
  attended: ReadonlySet<string>;
  events: readonly OpdEventRow[];
  cancelled: readonly OpdCancelledRow[];
  teams: Readonly<Record<string, string>>;
  /** Students who travel together: each linked student's group id (admin links only). Optional: none before the update. */
  pairs?: Readonly<Record<string, string>>;
  /** True once the travel pairs table exists (2026_12_20_opd_pairs_mail.sql). */
  pairsReady?: boolean;
};

/* --------------------------------------------------------------- helpers */

/** Days in an internship length. Null when unknown. */
export function durationDays(key: DurationKey | null | undefined, weeks: number | null | undefined): number | null {
  switch (key) {
    case "1m":
      return 30;
    case "2m":
      return 60;
    case "3m":
      return 90;
    case "other":
      return typeof weeks === "number" && Number.isFinite(weeks) && weeks >= 1 ? Math.floor(weeks) * 7 : null;
    default:
      return null;
  }
}

const num = (v: unknown): number | null => {
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
};
const later = (a: string, b: string) => (a > b ? a : b);

/** The planner rules of a cohort. */
export function rulesFromSettings(s: OpdSettingsRow): EngineRules {
  return {
    holdDays: s.hold_days,
    noticeDays: s.notice_days,
    changeBudget: s.change_budget,
    minGainDays: s.min_gain_days,
    expectedCasesPerVisit: num(s.expected_cases_per_visit) ?? 2,
    maxPerWeek: s.max_per_week,
    bump: s.bump,
    cohortEnd: s.end_date ?? null,
  };
}

/** The seed as a 32-bit number (bigint comes back as a string or a number). */
export function seedOf(s: Pick<OpdSettingsRow, "engine_seed">): number {
  return (num(s.engine_seed) ?? 0) >>> 0;
}

/**
 * Every Monday to Saturday session from `from` to `to` whose weekday has seats
 * for that time of day. Holidays and cancelled sessions stay in the list as
 * closed, so the engine can name why a day was removed.
 */
export function sessionsFor(input: { seats: ClinicSeats; holidays: readonly string[]; cancelled: readonly OpdCancelledRow[]; from: string; to: string }): EngineSession[] {
  if (!isDate(input.from) || !isDate(input.to) || input.from > input.to || daysBetween(input.from, input.to) > 800) return [];
  const holidays = new Set(input.holidays);
  const cancelled = new Set(input.cancelled.map((c) => `${c.date}|${c.batch}`));
  const out: EngineSession[] = [];
  for (const date of dateRange(input.from, input.to)) {
    if (weekday(date) === 0) continue;
    const row = input.seats[String(weekday(date))];
    if (!row) continue;
    for (const batch of CLINIC_BATCHES) {
      if (row[batch] === undefined) continue;
      const seats = Math.max(0, Math.floor(Number(row[batch] ?? 0)) || 0);
      if (holidays.has(date)) out.push({ date, batch, seats, open: false, closedReason: "holiday" });
      else if (cancelled.has(`${date}|${batch}`)) out.push({ date, batch, seats, open: false, closedReason: "cancelled" });
      else out.push({ date, batch, seats, open: true });
    }
  }
  return out;
}

/** First OPD date: the student's override, else the start rule for their length, else the cohort OPD start; never before they joined. */
export function startDateFor(p: Pick<OpdStudentRow, "start_override" | "duration_key"> | null, rules: readonly OpdStartRuleRow[], cohortStart: string | null, joinedOn: string): string {
  const rule = p?.duration_key ? rules.find((r) => r.duration_key === p.duration_key)?.start_date : undefined;
  const pick = p?.start_override ?? rule ?? cohortStart ?? joinedOn;
  return later(pick, joinedOn);
}

/** Internship end (inclusive): the override, else start plus the length less one day. Null when the length is unknown. */
export function endDateFor(p: Pick<OpdStudentRow, "end_override" | "duration_key" | "duration_weeks"> | null, startDate: string): string | null {
  if (p?.end_override) return p.end_override;
  const days = durationDays(p?.duration_key, p?.duration_weeks);
  return days ? addDays(startDate, days - 1) : null;
}

/** The cohort uses an OPD list once any student is on it or taken off it; before that everyone is planned as before. */
export function opdListInUse(profiles: readonly Pick<OpdStudentRow, "on_list">[]): boolean {
  return profiles.some((p) => p.on_list === true || p.on_list === false);
}

/** One answer the planner needs from a student (the names of the availability form's fields). */
export type OpdPrefField = "durationKey" | "durationWeeks" | "shift";

/**
 * "OPD preferences complete": the one rule, used by the planner, the student's
 * plan card, the board and the must-fill pop-up. Students answer only the time
 * of day (the older morning or evening pick counts), the dates they cannot come
 * and, where offered, the weekdays they can come. Dates away and weekdays are
 * optional (none means any open day). The internship length is set by the
 * admin and is never asked of the student (owner, 20 Dec 2026): with no length
 * the student is planned to the cohort's end. Empty: complete.
 */
export function missingOpdPrefs(p: (Pick<OpdStudentRow, "shift"> & Partial<Pick<OpdStudentRow, "duration_key" | "duration_weeks">>) | null, fallbackShift: Shift | null | undefined): OpdPrefField[] {
  return p?.shift ?? fallbackShift ? [] : ["shift"];
}

/**
 * The status the engine sees: needs_details when the time of day is
 * missing. Once any student of the cohort is on or off the OPD list
 * (`listInUse`, see opdListInUse), only ticked students are planned.
 */
export function statusFor(p: Pick<OpdStudentRow, "status" | "duration_key" | "duration_weeks" | "shift" | "on_list"> | null, fallbackShift: Shift | null | undefined, listInUse = false): StudentStatus {
  // Taken off the OPD list by an admin, or (once the cohort has an OPD list) not ticked: out of planning, like a closed OPD.
  if (p?.on_list === false || (listInUse && p?.on_list !== true)) return "withdrawn";
  if (p && p.status !== "active") return p.status;
  if (missingOpdPrefs(p, fallbackShift).length) return "needs_details";
  return "active";
}

const MS_7D = 7 * 86_400_000;
const MS_48H = 48 * 3_600_000;
const FREED = new Set(["removed", "moved"]);

/** Automatic moves of the student's days in the last 7 days that used the weekly limit. */
export function recentAutoMoves(events: readonly OpdEventRow[], userId: string, now: number): number {
  return events.filter((e) => e.user_id === userId && e.entity === "assignment" && e.auto && e.counts_to_budget && now - Date.parse(e.created_at) < MS_7D).length;
}

/** Dates freed for the student by automatic runs in the last 48 hours (not given back). */
export function recentlyFreed(events: readonly OpdEventRow[], userId: string, now: number): string[] {
  const out = new Set<string>();
  for (const e of events) {
    if (e.user_id !== userId || e.entity !== "assignment" || !e.auto || !FREED.has(e.action) || !e.from_date) continue;
    if (now - Date.parse(e.created_at) < MS_48H) out.add(e.from_date);
  }
  return [...out].sort();
}

/* ----------------------------------------------------------- input build */

/** The last date anyone could be planned: cohort OPD end, else the latest student end, else 26 weeks. */
export function planningEnd(today: string, cohortEnd: string | null, studentEnds: readonly (string | null)[]): string {
  if (cohortEnd) return later(cohortEnd, today);
  const ends = studentEnds.filter((d): d is string => !!d);
  if (ends.length) return later(ends.reduce((a, b) => later(a, b)), today);
  return addDays(today, 26 * 7);
}

/**
 * The engine input for one cohort. De-duplicates students, days and sessions
 * (the engine refuses duplicates) and never sends negative counts.
 * Days are sent from the Monday of the current week on, so the weekly limit is counted.
 */
export function buildEngineInput(b: OpdBundle, now: number): EngineInput {
  const today = localDate(now);
  const rules = rulesFromSettings(b.settings);
  const profiles = new Map(b.profiles.map((p) => [p.user_id, p]));
  const staff = new Map(b.staff.map((p) => [p.user_id, p]));
  const quotas = new Map(b.quotas.map((q) => [q.user_id, q]));
  const members = new Map<string, OpdMemberRow>();
  for (const m of b.members) if (!members.has(m.user_id)) members.set(m.user_id, m);

  const awayBy = new Map<string, Set<string>>();
  for (const a of b.away) (awayBy.get(a.user_id) ?? awayBy.set(a.user_id, new Set()).get(a.user_id)!).add(a.date);

  // Extra (voluntary) days: by default their cases count toward the required total, but a
  // student switched to "stay separate" (extra_cases_count false) keeps them out of `done` and
  // `visitsLogged`, so the planner builds their required total from the regular days alone.
  const extraIds = new Set(b.assignments.filter((a) => a.kind === "extra").map((a) => a.id));
  const separateUsers = new Set(b.profiles.filter((p) => p.extra_cases_count === false).map((p) => p.user_id));
  const separatedCase = (r: { user_id: string; assignment_id?: string | null }) => Boolean(r.assignment_id && extraIds.has(r.assignment_id) && separateUsers.has(r.user_id));

  const done = new Map<string, number>();
  for (const r of b.records) if (r.completion !== "void" && !separatedCase(r)) done.set(r.user_id, (done.get(r.user_id) ?? 0) + 1);

  const logged = new Map(b.logs.map((l) => [l.assignment_id, l]));
  const visitsLogged = new Map<string, number>();
  for (const l of b.logs) if (!l.absent && !separatedCase(l)) visitsLogged.set(l.user_id, (visitsLogged.get(l.user_id) ?? 0) + 1);

  const weekStart = addDays(today, -((weekday(today) + 6) % 7));
  const seenDay = new Set<string>();
  const seenUserDate = new Set<string>();
  const current: EngineDay[] = [];
  for (const a of [...b.assignments].sort((x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : 0))) {
    if ((a.state ?? "published") !== "published" || !members.has(a.user_id) || a.date < weekStart) continue;
    const k = `${a.user_id}|${a.date}`;
    if (seenDay.has(a.id) || seenUserDate.has(k)) continue;
    seenDay.add(a.id);
    seenUserDate.add(k);
    current.push({
      id: a.id,
      userId: a.user_id,
      date: a.date,
      batch: a.batch,
      pinned: !!a.pinned,
      logged: logged.has(a.id),
      attended: !logged.has(a.id) && b.attended.has(a.id),
      origin: a.origin ?? "legacy",
    });
  }

  const students: EngineStudent[] = [];
  const listInUse = opdListInUse(b.profiles);
  for (const [userId, m] of [...members].sort(([x], [y]) => (x < y ? -1 : 1))) {
    const p = profiles.get(userId) ?? null;
    const joinedOn = localDate(Date.parse(m.added_at));
    const startDate = startDateFor(p, b.startRules, b.settings.start_date, joinedOn);
    const q = quotas.get(userId);
    const required = q && typeof q.base === "number" && Number.isFinite(q.base) ? Math.max(0, q.base + (q.extras || 0)) : Number.NaN;
    const doneN = done.get(userId) ?? 0;
    const visits = visitsLogged.get(userId) ?? 0;
    const st = staff.get(userId);
    const own = num(st?.cases_per_visit_override);
    const perVisit = own ?? (visits > 0 ? doneN / visits : null);
    const fallback = num(b.settings.expected_cases_per_visit) ?? 2;
    const unlogged = current.filter((d) => d.userId === userId && d.attended).length;
    students.push({
      userId,
      status: statusFor(p, m.batch, listInUse),
      priority: st?.priority ?? "normal",
      shift: p?.shift ?? m.batch ?? "both",
      startDate,
      endDate: endDateFor(p, startDate),
      away: [...(awayBy.get(userId) ?? [])].sort(),
      leave: [...new Set(b.leave[userId] ?? [])].sort(),
      required,
      done: doneN,
      inFlight: Math.max(0, unlogged * (perVisit && perVisit > 0 ? perVisit : fallback)),
      expectedCasesPerVisit: perVisit && perVisit > 0 ? perVisit : null,
      teamId: b.teams[userId] ?? null,
      ...(b.pairs?.[userId] ? { pairId: b.pairs[userId] } : {}),
      recentAutoMoves: recentAutoMoves(b.events, userId, now),
      recentlyFreed: recentlyFreed(b.events, userId, now),
    });
  }

  const to = planningEnd(today, b.settings.end_date, students.map((s) => s.endDate));
  return {
    today,
    seed: seedOf(b.settings),
    rules,
    sessions: sessionsFor({ seats: b.settings.seats, holidays: b.settings.holidays ?? [], cancelled: b.cancelled, from: weekStart, to }),
    holidays: [...new Set(b.settings.holidays ?? [])].sort(),
    cancelled: dedupeSeats(b.cancelled),
    students,
    current,
  };
}

function dedupeSeats(rows: readonly SeatRef[]): SeatRef[] {
  const seen = new Map<string, SeatRef>();
  for (const r of rows) seen.set(`${r.date}|${r.batch}`, { date: r.date, batch: r.batch });
  return [...seen.values()].sort((a, b) => (`${a.date}|${a.batch}` < `${b.date}|${b.batch}` ? -1 : 1));
}

/* ----------------------------------------------------------- output map */

/** One history row for clinic_opd_apply (`p_events`). */
export type ApplyEvent = {
  user_id: string | null;
  entity: "assignment";
  action: "added" | "removed" | "moved";
  code: ChangeCode;
  auto: boolean;
  counts_to_budget: boolean;
  forced: boolean;
  assignment_id: string | null;
  from_date: string | null;
  from_batch: Shift | null;
  to_date: string | null;
  to_batch: Shift | null;
  reason: string;
  facts: Record<string, unknown>;
};

/** The arguments of clinic_opd_apply for a planner run (named as in the SQL). */
export type ApplyArgs = {
  p_cohort: string;
  p_version: number;
  p_origin: "engine";
  p_actor: string | null;
  p_run: string | null;
  p_delete: string[];
  p_insert: { user_id: string; date: string; batch: Shift }[];
  p_pin: [];
  p_events: ApplyEvent[];
  p_allow_over: false;
  p_input_hash: string;
  p_dirty_seen: string | null;
  p_mark_dirty: null;
};

/** History rows from the engine's changes (a moved day keeps its old row id as assignment_id). */
export function eventsFromChanges(changes: readonly EngineChange[]): ApplyEvent[] {
  return changes.map((c) => ({
    user_id: c.userId,
    entity: "assignment" as const,
    action: c.kind,
    code: c.code,
    auto: true,
    counts_to_budget: c.countsToBudget,
    forced: c.forced,
    assignment_id: c.kind === "removed" ? (c.from?.id ?? null) : null,
    from_date: c.from?.date ?? null,
    from_batch: c.from?.batch ?? null,
    to_date: c.to?.date ?? null,
    to_batch: c.to?.batch ?? null,
    reason: c.reason.slice(0, 500),
    facts: { ...c.facts, ...(c.kind === "moved" && c.from ? { fromId: c.from.id } : {}) },
  }));
}

/** clinic_opd_apply arguments for an engine plan that passed `checkPlan`. */
export function applyArgs(out: EngineOutput, ctx: { cohortId: string; version: number; runId: string | null; actor: string | null; dirtySeen: string | null }): ApplyArgs {
  return {
    p_cohort: ctx.cohortId,
    p_version: ctx.version,
    p_origin: "engine",
    p_actor: ctx.actor,
    p_run: ctx.runId,
    p_delete: [...out.apply.deleteIds],
    p_insert: out.apply.inserts.map((i) => ({ user_id: i.userId, date: i.date, batch: i.batch })),
    p_pin: [],
    p_events: eventsFromChanges(out.changes),
    p_allow_over: false,
    p_input_hash: out.inputHash,
    p_dirty_seen: ctx.dirtySeen,
    p_mark_dirty: null,
  };
}

/** The run row's summary for the admin board. */
export function runSummary(out: EngineOutput) {
  return {
    stats: out.stats,
    waiting: out.waiting,
    cannotFinish: out.cannotFinish,
    cannotPlan: out.cannotPlan,
    free: out.free,
    problems: out.problems,
  };
}

/** A refused plan: the broken rules as stored on the run and shown to the admin (student name, date, rule). */
export function violationRows(violations: readonly Violation[], nameOf: (userId: string) => string | null | undefined = () => null) {
  return violations.map((v) => ({
    rule: v.rule,
    userId: v.userId ?? null,
    name: v.userId ? (nameOf(v.userId) ?? null) : null,
    date: v.date ?? null,
    batch: v.batch ?? null,
    text: v.text,
  }));
}

/** What the server does with a plan, before any write. */
export type RunDecision =
  | { kind: "noop" }
  | { kind: "refused"; violations: Violation[] }
  | { kind: "propose" }
  | { kind: "apply" };

/** noop when nothing changed since the last applied run; refused on any broken rule; else propose (review) or apply (auto). */
export function decideRun(mode: EngineMode, lastAppliedHash: string | null, out: EngineOutput, violations: readonly Violation[]): RunDecision {
  if (violations.length) return { kind: "refused", violations: [...violations] };
  if (lastAppliedHash && lastAppliedHash === out.inputHash) return { kind: "noop" };
  if (!out.changes.length && !out.apply.deleteIds.length && !out.apply.inserts.length) return { kind: "noop" };
  return mode === "review" ? { kind: "propose" } : { kind: "apply" };
}

/* ----------------------------------------------------- papers and emails */

/** The reminder period: floor(days since 2026-01-01 / everyDays). One email per student per period. */
export function periodKey(today: string, everyDays: number): number {
  const every = Math.max(1, Math.min(14, Math.floor(everyDays) || 1));
  return Math.max(0, Math.floor(daysBetween("2026-01-01", today) / every));
}

/**
 * When a case's paper is due: the visit date plus the grace days; an offline case, the entry date plus offline days.
 * Cases backfilled from logs made before papers existed have no due date (never overdue).
 */
export function paperDueOn(source: "opd" | "offline" | "admin", caseOrEntryDate: string, s: { doc_grace_days: number; offline_doc_days: number }): string {
  return addDays(caseOrEntryDate, source === "opd" ? s.doc_grace_days : s.offline_doc_days);
}

export type PaperStatus = "uploading" | "submitted" | "under_review" | "approved" | "changes_requested" | "rejected" | "superseded" | "abandoned";

/**
 * Morning or evening, for every screen: in a team it is the team's time (publishing and every move
 * write it as the pick); the student's own answer is only a wish then. Without a team, the answer.
 */
export function shiftShown<T extends string>(i: { inTeam: boolean; answer: T | null | undefined; pick: T | null | undefined }): T | null {
  return (i.inTeam ? (i.pick ?? i.answer) : (i.answer ?? i.pick)) ?? null;
}

/** The state of one paper kind on one case: the newest live version, else pending or overdue by the due date. */
export function paperState(papers: readonly { status: PaperStatus; version: number }[], dueOn: string | null, today: string) {
  const live = [...papers].filter((p) => p.status !== "uploading" && p.status !== "superseded" && p.status !== "abandoned").sort((a, b) => b.version - a.version)[0];
  if (live) return live.status as "submitted" | "under_review" | "approved" | "changes_requested" | "rejected";
  return dueOn && today > dueOn ? ("overdue" as const) : ("pending" as const);
}

/** The private R2 key of a paper. */
export function paperKey(cohortId: string, userId: string, caseId: string, paperId: string): string {
  return `opd-papers/${cohortId}/${userId}/${caseId}/${paperId}.pdf`;
}
