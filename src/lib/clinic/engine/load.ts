import "server-only";
import { ApiFail } from "@/lib/app-api/respond";
import { blockedDates, readRanges } from "./away-ranges";
import { readPairsOrNull } from "./pairs";

/** Said when the students' stretches of days away cannot be read: nothing is planned. */
export const AWAY_READ_FAILED = "The planner could not read the students' days away, so it planned nothing. Try again in a few minutes.";
import { chunk, cohortStudents, fetchAll, must, namesOf, type Db } from "../data";
import { buildEngineInput, type OpdAssignmentRow, type OpdAwayRow, type OpdBundle, type OpdCancelledRow, type OpdCaseLogRow, type OpdCaseRecordRow, type OpdEventRow, type OpdMemberRow, type OpdQuotaRow, type OpdSettingsRow, type OpdStartRuleRow, type OpdStudentRow, type OpdStudentStaffRow } from "../opd-store";
import { claimOn, noCasesOf, type NoCase } from "../no-case-read";
import { casesOnDay } from "../case-count";
import { addDays, hhmm, localDate, localTime } from "../time";
import { timesOf } from "../teams";
import { batchOfKind } from "../timetable";
import type { AttendanceRow, LeaveRow, SessionRow } from "../types";
import type { EngineInput } from "./types";
import { opdSettingsRaw, softOpd } from "./guard";

/**
 * Reads ONE cohort's OPD facts with the service-role client and turns them into
 * the planner's input (src/lib/clinic/opd-store.ts buildEngineInput). Only
 * students of this cohort are read; a student in two cohorts appears only with
 * this cohort's days, leave, cases and history.
 *
 * Missing or broken numbers are never turned into zero: a student with no case
 * requirement goes to the planner's "cannot plan" list and keeps their days.
 *
 * Null before the OPD planning update (no planner columns on the settings row).
 */
export type Loaded = {
  bundle: OpdBundle;
  input: EngineInput;
  settings: OpdSettingsRow & Record<string, unknown>;
  names: Map<string, { name: string | null; roll: string | null }>;
  /** Every published day of the cohort with its origin and pin (also the past ones, for the board). */
  assignments: OpdAssignmentRow[];
  /** Days from today on of people who are no longer students of the cohort (to remove by hand). */
  strangers: { id: string; userId: string; date: string; batch: "morning" | "evening" }[];
  /** Every stretch of days away of the cohort, removed ones included (null before the update). For the admin board. */
  ranges?: Awaited<ReturnType<typeof readRanges>>;
};

const MS_DAY = 86_400_000;

/** The planner settings with every number checked (a broken value falls back to the database default). */
export function settingsOf(raw: Record<string, unknown>): OpdSettingsRow & Record<string, unknown> {
  const int = (v: unknown, d: number, lo: number, hi: number) => (typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi ? v : d);
  return {
    ...raw,
    cohort_id: String(raw.cohort_id),
    seats: (raw.seats ?? {}) as OpdSettingsRow["seats"],
    start_date: (raw.start_date as string | null) ?? null,
    end_date: (raw.end_date as string | null) ?? null,
    holidays: Array.isArray(raw.holidays) ? (raw.holidays as string[]) : [],
    engine_mode: raw.engine_mode === "review" || raw.engine_mode === "auto" ? raw.engine_mode : "off",
    hold_days: int(raw.hold_days, 2, 0, 14),
    notice_days: int(raw.notice_days, 2, 0, 14),
    change_budget: int(raw.change_budget, 2, 0, 7),
    min_gain_days: int(raw.min_gain_days, 2, 1, 14),
    max_per_week: int(raw.max_per_week, 6, 1, 6),
    bump: raw.bump === "off" ? "off" : "high_only",
    expected_cases_per_visit: (raw.expected_cases_per_visit as number | string | null) ?? (raw.cases_per_visit as number | null) ?? 2,
    engine_seed: (raw.engine_seed as number | string | null) ?? 0,
    plan_version: int(raw.plan_version, 0, 0, Number.MAX_SAFE_INTEGER),
    dirty_at: (raw.dirty_at as string | null) ?? null,
    last_applied_hash: (raw.last_applied_hash as string | null) ?? null,
  };
}

export async function loadCohort(db: Db, cohortId: string, now: number): Promise<Loaded | null> {
  const raw = await opdSettingsRaw(db, cohortId);
  if (!raw) return null;
  const settings = settingsOf(raw);
  const today = localDate(now);
  const own = (t: string) => db.from(t).select("*").eq("cohort_id", cohortId);

  const [people, memberRows, prefs, sessions, leaves, assignments, logs, quotas, extras] = await Promise.all([
    cohortStudents(db, cohortId),
    fetchAll<{ user_id: string; added_at: string | null }>(() => db.from("cohort_members").select("user_id, added_at").eq("cohort_id", cohortId)),
    fetchAll<{ user_id: string; batch: "morning" | "evening" | null }>(() => db.from("clinic_opd_prefs").select("user_id, batch").eq("cohort_id", cohortId)),
    fetchAll<SessionRow>(() => db.from("clinic_sessions").select("*").contains("cohort_ids", [cohortId]).order("date")),
    fetchAll<LeaveRow>(() => own("clinic_leave_requests").eq("status", "approved")),
    fetchAll<OpdAssignmentRow & { cohort_id: string }>(() => own("clinic_opd_assignments").eq("state", "published").order("date")),
    fetchAll<OpdCaseLogRow & { cases: number | null }>(() => own("clinic_case_logs")),
    fetchAll<{ user_id: string; base: number | null }>(() => own("clinic_case_quotas")),
    fetchAll<{ user_id: string; count: number | null }>(() => own("clinic_case_extras")),
  ]);
  const soft = async <T>(table: string, q: (b: ReturnType<typeof own>) => unknown = (b) => b): Promise<T[]> => {
    const out: T[] = [];
    for (let from = 0; from < 50_000; from += 1000) {
      const page = softOpd((await (q(own(table)) as { range: (a: number, b: number) => PromiseLike<{ data: T[] | null; error: { code?: string; message?: string } | null }> }).range(from, from + 999)), [] as T[]);
      if (!page) return [];
      out.push(...page);
      if (page.length < 1000) break;
    }
    return out;
  };
  const since = new Date(now - 7 * MS_DAY).toISOString();
  const [startRules, profiles, staff, away, records, events, teamRows] = await Promise.all([
    soft<OpdStartRuleRow>("clinic_opd_start_rules"),
    soft<OpdStudentRow>("clinic_opd_students"),
    soft<OpdStudentStaffRow>("clinic_opd_student_staff"),
    soft<OpdAwayRow>("clinic_opd_away"),
    soft<OpdCaseRecordRow & { assignment_id: string | null }>("clinic_case_records"),
    soft<OpdEventRow>("clinic_opd_events", (b) => (b as unknown as { eq: (c: string, v: string) => { gte: (c: string, v: string) => unknown } }).eq("entity", "assignment").gte("created_at", since)),
    soft<{ user_id: string; team_id: string }>("clinic_team_members"),
  ]);

  // Students only (no admins, test or robot accounts), each once.
  const students = new Set(people.map((p) => p.userId));
  const added = new Map(memberRows.map((m) => [m.user_id, m.added_at]));
  const batchOf = new Map(prefs.map((p) => [p.user_id, p.batch]));
  const members: OpdMemberRow[] = [...students].map((id) => ({ user_id: id, added_at: added.get(id) ?? `${settings.start_date ?? today}T00:00:00+05:30`, batch: batchOf.get(id) ?? null }));

  // Approved leave of OPD sessions: those dates are away. A session left out of every cohort's list is ignored.
  const byId = new Map(sessions.map((s) => [s.id, s]));
  const leave: Record<string, string[]> = {};
  for (const l of leaves) {
    if (l.kind !== "leave" || !students.has(l.user_id)) continue;
    for (const id of l.session_ids ?? []) {
      const s = byId.get(id);
      if (s && batchOfKind(s.kind)) (leave[l.user_id] ??= []).push(s.date);
    }
  }

  // A session is cancelled when every OPD session row of that date and time of day is cancelled.
  const keyRows = new Map<string, SessionRow[]>();
  for (const s of sessions) {
    const b = batchOfKind(s.kind);
    if (b) keyRows.set(`${s.date}|${b}`, [...(keyRows.get(`${s.date}|${b}`) ?? []), s]);
  }
  const cancelled: OpdCancelledRow[] = [];
  for (const [k, list] of keyRows) if (list.every((s) => s.status === "cancelled")) {
    const [date, batch] = k.split("|") as [string, "morning" | "evening"];
    cancelled.push({ date, batch });
  }

  // Scanned in: the visit happened even if it is not logged yet.
  const opdSessions = sessions.filter((s) => batchOfKind(s.kind) && s.date >= addDays(today, -14) && s.date <= today);
  const att: AttendanceRow[] = [];
  for (const ids of chunk(opdSessions.map((s) => s.id))) att.push(...(await fetchAll<AttendanceRow>(() => db.from("clinic_attendance").select("*").in("session_id", ids))));
  const came = new Set<string>();
  const marked = new Set<string>();
  for (const a of att) {
    const s = byId.get(a.session_id);
    if (s) marked.add(`${a.user_id}|${s.date}|${batchOfKind(s.kind)}`);
    if (a.in_at && s) came.add(`${a.user_id}|${s.date}|${batchOfKind(s.kind)}`);
  }
  const attended = new Set(assignments.filter((a) => came.has(`${a.user_id}|${a.date}|${a.batch}`)).map((a) => a.id));

  // Cases done as every screen counts them (../case-count.ts): each accepted day's number, plus the cases an admin entered.
  const allRecords: OpdCaseRecordRow[] = records.filter((r) => students.has(r.user_id) && r.source !== "opd").map((r) => ({ user_id: r.user_id, source: r.source, completion: r.completion, assignment_id: r.assignment_id }));
  for (const l of logs) {
    if (!students.has(l.user_id)) continue;
    for (let i = casesOnDay(l); i > 0; i--) allRecords.push({ user_id: l.user_id, source: "opd", completion: "completed", assignment_id: l.assignment_id });
  }

  // The requirement: base plus extras. No base row: missing (the planner leaves the student alone and says so).
  const extraBy = new Map<string, number>();
  for (const e of extras) extraBy.set(e.user_id, (extraBy.get(e.user_id) ?? 0) + (Number.isFinite(Number(e.count)) ? Number(e.count) : 0));
  const quotaRows: OpdQuotaRow[] = quotas.map((q) => ({ user_id: q.user_id, base: typeof q.base === "number" && Number.isFinite(q.base) ? q.base : null, extras: extraBy.get(q.user_id) ?? 0 }));
  // Extra cases with no first number yet: still not planned, but the board shows what the student sees.
  const hasQuota = new Set(quotas.map((q) => q.user_id));
  for (const [user_id, n] of extraBy) if (!hasQuota.has(user_id)) quotaRows.push({ user_id, base: null, extras: n });

  const teams: Record<string, string> = {};
  for (const t of teamRows) if (students.has(t.user_id)) teams[t.user_id] ??= t.team_id;
  // Students who travel together (2026_12_20_opd_pairs_mail.sql; none before it). Only students of this cohort.
  const pairs: Record<string, string> = {};
  const pairRows = await readPairsOrNull(db, cohortId);
  for (const [u, g] of pairRows ?? []) if (students.has(u)) pairs[u] = g;

  // Stretches of days away count as dates away (2026_12_20_opd_followups.sql; none before it): approved
  // ones, and ones still waiting for the admin (never plan a student on a day they said they cannot come).
  // Only "the table is not there yet" is soft (readRanges answers null). Any other read error stops
  // here: planning without them could put students on days they said they are away.
  let rangeRows: Awaited<ReturnType<typeof readRanges>>;
  try {
    rangeRows = await readRanges(db, cohortId);
  } catch (e) {
    console.error("opd load: stretches of days away could not be read:", e instanceof Error ? e.message : e);
    throw new ApiFail("unavailable", AWAY_READ_FAILED);
  }
  const stretches = blockedDates(rangeRows ?? [], today);
  const awayAll = [...away];
  if (stretches.size) {
    const have = new Set(away.map((a) => `${a.user_id}|${a.date}`));
    for (const [user, dates] of stretches) for (const date of dates) if (!have.has(`${user}|${date}`)) awayAll.push({ user_id: user, date, kind: "away", range: true });
  }

  // A day that is over and the admin has not marked: they may have come, so it counts as used until he says Absent
  // (no other day is given for it, and it stays). Not days on leave or away.
  const clock = localTime(now);
  const off = new Set(awayAll.map((a) => `${a.user_id}|${a.date}`));
  const isLogged = new Set(logs.map((l) => l.assignment_id));
  for (const a of assignments) {
    const k = `${a.date}|${a.batch}`;
    if (a.date > today || isLogged.has(a.id) || marked.has(`${a.user_id}|${k}`) || off.has(`${a.user_id}|${a.date}`) || leave[a.user_id]?.includes(a.date)) continue;
    if (a.date === today && clock < opdEndTime(sessions, raw, today, a.batch)) continue;
    const day = keyRows.get(k);
    if (!day || day.some((s) => s.status !== "cancelled")) attended.add(a.id);
  }

  // They went and say they saw no patient: the day stays where it is while that waits, also today. An admin's mark
  // decides over it, and one that was sent back holds nothing.
  const claims = await noCasesOf(db, [cohortId]).catch(() => new Map<string, NoCase>());
  for (const a of assignments) if (!isLogged.has(a.id) && !marked.has(`${a.user_id}|${a.date}|${a.batch}`) && claimOn(claims, a)?.state === "waiting") attended.add(a.id);

  const bundle: OpdBundle = {
    cohortId,
    settings,
    startRules,
    members,
    profiles: profiles.filter((p) => students.has(p.user_id)),
    staff: staff.filter((p) => students.has(p.user_id)),
    away: awayAll.filter((a) => students.has(a.user_id)),
    leave,
    quotas: quotaRows,
    assignments,
    logs: logs.map((l) => ({ assignment_id: l.assignment_id, user_id: l.user_id, cases: Number(l.cases) || 0, absent: !!l.absent })),
    records: allRecords,
    attended,
    events,
    cancelled,
    teams,
    pairs,
    pairsReady: pairRows !== null,
  };
  const names = new Map(people.map((p) => [p.userId, { name: p.name, roll: p.roll }]));
  const built = buildEngineInput(bundle, now);
  // Days of people who are no longer students of this cohort (removed, or not a student now) still hold
  // their seats in the database, so the planner counts those seats as taken. The admin removes them by hand.
  const strangers = assignments.filter((a) => !students.has(a.user_id) && a.date >= today);
  const taken = new Map<string, number>();
  for (const a of strangers) taken.set(`${a.date}|${a.batch}`, (taken.get(`${a.date}|${a.batch}`) ?? 0) + 1);
  // Extra (voluntary) days are additional exposure: the planner never counts one toward a student's
  // mandatory need or surplus. Their seats still show as taken in the session map, and they are left
  // out of the planner's current days. loadCohort.assignments still returns every published row.
  const extraIds = new Set(assignments.filter((a) => a.kind === "extra").map((a) => a.id));
  for (const a of assignments) if (a.kind === "extra" && a.date >= today) taken.set(`${a.date}|${a.batch}`, (taken.get(`${a.date}|${a.batch}`) ?? 0) + 1);
  // A visit today whose session has ended and that the admin marked Absent was missed: it no longer counts as a
  // planned visit, so the planner can replace it now instead of tomorrow. The row stays (history, seat),
  // and that student gets no other day today.
  const missed = built.current.filter((d) => d.date === today && !d.logged && !d.attended && clock >= opdEndTime(sessions, raw, today, d.batch));
  for (const d of missed) taken.set(`${d.date}|${d.batch}`, (taken.get(`${d.date}|${d.batch}`) ?? 0) + 1);
  const missedIds = new Set(missed.map((d) => d.id));
  const missedUsers = new Set(missed.map((d) => d.userId));
  const input: EngineInput = {
    ...built,
    sessions: taken.size ? built.sessions.map((x) => (taken.has(`${x.date}|${x.batch}`) ? { ...x, seats: Math.max(0, x.seats - taken.get(`${x.date}|${x.batch}`)!) } : x)) : built.sessions,
    current: missed.length || extraIds.size ? built.current.filter((d) => !missedIds.has(d.id) && !extraIds.has(d.id)) : built.current,
    students: missed.length ? built.students.map((st) => (missedUsers.has(st.userId) && !st.away.includes(today) ? { ...st, away: [...st.away, today].sort() } : st)) : built.students,
  };
  if (strangers.length) {
    for (const n of await namesOf(db, [...new Set(strangers.map((a) => a.user_id))])) names.set(n[0], n[1]);
  }
  return { bundle, input, settings, names, assignments, strangers: strangers.map((a) => ({ id: a.id, userId: a.user_id, date: a.date, batch: a.batch })), ranges: rangeRows };
}

/** When today's OPD session of that time of day ends: the session's own end, else the cohort's time of day. */
export function opdEndTime(sessions: readonly SessionRow[], settings: unknown, date: string, batch: "morning" | "evening"): string {
  const s = sessions.find((x) => x.date === date && batchOfKind(x.kind) === batch && x.status !== "cancelled");
  return s ? hhmm(s.end_time) : timesOf(settings)[batch].end;
}

/** The cohort's name (for alerts). */
export async function cohortName(db: Db, cohortId: string): Promise<string | null> {
  const row = must(await db.from("cohorts").select("*").eq("id", cohortId).maybeSingle(), null as { name?: string | null } | null);
  return row?.name ?? null;
}
