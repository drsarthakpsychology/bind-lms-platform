import "server-only";
import { adminSight } from "@/lib/people/sight";
import { isRemovedAccount } from "@/lib/people/removal-rules";
import { allRows } from "@/lib/db/all-rows";
import { keepForPage } from "@/lib/db/keep-for-page";
import type { ClinicBatch, ClinicLeaveBalance, ClinicMySession, ClinicOpdToMark, ClinicTrackerRow, ClinicVisit } from "@/lib/app-api/contract";
import { tableMissing } from "@/lib/app-api/devices";
import { ApiFail } from "@/lib/app-api/respond";
import { currentTestScope } from "@/lib/test-mode/server";
import { cohortsAllowed, cohortsFor, TEST_MODE_REFUSED } from "@/lib/test-mode/rules";
import { isHiddenAccount } from "@/lib/people/hidden";
import { isOpen, markOf, myStatus, sessionTimes, summarize } from "./attendance";
import { quotaOf, toVisit, visitTally } from "./cases";
import { approvedLeaveMap, balance, daysOffCovers, earlyLeaveMap, type DaysOffRow } from "./leave";
import { switchOn } from "@/lib/ops/app-settings";
import { mergeToMark } from "./opd-to-mark";
import { localDate } from "./time";
import { isEnded } from "@/lib/cohorts/ended";
import { countsFrom, currentFirst, pickedDay } from "@/lib/cohorts/joining";
import { casesDoneOf } from "./case-count";
import { claimOn, noCasesOf, type NoCase } from "./no-case-read";
import { softAll } from "./papers/records";
import { listTaking, type ListStudentRow } from "./round-list";
import { batchOfKind, toSession } from "./timetable";
import { marksForBundle } from "./online-apply";
import type { OnlineMarkRow } from "./online";
import { leaveUndoUntil } from "./leave-undo";
import { scanGate, studentCheckIn, trackingOf } from "./tracking";
import {
  DEFAULT_OPD_SETTINGS,
  type AllowanceRow,
  type AssignmentRow,
  type AttendanceRow,
  type CaseLogRow,
  type ExtraRow,
  type LeaveRow,
  type OpdPrefRow,
  type OpdSettingsRow,
  type QuotaRow,
  type SessionRow,
} from "./types";

/**
 * Clinic reads shared by the student and admin operations. Every read uses the
 * service-role client handed in (the caller has already checked who is
 * asking); student reads are always filtered to the caller's own id.
 *
 * Before the database step runs every read answers 503 `unavailable`.
 */

// The Supabase client, or the in-memory one in tests.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Db = { from: (table: string) => any; rpc?: (fn: string, args?: Record<string, unknown>) => any };

type Res<T> = { data: T | null; error: { code?: string; message?: string } | null };

export function must<T>(r: Res<T>, fallback: T): T {
  if (r.error) {
    if (tableMissing(r.error) || (/clinic_/.test(r.error.message ?? "") && /does not exist|schema cache/i.test(r.error.message ?? ""))) throw new ApiFail("unavailable");
    console.error("clinic db:", r.error.code, r.error.message);
    throw new ApiFail("server_error");
  }
  return (r.data ?? fallback) as T;
}

/** Every row of a query, 1000 at a time (the API answers at most 1000 per call). */
export async function fetchAll<T>(build: () => { range: (a: number, b: number) => PromiseLike<Res<T[]>> }): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; from < 50_000; from += 1000) {
    const page = must(await build().range(from, from + 999), [] as T[]);
    out.push(...page);
    if (page.length < 1000) break;
  }
  return out;
}

export function chunk<T>(list: readonly T[], n = 200): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += n) out.push(list.slice(i, i + n));
  return out;
}

/* ------------------------------------------------------------ people */

export type Person = { userId: string; name: string | null; roll: string | null; joinedOn: string | null; /** The first day an admin picked; none for most. Only this one leaves earlier days out. */ firstDay?: string | null };

/** The students of a cohort (role student), with the day they were added. */
export async function cohortStudents(db: Db, cohortId: string): Promise<Person[]> {
  const members = await fetchAll<{ user_id: string; added_at: string | null; first_day?: string | null }>(() => db.from("cohort_members").select("*").eq("cohort_id", cohortId));
  if (!members.length) return [];
  const people: { id: string; name: string | null; roll_number: string | null; role: string; email?: string | null; is_test?: boolean | null; status?: string | null; block_reason?: string | null }[] = [];
  for (const ids of chunk(members.map((m) => m.user_id))) {
    people.push(...must(await db.from("profiles").select("id, name, roll_number, role, email, is_test, status, block_reason").in("id", ids), []));
  }
  const byId = new Map(people.map((p) => [p.id, p]));
  // Test and robot accounts never count for a real cohort (trackers, OPD plan,
  // notices). The one exception: the test student, for its own admin in test mode.
  const scope = await currentTestScope();
  const counts = (id: string) => {
    const p = byId.get(id);
    return Boolean(p) && p!.role === "student" && !isRemovedAccount(p) && (!isHiddenAccount(p!) || id === scope?.testUserId);
  };
  return members
    .filter((m) => counts(m.user_id))
    .map((m) => ({ userId: m.user_id, name: byId.get(m.user_id)?.name ?? null, roll: byId.get(m.user_id)?.roll_number ?? null, joinedOn: m.added_at ? localDate(Date.parse(m.added_at)) : null, firstDay: pickedDay(m) }))
    .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? "") || a.userId.localeCompare(b.userId));
}

/**
 * The cohorts the admin's clinic screens may use: every real cohort, or, with
 * test mode on, only the admin's own test cohort. Test cohorts never show to
 * anyone else.
 */
export async function cohortList(db: Db): Promise<{ id: string; name: string; status?: string | null; completed?: boolean; ended?: boolean }[]> {
  const rows = must(await db.from("cohorts").select("*").order("created_at", { ascending: false }), [] as { id: string; name: string; is_test?: boolean | null; status?: string | null; completed_at?: string | null; reopened_at?: string | null }[]);
  // Newest first; a completed cohort (status ended with completed_at, after the OPD planning update) is marked,
  // and so is every batch marked ended ("Mark batch ended", src/lib/cohorts/ended.ts).
  return cohortsFor(rows, await currentTestScope()).map((r) => ({ id: r.id, name: r.name, status: r.status ?? null, completed: Boolean(r.completed_at), ended: isEnded(r) }));
}

/** The cohorts an admin picker offers: the batches the admin sees, plus the one open now (`keep`). */
export async function seenCohorts(db: Db, keep: string | null | undefined): Promise<Awaited<ReturnType<typeof cohortList>>> {
  const [every, sight] = await Promise.all([cohortList(db), adminSight()]);
  return every.filter((c) => c.id === keep || !sight.hiddenCohorts.has(c.id));
}

/** The batches that are not in the picker as running ones: ended, or left out of "Batches I see". Their OPD days can still be read. */
export async function olderCohorts(db: Db): Promise<{ id: string; name: string }[]> {
  const [every, sight] = await Promise.all([cohortList(db), adminSight()]);
  return every.filter((c) => c.ended || sight.hiddenCohorts.has(c.id)).map(({ id, name }) => ({ id, name }));
}

/** Test mode on: a row must belong to the admin's test cohort, or the change is refused. */
export async function assertSandbox(cohortIds: readonly (string | null | undefined)[]): Promise<void> {
  const scope = await currentTestScope();
  if (scope?.as !== "admin") return;
  if (!cohortsAllowed(cohortIds.filter((c): c is string => typeof c === "string"), scope)) throw new ApiFail("forbidden", TEST_MODE_REFUSED);
}

/** The admin's cohort: the one asked for, else the newest active one that has not ended, else the newest that has not ended, else the newest. */
export async function adminCohort(db: Db, requested: string | null | undefined): Promise<{ cohorts: { id: string; name: string; ended?: true }[]; cohortId: string | null }> {
  // Batches I see: the rest stay out of the picker, but one opened by its own address still opens.
  const list = await seenCohorts(db, requested);
  // The answer keeps its older shape ({ id, name } each, plus `ended: true` on an ended batch): older app builds read id and name only.
  const cohorts = list.map((c) => (c.ended ? { id: c.id, name: c.name, ended: true as const } : { id: c.id, name: c.name }));
  if (requested) {
    if (!cohorts.some((c) => c.id === requested)) throw new ApiFail("not_found", "That cohort was not found.");
    return { cohorts, cohortId: requested };
  }
  const live = list.find((c) => c.status === "active" && !c.completed && !c.ended) ?? list.find((c) => !c.ended);
  return { cohorts, cohortId: live?.id ?? list[0]?.id ?? null };
}

export async function requireCohort(db: Db, cohortId: string | null | undefined): Promise<string> {
  const { cohortId: id } = await adminCohort(db, cohortId);
  if (!id) throw new ApiFail("not_found", "Make a cohort first.");
  return id;
}

/**
 * The student's clinic cohort: the one asked for (must be their own), else the
 * newest one with OPD settings, else their newest cohort. Null when they are in none.
 * Read once for a page.
 */
export function studentCohort(db: Db, userId: string, requested?: string | null): Promise<StudentCohort | null> {
  return keepForPage(`clinic:cohort:${userId}:${requested ?? ""}`, () => readStudentCohort(db, userId, requested));
}

type StudentCohort = { cohortId: string; joinedOn: string | null; memberOf: string[] };

async function readStudentCohort(db: Db, userId: string, requested?: string | null): Promise<StudentCohort | null> {
  const rows = must(await db.from("cohort_members").select("cohort_id, added_at").eq("user_id", userId), [] as { cohort_id: string; added_at: string | null }[]);
  if (!rows.length) {
    if (requested) throw new ApiFail("forbidden", "That is not your cohort.");
    return null;
  }
  const memberOf = rows.map((r) => r.cohort_id);
  const joined = (id: string) => {
    const r = rows.find((x) => x.cohort_id === id);
    return r?.added_at ? localDate(Date.parse(r.added_at)) : null;
  };
  if (requested) {
    if (!memberOf.includes(requested)) throw new ApiFail("forbidden", "That is not your cohort.");
    return { cohortId: requested, joinedOn: joined(requested), memberOf };
  }
  // A batch they only join later never hides the one they are in now.
  const sorted = currentFirst(rows, Date.now());
  const set = must(await db.from("clinic_opd_settings").select("cohort_id").in("cohort_id", memberOf), [] as { cohort_id: string }[]);
  const withClinic = sorted.find((r) => set.some((s) => s.cohort_id === r.cohort_id));
  const pick = (withClinic ?? sorted[0]!).cohort_id;
  return { cohortId: pick, joinedOn: joined(pick), memberOf };
}

export async function namesOf(db: Db, ids: readonly string[]): Promise<Map<string, { name: string | null; roll: string | null }>> {
  const out = new Map<string, { name: string | null; roll: string | null }>();
  for (const part of chunk([...new Set(ids)])) {
    const rows = must(await db.from("profiles").select("id, name, roll_number").in("id", part), [] as { id: string; name: string | null; roll_number: string | null }[]);
    for (const r of rows) out.set(r.id, { name: r.name ?? null, roll: r.roll_number ?? null });
  }
  return out;
}

/* ---------------------------------------------------------- settings */

export async function loadSettings(db: Db, cohortId: string): Promise<OpdSettingsRow> {
  const row = must(await db.from("clinic_opd_settings").select("*").eq("cohort_id", cohortId).maybeSingle(), null as OpdSettingsRow | null);
  if (!row) return DEFAULT_OPD_SETTINGS(cohortId);
  return { ...DEFAULT_OPD_SETTINGS(cohortId), ...row, seats: (row.seats ?? {}) as OpdSettingsRow["seats"], holidays: row.holidays ?? [] };
}

/* ------------------------------------------------------------ bundle */

/** Everything about one cohort (or one student in it) that the views are made from. */
export type Bundle = {
  cohortId: string;
  settings: OpdSettingsRow;
  sessions: SessionRow[];
  sessionById: Map<string, SessionRow>;
  att: AttendanceRow[];
  leaves: LeaveRow[];
  assignments: AssignmentRow[];
  logs: CaseLogRow[];
  allowances: AllowanceRow[];
  quotas: QuotaRow[];
  extras: ExtraRow[];
  prefs: OpdPrefRow[];
  /** Offline and admin-added case records that count (empty before the papers database step). */
  offline?: { user_id: string; source: "opd" | "offline" | "admin"; completion: "completed" | "verified" | "void" }[];
  /** Online attendance marks (src/lib/clinic/online.ts); null before that database step. */
  online?: OnlineMarkRow[] | null;
  /** Approved stretches of OPD days off: an assigned day inside one is excused (leave.ts daysOffCovers). Empty when unreadable. */
  daysOff?: DaysOffRow[];
  /** OPD days whose case PDF waits for the admin ("waiting") or was sent back ("back"), by assignment id: not missed meanwhile. */
  sentVisits?: ReadonlyMap<string, "waiting" | "back">;
  /** "I didn't get a case", by assignment id (no-case-read.ts). Empty when unreadable. */
  noCases?: ReadonlyMap<string, NoCase>;
  /** The first day an admin picked for a student (src/lib/cohorts/joining.ts): nothing before it counts as missed. Someone with none picked is not in it. Empty when unreadable. */
  joined?: ReadonlyMap<string, string>;
  /** The switch "Attendance counts sessions only" is on: OPD days are left out of the percentage (they are counted in cases). */
  sessionsOnly?: boolean;
};

/**
 * One student's bundle is read once for a page (Today asked for it 5 times,
 * Clinic 6), so every reader holds the same object: never change it. `now` only
 * says which held online marks are due. A whole cohort is read as asked.
 */
export function loadBundle(db: Db, cohortId: string, userId?: string, opts: { now?: number } = {}): Promise<Bundle> {
  return userId ? keepForPage(`clinic:bundle:${cohortId}:${userId}`, () => readBundle(db, cohortId, userId, opts)) : readBundle(db, cohortId, undefined, opts);
}

async function readBundle(db: Db, cohortId: string, userId: string | undefined, opts: { now?: number }): Promise<Bundle> {
  const own = <Q extends { eq: (c: string, v: string) => Q }>(q: Q): Q => (userId ? q.eq("user_id", userId) : q);
  const [settings, sessions, leaves, assignments, logs, allowances, quotas, extras, prefs, offline] = await Promise.all([
    loadSettings(db, cohortId),
    fetchAll<SessionRow>(() => db.from("clinic_sessions").select("*").contains("cohort_ids", [cohortId]).order("date").order("start_time")),
    fetchAll<LeaveRow>(() => own(db.from("clinic_leave_requests").select("*").eq("cohort_id", cohortId)).order("created_at", { ascending: false })),
    fetchAll<AssignmentRow>(() => own(db.from("clinic_opd_assignments").select("*").eq("cohort_id", cohortId).eq("state", "published")).order("date")),
    fetchAll<CaseLogRow>(() => own(db.from("clinic_case_logs").select("*").eq("cohort_id", cohortId))),
    fetchAll<AllowanceRow>(() => own(db.from("clinic_leave_allowances").select("*").eq("cohort_id", cohortId))),
    fetchAll<QuotaRow>(() => own(db.from("clinic_case_quotas").select("*").eq("cohort_id", cohortId))),
    fetchAll<ExtraRow>(() => own(db.from("clinic_case_extras").select("*").eq("cohort_id", cohortId)).order("created_at")),
    fetchAll<OpdPrefRow>(() => own(db.from("clinic_opd_prefs").select("*").eq("cohort_id", cohortId))),
    // Papers step: offline cases count at once. Quiet (empty) before that SQL is pasted.
    softAll<NonNullable<Bundle["offline"]>[number]>(() => own(db.from("clinic_case_records").select("user_id, source, completion").eq("cohort_id", cohortId).in("source", ["offline", "admin"])).order("id")).then((r) => r ?? []),
  ]);
  const sessionById = new Map(sessions.map((s) => [s.id, s]));
  let att: AttendanceRow[] = [];
  if (userId) {
    att = (await fetchAll<AttendanceRow>(() => db.from("clinic_attendance").select("*").eq("user_id", userId))).filter((a) => sessionById.has(a.session_id));
  } else {
    for (const ids of chunk(sessions.map((s) => s.id))) att.push(...(await fetchAll<AttendanceRow>(() => db.from("clinic_attendance").select("*").in("session_id", ids))));
  }
  // Online attendance: held marks whose class is over are written now, so every view counts them.
  // The others do not wait for it, or for each other.
  const [online, daysOff, sentVisits, noCases, joined, sessionsOnly] = await Promise.all([
    marksForBundle(db, cohortId, userId, sessionById, att, opts.now ?? Date.now()),
    approvedDaysOff(db, cohortId, userId),
    openSubmissions(db, cohortId, userId),
    // Only a day that has come and is not counted can have one that matters: else nothing is asked.
    (claimable(assignments, logs, todayOf(opts.now ?? Date.now())) ? noCasesOf(db, [cohortId], userId) : Promise.resolve(new Map<string, NoCase>())).catch(() => new Map<string, NoCase>()),
    joinDays(db, cohortId, userId),
    switchOn("attendance_sessions_only"),
  ]);
  return { cohortId, settings, sessions, sessionById, att, leaves: leaves.filter((l) => l.kind !== "missed"), assignments, logs, allowances, quotas, extras, prefs, offline, online, daysOff, sentVisits, noCases, joined, ...(sessionsOnly ? { sessionsOnly } : {}) };
}

function claimable(days: readonly AssignmentRow[], logs: readonly { assignment_id: string }[], today: string): boolean {
  const counted = new Set(logs.map((l) => l.assignment_id));
  return days.some((d) => d.date <= today && !counted.has(d.id));
}

/** The picked first days in the batch. Never fails a read: unreadable means every day counts, as before. */
async function joinDays(db: Db, cohortId: string, userId?: string): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  try {
    const rows = await softAll<{ user_id: string; added_at: string | null; first_day?: string | null }>(() => {
      const q = db.from("cohort_members").select("*").eq("cohort_id", cohortId);
      return (userId ? q.eq("user_id", userId) : q).order("user_id");
    });
    for (const r of rows ?? []) {
      const d = pickedDay(r);
      if (d) out.set(r.user_id, d);
    }
  } catch {
    // Quiet.
  }
  return out;
}

/** OPD days with a case PDF not decided yet. Never fails a read: before the papers step there are none. */
async function openSubmissions(db: Db, cohortId: string, userId?: string): Promise<Map<string, "waiting" | "back">> {
  const out = new Map<string, "waiting" | "back">();
  try {
    const papers = await softAll<{ case_id: string; status: string }>(() => {
      const q = db.from("clinic_case_papers").select("id, case_id, status").eq("cohort_id", cohortId).in("status", ["submitted", "under_review", "changes_requested"]);
      return (userId ? q.eq("user_id", userId) : q).order("id");
    });
    const waiting = new Set((papers ?? []).filter((p) => p.status !== "changes_requested").map((p) => p.case_id));
    for (const ids of chunk([...new Set((papers ?? []).map((p) => p.case_id))])) {
      const r = (await db.from("clinic_case_records").select("id, assignment_id").in("id", ids)) as Res<{ id: string; assignment_id: string | null }[]>;
      for (const x of r.data ?? []) if (x.assignment_id && out.get(x.assignment_id) !== "waiting") out.set(x.assignment_id, waiting.has(x.id) ? "waiting" : "back");
    }
    // An older app sent the number of cases and the PDF still has to come: they came, so not missed, and still asked for.
    const counts = await softAll<{ assignment_id: string | null }>(() => {
      const q = db.from("clinic_case_records").select("id, assignment_id").eq("cohort_id", cohortId).eq("source", "opd").neq("completion", "void").not("paper_due_on", "is", null);
      return (userId ? q.eq("user_id", userId) : q).order("id");
    });
    for (const x of counts ?? []) if (x.assignment_id && !out.has(x.assignment_id)) out.set(x.assignment_id, "back");
  } catch {
    // Quiet: the day then reads as before.
  }
  return out;
}

/** Approved stretches of OPD days off. Never fails a read: no table yet (or any error) is no stretches. */
async function approvedDaysOff(db: Db, cohortId: string, userId?: string): Promise<DaysOffRow[]> {
  try {
    const r = (await allRows<DaysOffRow>(() => {
      let q = db.from("clinic_opd_away_ranges").select("id, user_id, from_date, to_date").eq("cohort_id", cohortId).eq("status", "approved");
      if (userId) q = q.eq("user_id", userId);
      return q.order("id");
    })) as { data: DaysOffRow[] | null; error: unknown };
    return r.error || !Array.isArray(r.data) ? [] : r.data;
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------- views */

export function allowanceOf(b: Bundle, userId: string): number {
  return b.allowances.find((a) => a.user_id === userId)?.allowance ?? 0;
}

export function balanceOf(b: Bundle, userId: string): ClinicLeaveBalance {
  return balance(allowanceOf(b, userId), b.leaves.filter((l) => l.user_id === userId));
}

export function batchOf(b: Bundle, userId: string): ClinicBatch | null {
  return b.prefs.find((p) => p.user_id === userId)?.batch ?? null;
}

/** The OPD session of a day and batch (a scheduled one first). */
export function opdSessionOf(b: Bundle, date: string, batch: ClinicBatch): SessionRow | null {
  const list = b.sessions.filter((s) => s.date === date && batchOfKind(s.kind) === batch);
  return list.find((s) => s.status === "scheduled") ?? list[0] ?? null;
}

/** One student's sessions as they see them. */
export function mySessions(b: Bundle, userId: string, sessions: readonly SessionRow[], now: number): ClinicMySession[] {
  const mine = b.leaves.filter((l) => l.user_id === userId);
  const leaveMap = approvedLeaveMap(mine);
  const early = earlyLeaveMap(mine);
  const assigned = new Set(b.assignments.filter((a) => a.user_id === userId).map((a) => `${a.date}|${a.batch}`));
  const attBy = new Map(b.att.filter((a) => a.user_id === userId).map((a) => [a.session_id, a]));
  // OPD days whose case PDF is with the admin: that is the request for attendance.
  const visitOf = new Map(b.assignments.filter((a) => a.user_id === userId).map((a) => [`${a.date}|${a.batch}`, a.id]));
  const saidAbsent = new Set(b.logs.filter((l) => l.user_id === userId && l.absent).map((l) => l.assignment_id));
  // An assigned OPD day inside approved days off counts as on leave (no penalty), like an approved leave.
  const off = (date: string, assignedDay: boolean) => assignedDay && daysOffCovers(b.daysOff, userId, date);
  const held = new Set((b.online ?? []).filter((m) => m.user_id === userId && !m.applied_at).map((m) => m.session_id));
  return sessions.map((row) => {
    const s = toSession(row);
    const isAssigned = s.batch ? assigned.has(`${s.date}|${s.batch}`) : false;
    // Before a picked first day nothing is asked of them (a mark already there still counts).
    const att = attBy.get(s.id) ?? null;
    const required = (s.batch ? isAssigned : s.compulsory) && (Boolean(att) || countsFrom(b.joined?.get(userId), s.date));
    // Days off excuse only a day not come to: a student who came anyway is present.
    const excused = leaveMap.has(s.id) || (!att?.in_at && off(s.date, isAssigned));
    const tracking = trackingOf(row);
    const visit = s.batch ? visitOf.get(`${s.date}|${s.batch}`) : undefined;
    const waitsForMark = Boolean(visit) && !att && !saidAbsent.has(visit!);
    const st = myStatus({ session: s, now, required, att, onLeave: excused, waitsForMark, markedAbsent: Boolean(visit) && (att ? !att.in_at : saidAbsent.has(visit!)), lateMinutes: b.settings.late_minutes, startedAt: tracking.startedAt });
    const earlyLeaveAt = early.get(s.id) ?? null;
    // Round 15: check-in stopped or the session ended by the admin (absent otherwise, and from older servers).
    const checkIn = s.batch ? null : studentCheckIn(tracking, scanGate(s, tracking, now), { inAt: att?.in_at ?? null, outAt: att?.out_at ?? null });
    return {
      ...s,
      ...(checkIn ? { checkIn } : {}),
      required,
      assigned: isAssigned,
      // OPD is marked by the admin: never open for a scan.
      // Open for THIS student: after Stop check-in, only someone already IN can still scan (OUT).
      open: !s.batch && isOpen(s, now, tracking) && (scanGate(s, tracking, now).in || Boolean(att?.in_at)),
      my: {
        status: st.status,
        inAt: att?.in_at ?? null,
        outAt: att?.out_at ?? null,
        late: st.late,
        minutes: st.minutes,
        leaveId: leaveMap.get(s.id) ?? null,
        earlyLeaveAt,
        mark: markOf({ status: st.status, required, minutes: st.minutes, late: st.late, earlyLeaveAt }),
        missedOpd: false,
        ...(waitsForMark && required && st.status === "upcoming" && now > sessionTimes(s).endsAt ? { notMarked: true as const } : {}),
        ...(waitsForMark && sentFor(b, { id: visit!, date: s.date }).sent === "waiting" ? { casesSent: true as const } : {}),
        // Online attendance: full present with a quiet label; a held mark waits for the class to end.
        ...(att?.mode === "online" && att.in_at ? { online: true } : {}),
        ...(held.has(s.id) && !att?.in_at && st.status !== "on_leave" && st.status !== "cancelled" ? { onlineHeld: true } : {}),
        ...(!s.batch && s.status !== "cancelled" && leaveUndoUntil(att, now) ? { leaveUndoUntil: leaveUndoUntil(att, now)! } : {}),
      },
    };
  });
}

/** The summary for a list of my sessions: the one shared count. `sessionsOnly` (Bundle.sessionsOnly): discussions and classes count, an OPD day does not. */
export function summaryOf(list: readonly ClinicMySession[], sessionsOnly = false) {
  return summarize((sessionsOnly ? list.filter((s) => !s.batch) : list).map((s) => ({ status: s.my.status, required: s.required, minutes: s.my.minutes, late: s.my.late, earlyLeaveAt: s.my.earlyLeaveAt, online: s.my.online })));
}

/** What was sent for an OPD day and is not accepted yet: PDFs, or that there was no case. */
function sentFor(b: Bundle, a: Pick<AssignmentRow, "id" | "date">): { sent?: "waiting" | "back"; noCase?: true } {
  const pdf = b.sentVisits?.get(a.id);
  if (pdf) return { sent: pdf };
  const c = claimOn(b.noCases, a);
  return c?.state === "waiting" || c?.state === "back" ? { sent: c.state, noCase: true } : {};
}

/** One student's published OPD visits, with their state. */
export function myVisits(b: Bundle, userId: string, today: string): ClinicVisit[] {
  const leaveMap = approvedLeaveMap(b.leaves.filter((l) => l.user_id === userId));
  const logs = new Map(b.logs.filter((l) => l.user_id === userId).map((l) => [l.assignment_id, l]));
  const attIn = new Set(b.att.filter((a) => a.user_id === userId && a.in_at).map((a) => a.session_id));
  const absent = new Set(b.att.filter((a) => a.user_id === userId && !a.in_at).map((a) => a.session_id));
  const from = b.joined?.get(userId);
  const marked = (a: AssignmentRow) => {
    const s = opdSessionOf(b, a.date, a.batch);
    return Boolean(s) && (attIn.has(s!.id) || absent.has(s!.id));
  };
  return b.assignments
    // An OPD day before a picked first day is not theirs, unless something was already done on it (a case, a mark, a paper).
    .filter((a) => a.user_id === userId && (countsFrom(from, a.date) || logs.has(a.id) || Boolean(sentFor(b, a).sent) || marked(a)))
    .sort((x, y) => x.date.localeCompare(y.date))
    .map((a) => {
      const s = opdSessionOf(b, a.date, a.batch);
      return toVisit({
        assignment: a,
        today,
        log: logs.get(a.id) ?? null,
        attended: s ? attIn.has(s.id) : false,
        ...sentFor(b, a),
        markedAbsent: s ? absent.has(s.id) : false,
        onLeave: (s ? leaveMap.has(s.id) : false) || (!(s && attIn.has(s.id)) && !(logs.get(a.id) && !logs.get(a.id)!.absent) && daysOffCovers(b.daysOff, userId, a.date)),
        session: s ? { id: s.id, start: s.start_time.slice(0, 5), end: s.end_time.slice(0, 5), cancelled: s.status === "cancelled" } : null,
      });
    });
}

/**
 * OPD sessions with work for the admin, oldest first: cases sent and not decided
 * (that is the request for attendance), and days that are over where someone
 * sent nothing and is not marked. Left out: anyone on leave, logged or marked.
 */
export function opdToMark(b: Bundle, userIds: readonly string[], now: number): ClinicOpdToMark[] {
  const today = localDate(now);
  const out = new Map<string, Omit<ClinicOpdToMark, "label">>();
  for (const u of userIds)
    for (const v of myVisits(b, u, today)) {
      if (!v.sessionId || v.date > today || v.state === "on_leave" || !(v.sent || v.notMarked)) continue;
      const x = out.get(v.sessionId) ?? { sessionId: v.sessionId, date: v.date, batch: v.batch, count: 0, waiting: 0, left: 0 };
      out.set(v.sessionId, { ...x, count: x.count + 1, ...(v.sent ? { waiting: x.waiting + 1 } : { left: x.left + 1 }) });
    }
  return mergeToMark([[...out.values()].map((x) => ({ ...x, label: "" }))], today);
}

/** Assignment ids the student scanned in on. */
export function attendedVisits(b: Bundle, userId: string): Set<string> {
  const attIn = new Set(b.att.filter((a) => a.user_id === userId && a.in_at).map((a) => a.session_id));
  const out = new Set<string>();
  for (const a of b.assignments) {
    if (a.user_id !== userId) continue;
    const s = opdSessionOf(b, a.date, a.batch);
    if (s && attIn.has(s.id)) out.add(a.id);
  }
  return out;
}

/** Cases done of this student: the one count (./case-count.ts). */
export function casesSaved(b: Pick<Bundle, "logs" | "offline">, userId: string): number {
  return casesDoneOf(b.logs.filter((l) => l.user_id === userId), (b.offline ?? []).filter((r) => r.user_id === userId));
}

export function quotaFor(b: Bundle, userId: string, visits: readonly ClinicVisit[]) {
  return quotaOf({
    base: b.quotas.find((q) => q.user_id === userId)?.base ?? 0,
    extras: b.extras.filter((e) => e.user_id === userId),
    visits,
    casesPerVisit: b.settings.cases_per_visit,
    attended: attendedVisits(b, userId),
    done: casesSaved(b, userId),
  });
}

export function trackerRow(b: Bundle, p: { userId: string; name: string | null; roll: string | null }, today: string, now: number): ClinicTrackerRow {
  const visits = myVisits(b, p.userId, today);
  const past = b.sessions.filter((s) => s.date <= today);
  return {
    userId: p.userId,
    name: p.name,
    roll: p.roll,
    batch: batchOf(b, p.userId),
    attendance: summaryOf(mySessions(b, p.userId, past, now), b.sessionsOnly),
    leave: balanceOf(b, p.userId),
    cases: quotaFor(b, p.userId, visits),
    visits: visitTally(visits),
  };
}

/** Who does OPD, from the cohort's OPD list; null when the cohort has no list (everyone does). Never fails: a missing table is no list. */
export async function opdTaking(db: Db, cohortId: string): Promise<Set<string> | null> {
  try {
    return listTaking(await fetchAll<ListStudentRow>(() => db.from("clinic_opd_students").select("*").eq("cohort_id", cohortId).order("user_id")));
  } catch {
    return null;
  }
}

/** A tracker row of a student who does not do OPD: no cases are asked of them. */
export function withoutOpd(row: ClinicTrackerRow, taking: ReadonlySet<string> | null): ClinicTrackerRow {
  if (!taking || taking.has(row.userId)) return row;
  return { ...row, opd: false, cases: { ...row.cases, total: 0, pending: 0 } };
}

export const todayOf = (now: number) => localDate(now);
