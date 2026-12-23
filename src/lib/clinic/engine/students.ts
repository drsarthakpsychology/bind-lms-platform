import "server-only";
import { allRows } from "@/lib/db/all-rows";
import { ApiFail } from "@/lib/app-api/respond";
import type {
  ClinicBatch,
  ClinicMyOpdPlan,
  ClinicTodayOpdPlanFields,
  ClinicOpdAvailabilityBody,
  ClinicOpdBoardRow,
  ClinicOpdDurationKey,
  ClinicOpdPlanDay,
  ClinicOpdPlanStatus,
  ClinicOpdRules,
  ClinicOpdRulesBody,
  ClinicOpdShift,
  ClinicOpdStartRulesBody,
  ClinicOpdStudentPatch,
  ClinicOpdUpdate,
} from "@/lib/app-api/contract";
import { cohortStudents, fetchAll, must, namesOf, studentCohort, type Db } from "../data";
import { missingOpdPrefs, startDateFor, type OpdStartRuleRow, type OpdStudentRow, type OpdStudentStaffRow } from "../opd-store";
import { addDays, daysBetween, hhmm, instant, isDate, localDate, weekday } from "../time";
import { batchOfKind } from "../timetable";
import { timesOf } from "../teams";
import type { SessionRow } from "../types";
import { boardRowOf, durationOf, rulesView } from "./board";
import { cohortCompleted, completedText, markOpdDirty, notReadyFail, opdSettingsRaw, OPD_NOT_READY, readyOpd, softOpd, type DirtyReason } from "./guard";
import { MAX_SELF_DAYS, rangeView, readRanges, shown } from "./away-ranges";
import { recordEvent } from "./history";
import { ASK_OPD_LEAVE, publishedWindow } from "./published-window";
import { opdWindow, windowSet } from "./opd-window";
import { answerLocked, lockedAt, lockInstant, studentOpenDates } from "./student-form";
import { studentNotice, type EventRow } from "./notify";

/**
 * One student's OPD profile: the admin's student panel (priority, start date,
 * internship end, time of day, dates away and blocked, status, length, note,
 * cases per visit), the cohort's planner rules and start dates, and the
 * student's own availability form and plan card. Every change is kept in the
 * history and marks the cohort for re-planning; none of it runs the planner.
 */

const MAX_AWAY = 120;

async function settingsOrFail(db: Db, cohortId: string): Promise<Record<string, unknown>> {
  const raw = await opdSettingsRaw(db, cohortId);
  if (!raw) throw await notReadyFail(db, cohortId);
  return raw;
}

async function notCompleted(db: Db, cohortId: string): Promise<void> {
  const c = await cohortCompleted(db, cohortId);
  if (c.completed) throw new ApiFail("conflict", completedText(c.name));
}

/** Keeps the older time-of-day pick in step (older app builds read it): morning or evening only. */
async function syncOldBatch(db: Db, cohortId: string, userId: string, shift: ClinicOpdShift | null | undefined, actor: string): Promise<void> {
  if (shift !== "morning" && shift !== "evening") return;
  await db.from("clinic_opd_prefs").upsert({ user_id: userId, cohort_id: cohortId, batch: shift, set_by: actor, updated_at: new Date().toISOString() }, { onConflict: "user_id,cohort_id" });
}

/** Replaces one kind of a student's dates from `from` on (earlier dates stay as they are). */
async function replaceDates(db: Db, cohortId: string, userId: string, kind: "away" | "blocked", dates: readonly string[], from: string, actor: string, reason: string | null): Promise<void> {
  const keep = [...new Set(dates.filter((d) => isDate(d) && d >= from && weekday(d) !== 0))].sort().slice(0, MAX_AWAY);
  readyOpd(await db.from("clinic_opd_away").delete().eq("cohort_id", cohortId).eq("user_id", userId).eq("kind", kind).gte("date", from), null);
  if (keep.length) {
    readyOpd(await db.from("clinic_opd_away").upsert(keep.map((date) => ({ cohort_id: cohortId, user_id: userId, date, kind, reason, created_by: actor })), { onConflict: "cohort_id,user_id,date" }), null);
  }
}

/* ------------------------------------------------------- admin: student */

/** PATCH /clinic/admin/opd/students/:userId. Answers the student's board row. */
export async function patchStudent(db: Db, userId: string, body: ClinicOpdStudentPatch, actor: string, now: number): Promise<ClinicOpdBoardRow | null> {
  const cohortId = body.cohortId;
  await settingsOrFail(db, cohortId);
  await notCompleted(db, cohortId);
  if (!(await cohortStudents(db, cohortId)).some((p) => p.userId === userId)) throw new ApiFail("not_found", "This student is not in this cohort.");
  const today = localDate(now);
  const reason = body.reason?.trim().slice(0, 500) || null;
  const prof = readyOpd(await db.from("clinic_opd_students").select("*").eq("cohort_id", cohortId).eq("user_id", userId).maybeSingle(), null as (OpdStudentRow & Record<string, unknown>) | null);
  const staff = readyOpd(await db.from("clinic_opd_student_staff").select("*").eq("cohort_id", cohortId).eq("user_id", userId).maybeSingle(), null as (OpdStudentStaffRow & Record<string, unknown>) | null);

  const p: Record<string, unknown> = {};
  const changes: { action: string; before: unknown; after: unknown; dirty: DirtyReason }[] = [];
  const set = (key: string, value: unknown, action: string, dirty: DirtyReason) => {
    const before = prof?.[key as keyof typeof prof] ?? null;
    if (before === value) return;
    p[key] = value;
    changes.push({ action, before: { [key]: before }, after: { [key]: value }, dirty });
  };
  if (body.status !== undefined) set("status", body.status, "status", "status");
  if (body.shift !== undefined) set("shift", body.shift, "details", "availability");
  if (body.durationKey !== undefined) set("duration_key", body.durationKey, "details", "availability");
  if (body.durationWeeks !== undefined) set("duration_weeks", body.durationKey === "other" || (body.durationKey === undefined && prof?.duration_key === "other") ? body.durationWeeks : null, "details", "availability");
  if (body.startOverride !== undefined) set("start_override", body.startOverride, "start_date", "start_date");
  if (body.endOverride !== undefined) set("end_override", body.endOverride, "end_date", "start_date");
  if (body.unlockDetails) set("details_locked", false, "details", "availability");
  if (body.onList !== undefined) set("on_list", body.onList, "opd_list", "status");
  if (body.clearPrefs) {
    // Only the answers; the admin's dates, status and everything else stay. They fill them again.
    for (const [k, v] of [["duration_key", null], ["duration_weeks", null], ["shift", null], ["details_saved_at", null], ["details_locked", false]] as const) set(k, v, "prefs_cleared", "availability");
  }
  const key = (p.duration_key ?? prof?.duration_key ?? null) as ClinicOpdDurationKey | null;
  const weeks = (p.duration_weeks ?? prof?.duration_weeks ?? null) as number | null;
  if (key === "other" && !weeks) throw new ApiFail("bad_request", "Say how many weeks the internship is.", { fields: ["durationWeeks"] });
  const start = (p.start_override ?? prof?.start_override ?? null) as string | null;
  const end = (p.end_override ?? prof?.end_override ?? null) as string | null;
  if (start && end && end < start) throw new ApiFail("bad_request", "The internship end is before the OPD start date.", { fields: ["endOverride"] });
  if (Object.keys(p).length) {
    readyOpd(await db.from("clinic_opd_students").upsert({ cohort_id: cohortId, user_id: userId, ...(prof ? {} : { status: "active" }), ...p, updated_by: actor, updated_at: new Date(now).toISOString() }, { onConflict: "cohort_id,user_id" }), null);
  }

  const s: Record<string, unknown> = {};
  const setStaff = (k: string, value: unknown, action: string, dirty: DirtyReason) => {
    const before = staff?.[k as keyof typeof staff] ?? null;
    if (before === value || (k === "cases_per_visit_override" && Number(before) === Number(value) && value !== null)) return;
    s[k] = value;
    changes.push({ action, before: { [k]: before }, after: { [k]: value }, dirty });
  };
  if (body.priority !== undefined) setStaff("priority", body.priority, "priority", "priority");
  if (body.note !== undefined) setStaff("note", body.note?.trim().slice(0, 500) || null, "note", "priority");
  if (body.casesPerVisit !== undefined) setStaff("cases_per_visit_override", body.casesPerVisit, "cases_per_visit", "priority");
  if (Object.keys(s).length) {
    readyOpd(await db.from("clinic_opd_student_staff").upsert({ cohort_id: cohortId, user_id: userId, ...s, updated_by: actor, updated_at: new Date(now).toISOString() }, { onConflict: "cohort_id,user_id" }), null);
  }

  if (body.away !== undefined) {
    await replaceDates(db, cohortId, userId, "away", body.away, today, actor, reason);
    changes.push({ action: "availability", before: null, after: { away: body.away.length }, dirty: "availability" });
  }
  if (body.blocked !== undefined) {
    await replaceDates(db, cohortId, userId, "blocked", body.blocked, today, actor, reason);
    changes.push({ action: "availability", before: null, after: { blocked: body.blocked.length }, dirty: "availability" });
  }
  if (p.shift !== undefined) await syncOldBatch(db, cohortId, userId, p.shift as ClinicOpdShift | null, actor);
  // A cleared time of day also clears the older morning or evening pick (it would count as filled).
  if (body.clearPrefs || (body.shift === null && p.shift !== undefined)) readyOpd(await db.from("clinic_opd_prefs").delete().eq("cohort_id", cohortId).eq("user_id", userId), null);

  for (const c of changes) await recordEvent(db, { cohort_id: cohortId, user_id: userId, entity: "student", action: c.action, actor, before: c.before, after: c.after, reason });
  const reasons = [...new Set(changes.map((c) => c.dirty))];
  for (const r of reasons.slice(0, 3)) await markOpdDirty(db, cohortId, r, now);
  return boardRowOf(db, cohortId, userId, now);
}

/* -------------------------------------------------------- admin: rules */

/** GET /clinic/admin/opd/engine?cohort= */
export async function getRules(db: Db, cohortId: string): Promise<ClinicOpdRules> {
  const raw = await settingsOrFail(db, cohortId);
  const starts = readyOpd(await db.from("clinic_opd_start_rules").select("*").eq("cohort_id", cohortId), [] as OpdStartRuleRow[]);
  return rulesView(raw, starts);
}

/** PATCH /clinic/admin/opd/engine: the mode and the planner rules. */
export async function saveRules(db: Db, body: ClinicOpdRulesBody, actor: string, now: number): Promise<ClinicOpdRules> {
  const cohortId = body.cohortId;
  const raw = await settingsOrFail(db, cohortId);
  await notCompleted(db, cohortId);
  const map: [keyof ClinicOpdRulesBody, string][] = [
    ["mode", "engine_mode"],
    ["holdDays", "hold_days"],
    ["noticeDays", "notice_days"],
    ["changeBudget", "change_budget"],
    ["minGainDays", "min_gain_days"],
    ["maxPerWeek", "max_per_week"],
    ["bump", "bump"],
    ["expectedCasesPerVisit", "expected_cases_per_visit"],
    ["weeklyRunDay", "weekly_run_day"],
    ["weeklyRunTime", "weekly_run_time"],
    ["autoTopUps", "auto_topups"],
    ["docGraceDays", "doc_grace_days"],
    ["offlineDocDays", "offline_doc_days"],
    ["paperMaxMb", "paper_max_mb"],
    ["docKinds", "doc_kinds"],
    ["choicesLockOn", "choices_lock_on"],
    ["choicesLockAt", "choices_lock_at"],
    ["startDate", "start_date"],
    ["endDate", "end_date"],
  ];
  body = lockBody(body, true);
  checkDates(body, raw, now);
  body = lockBody(body, "choices_lock_at" in raw);
  const patch: Record<string, unknown> = {};
  const before: Record<string, unknown> = {};
  for (const [k, col] of map) {
    if (body[k] === undefined) continue;
    const prev = col === "weekly_run_time" && typeof raw[col] === "string" ? hhmm(raw[col] as string) : raw[col];
    if (JSON.stringify(prev) === JSON.stringify(body[k])) continue;
    patch[col] = body[k];
    before[col] = raw[col] ?? null;
  }
  if (Object.keys(patch).length) {
    // A change of the weekly time lets this week's run happen at the new time.
    if (patch.weekly_run_day !== undefined || patch.weekly_run_time !== undefined) patch.last_weekly_on = null;
    readyOpd(await db.from("clinic_opd_settings").update(patch).eq("cohort_id", cohortId), null);
    const modeChanged = patch.engine_mode !== undefined;
    await recordEvent(db, { cohort_id: cohortId, entity: "rule", action: modeChanged ? "mode" : "rules", actor, before, after: patch });
    if (patch.engine_mode !== "off") await markOpdDirty(db, cohortId, "rules", now);
    if (patch.start_date !== undefined || patch.end_date !== undefined) {
      await syncRoundDates(db, cohortId, (patch.start_date ?? raw.start_date) as string, (patch.end_date ?? raw.end_date) as string, now);
      await markOpdDirty(db, cohortId, "start_date", now);
    }
  }
  return getRules(db, cohortId);
}

/**
 * One lock moment from either shape (owner, 21 Dec 2026): the new app and site
 * send choicesLockAt (date and time); an older build sends only a date, which
 * means the end of that day (23:59, India). The India date is always kept in
 * choicesLockOn so older builds keep working. Before the database step adds
 * choices_lock_at, only the date is saved.
 */
export function lockBody(body: ClinicOpdRulesBody, hasAtColumn: boolean): ClinicOpdRulesBody {
  const out = { ...body };
  if (out.choicesLockAt !== undefined) {
    out.choicesLockOn = out.choicesLockAt ? localDate(Date.parse(out.choicesLockAt)) : null;
  } else if (out.choicesLockOn !== undefined) {
    out.choicesLockAt = out.choicesLockOn ? new Date(instant(out.choicesLockOn, "23:59")).toISOString() : null;
  }
  if (!hasAtColumn) delete out.choicesLockAt;
  return out;
}

/**
 * The admin's dates (owner, 21 Dec 2026): the OPD start and end are both set,
 * the end is not before the start, and the moment students can change
 * their choices until is still ahead (a moment already past would lock
 * everyone out the moment it is saved).
 */
export function checkDates(body: Pick<ClinicOpdRulesBody, "startDate" | "endDate" | "choicesLockOn" | "choicesLockAt">, raw: Record<string, unknown>, now: number): void {
  const at = body.choicesLockAt ?? (body.choicesLockOn ? new Date(instant(body.choicesLockOn, "23:59")).toISOString() : null);
  if (at) {
    // An unchanged moment is never refused (saving other rules after it passed).
    const prev = lockInstant(raw);
    if (Date.parse(at) !== prev && Date.parse(at) <= now) throw new ApiFail("bad_request", "Pick a date and time that is still ahead. Students need time to fill the form.", { fields: ["choicesLockAt"] });
  }
  if (body.startDate === undefined && body.endDate === undefined) return;
  const start = body.startDate ?? (typeof raw.start_date === "string" ? raw.start_date.slice(0, 10) : null);
  const end = body.endDate ?? (typeof raw.end_date === "string" ? raw.end_date.slice(0, 10) : null);
  if (!start) throw new ApiFail("bad_request", "Pick the OPD start date.", { fields: ["startDate"] });
  if (!end) throw new ApiFail("bad_request", "Pick the OPD end date.", { fields: ["endDate"] });
  if (end < start) throw new ApiFail("bad_request", "The end date must be on or after the start date.", { fields: ["endDate"] });
  if (daysBetween(start, end) > 366) throw new ApiFail("bad_request", "Pick at most one year.", { fields: ["endDate"] });
}

/**
 * New OPD dates also move a round that is still being prepared (collecting,
 * closed or a draft), so Make uses the same dates the students see. A
 * published round keeps the dates it was published with.
 */
async function syncRoundDates(db: Db, cohortId: string, start: string, end: string, now: number): Promise<void> {
  try {
    const r = (await db.from("clinic_opd_rounds").select("*").eq("cohort_id", cohortId).in("status", ["collecting", "closed", "draft"])) as { data: { id: string; params?: Record<string, unknown> | null }[] | null; error: unknown };
    for (const row of r.data ?? []) {
      const params = { ...(row.params ?? {}) };
      delete params.startDate;
      delete params.endDate;
      await db.from("clinic_opd_rounds").update({ start_date: start, end_date: end, params, updated_at: new Date(now).toISOString() }).eq("id", row.id);
    }
  } catch (e) {
    console.warn("opd round dates not moved:", e instanceof Error ? e.message : e);
  }
}

/** PUT /clinic/admin/opd/start-rules: the OPD start date per internship length (null removes one). */
export async function saveStartRules(db: Db, body: ClinicOpdStartRulesBody, actor: string, now: number): Promise<ClinicOpdRules> {
  const cohortId = body.cohortId;
  await settingsOrFail(db, cohortId);
  await notCompleted(db, cohortId);
  const stamp = new Date(now).toISOString();
  for (const r of body.rules) {
    if (r.startDate) readyOpd(await db.from("clinic_opd_start_rules").upsert({ cohort_id: cohortId, duration_key: r.durationKey, start_date: r.startDate, updated_by: actor, updated_at: stamp }, { onConflict: "cohort_id,duration_key" }), null);
    else readyOpd(await db.from("clinic_opd_start_rules").delete().eq("cohort_id", cohortId).eq("duration_key", r.durationKey), null);
  }
  await recordEvent(db, { cohort_id: cohortId, entity: "rule", action: "start_rules", actor, after: body.rules });
  await markOpdDirty(db, cohortId, "start_date", now);
  return getRules(db, cohortId);
}

/* ------------------------------------------------------ student: plan */

/** The time of day saved on the older form (clinic_opd_prefs.batch), or null. */
async function oldBatchOf(db: Db, cohortId: string, userId: string): Promise<ClinicOpdShift | null> {
  const r = softOpd(await db.from("clinic_opd_prefs").select("batch").eq("cohort_id", cohortId).eq("user_id", userId).maybeSingle(), null as { batch: ClinicOpdShift } | null);
  return r?.batch ?? null;
}

/** Students can change choices until the admin's date and time; after it, only the admin (owner, 20 Dec 2026; time added 21 Dec 2026). */
export function choicesLocked(raw: Record<string, unknown>, now: number): boolean {
  return lockedAt(raw, now);
}
export const LOCKED_CHOICES = "Choices are locked. Ask the admin to change.";

type Mine = {
  cohortId: string;
  raw: Record<string, unknown>;
  profile: OpdStudentRow & { details_locked?: boolean | null; details_saved_at?: string | null };
  joinedOn: string;
};

export async function mine(db: Db, userId: string, cohort: string | null | undefined): Promise<Mine | null> {
  const c = await studentCohort(db, userId, cohort);
  if (!c) return null;
  const raw = await opdSettingsRaw(db, c.cohortId);
  if (!raw) return null;
  const profile = softOpd(await db.from("clinic_opd_students").select("*").eq("cohort_id", c.cohortId).eq("user_id", userId).maybeSingle(), null as Mine["profile"] | null);
  const none: Mine["profile"] = { user_id: userId, status: "active", duration_key: null, duration_weeks: null, shift: null, start_override: null, end_override: null };
  return { cohortId: c.cohortId, raw, profile: profile ?? none, joinedOn: c.joinedOn ?? localDate(Date.now()) };
}

/**
 * The student's plan card (ClinicMyOpdPlan). Null before the OPD planning
 * update or when the student is in no cohort with OPD. Read for this student
 * only; nothing here names another student.
 */
export async function myOpdPlan(db: Db, userId: string, cohort: string | null | undefined, now: number): Promise<ClinicMyOpdPlan | null> {
  const m = await mine(db, userId, cohort);
  if (!m) return null;
  const { cohortId, raw, profile } = m;
  const today = localDate(now);
  const own = (t: string) => db.from(t).select("*").eq("cohort_id", cohortId).eq("user_id", userId);
  const [starts, pref, quota, extras, days, logs, sessions] = await Promise.all([
    softOpd(await db.from("clinic_opd_start_rules").select("*").eq("cohort_id", cohortId), [] as OpdStartRuleRow[]),
    must(await own("clinic_opd_prefs").maybeSingle(), null as { batch: ClinicBatch } | null),
    must(await own("clinic_case_quotas").maybeSingle(), null as { base: number | null } | null),
    fetchAll<{ count: number }>(() => own("clinic_case_extras")),
    fetchAll<{ id: string; date: string; batch: ClinicBatch; pinned?: boolean | null }>(() => own("clinic_opd_assignments").eq("state", "published").gte("date", today).order("date")),
    fetchAll<{ assignment_id: string; cases: number; absent: boolean }>(() => own("clinic_case_logs")),
    fetchAll<SessionRow>(() => db.from("clinic_sessions").select("*").contains("cohort_ids", [cohortId]).gte("date", today).order("date")),
  ]);
  const [records, awayRows, events, teamRow] = await Promise.all([
    (async () => softOpd(await allRows(() => own("clinic_case_records").order("id")), [] as { id: string; source: string; completion: string; assignment_id: string | null; paper_due_on: string | null }[]) ?? [])(),
    (async () => softOpd(await own("clinic_opd_away"), [] as { date: string; kind: "away" | "blocked" }[]) ?? [])(),
    (async () => softOpd(await own("clinic_opd_events").eq("entity", "assignment").order("created_at", { ascending: false }).limit(10), [] as EventRow[]) ?? [])(),
    (async () => softOpd(await own("clinic_team_members").maybeSingle(), null as { team_id: string } | null))(),
  ]);

  // Cases: records, plus logs that have none yet.
  const withRec = new Set(records.map((r) => r.assignment_id).filter(Boolean));
  // An OPD day's cases count once the admin accepted its case PDF (that writes the log).
  const accepted = new Set(logs.map((l) => l.assignment_id));
  const live = records.filter((r) => r.completion !== "void" && (r.source !== "opd" || !r.assignment_id || accepted.has(r.assignment_id)));
  let done = live.length;
  for (const l of logs) if (!l.absent && !withRec.has(l.assignment_id)) done += Math.max(0, Math.floor(Number(l.cases) || 0));
  const offline = live.filter((r) => r.source !== "opd").length;
  const required = typeof quota?.base === "number" ? Math.max(0, quota.base + extras.reduce((a, e) => a + (Number(e.count) || 0), 0)) : 0;
  const remaining = Math.max(0, required - done);
  const extraN = required ? extras.reduce((a, e) => a + (Number(e.count) || 0), 0) : 0;

  // Papers (a case with no paper uploaded yet is due by its date; changes asked).
  const papers = softOpd(await allRows(() => own("clinic_case_papers").order("id")), [] as { case_id: string; kind: string; status: string }[]) ?? [];
  const uploaded = new Set(papers.filter((p) => p.kind === "case" && ["submitted", "under_review", "approved"].includes(p.status)).map((p) => p.case_id));
  let due = 0;
  let overdue = 0;
  for (const r of live) {
    if (!r.paper_due_on || uploaded.has(r.id)) continue;
    if (today > r.paper_due_on) overdue++;
    else due++;
  }
  const changes = papers.filter((p) => p.status === "changes_requested").length;

  const loggedIds = new Set(logs.map((l) => l.assignment_id));
  const times = timesOf(raw);
  const sessionTime = (date: string, batch: ClinicBatch) => {
    const s = sessions.find((x) => x.date === date && batchOfKind(x.kind) === batch && x.status !== "cancelled");
    return s ? { start: hhmm(s.start_time), end: hhmm(s.end_time) } : times[batch];
  };
  let mates = new Map<string, number>();
  let mateNames = new Map<string, string[]>();
  if (teamRow?.team_id) {
    const ms = softOpd(await db.from("clinic_team_members").select("user_id").eq("team_id", teamRow.team_id), [] as { user_id: string }[]) ?? [];
    const others = ms.map((x) => x.user_id).filter((u) => u !== userId);
    if (others.length) {
      const nm = await namesOf(db, others);
      const theirs = must(await db.from("clinic_opd_assignments").select("user_id, date, batch").eq("cohort_id", cohortId).eq("state", "published").gte("date", today).in("user_id", others.slice(0, 200)), [] as { user_id: string; date: string; batch: string }[]);
      mates = new Map<string, number>();
      mateNames = new Map<string, string[]>();
      for (const t of theirs) {
        const key = `${t.date}|${t.batch}`;
        mates.set(key, (mates.get(key) ?? 0) + 1);
        const name = nm.get(t.user_id)?.name;
        if (name) mateNames.set(key, [...(mateNames.get(key) ?? []), name]);
      }
    }
  }
  const upcoming: ClinicOpdPlanDay[] = days
    .filter((d) => !loggedIds.has(d.id))
    .map((d) => ({ assignmentId: d.id, date: d.date, batch: d.batch, ...sessionTime(d.date, d.batch), pinned: Boolean(d.pinned), teamMates: mates.get(`${d.date}|${d.batch}`) ?? 0, teamMateNames: mateNames.get(`${d.date}|${d.batch}`) ?? [] }));

  const shift = (profile.shift ?? pref?.batch ?? null) as ClinicOpdShift | null;
  // The OPD dates the admin set (one source: the settings, else the newest round's).
  const win = await opdWindow(db, cohortId, raw);
  const datesSet = windowSet(win);
  const startDate = startDateFor(profile, starts ?? [], win.start, m.joinedOn);
  const endDate = (() => {
    if (profile.end_override) return profile.end_override;
    const d = durationOf(profile.duration_key, profile.duration_weeks);
    const n = d ? (d.key === "1m" ? 30 : d.key === "2m" ? 60 : d.key === "3m" ? 90 : (d.weeks ?? 0) * 7) : 0;
    return n ? addDays(startDate, n - 1) : null;
  })();
  // Before the admin sets the OPD dates nobody is asked: the card says calmly that days come later (no "tell us" nag).
  const detailsMissing = missingOpdPrefs(profile, pref?.batch ?? null).length > 0 && datesSet;
  const status: ClinicOpdPlanStatus =
    profile.status === "on_hold" || profile.status === "withdrawn"
      ? "on_hold"
      : profile.status === "finished_by_admin" || (required > 0 && remaining === 0)
        ? "finished"
        : detailsMissing
          ? "needs_details"
          : upcoming.length
            ? "scheduled"
            : startDate > today
              ? "not_started"
              : "waiting";

  const updates: ClinicOpdUpdate[] = events.map((e) => ({
    id: e.id,
    at: e.created_at,
    text: studentNotice([e], times)?.text ?? "Your OPD days changed.",
    was: e.from_date && e.from_batch ? { date: e.from_date, batch: e.from_batch } : null,
    now: e.to_date && e.to_batch ? { date: e.to_date, batch: e.to_batch } : null,
  }));

  const notice = typeof raw.notice_days === "number" ? raw.notice_days : 2;
  const editableFrom = addDays(today, notice);
  const lastOpen = win.end ?? endDate ?? addDays(today, 26 * 7);
  // Only dates inside the cohort's OPD start to end, as the admin set them. None before both are set (students are not asked yet).
  const opdStart = win.start && win.start > editableFrom ? win.start : editableFrom;
  // No seats per weekday set yet reads as Monday to Saturday (as rounds do): the calendar is never empty inside set dates.
  const openDates = !datesSet ? [] : studentOpenDates({ seats: (raw.seats ?? {}) as never, holidays: (raw.holidays as string[] | null) ?? [], from: opdStart, to: lastOpen < opdStart ? opdStart : lastOpen });
  // The last day locks a filled answer only: a student who has not filled can still fill.
  const locked = answerLocked(raw, now, Boolean(shift));
  const allDays = softOpd(await allRows(() => own("clinic_opd_assignments").eq("state", "published").order("date").order("id")), [] as { id: string; date: string; batch: ClinicBatch }[]) ?? [];
  const completed = (await cohortCompleted(db, cohortId)).completed;
  const ranges = await readRanges(db, cohortId, userId).catch(() => null);
  return {
    status,
    tentative: true,
    duration: durationOf(profile.duration_key, profile.duration_weeks),
    startDate,
    endDate,
    shift,
    upcoming,
    cases: { done, offline, required, remaining, ...(extraN ? { extra: extraN } : {}) },
    papers: { due, overdue, changes },
    updates,
    availability: {
      shift,
      durationKey: profile.duration_key,
      durationWeeks: profile.duration_weeks,
      away: awayRows.filter((a) => a.kind === "away" && a.date >= today).map((a) => a.date).sort(),
      blocked: awayRows.filter((a) => a.kind === "blocked" && a.date >= today).map((a) => a.date).sort(),
      canEdit: !completed && !locked && profile.status !== "withdrawn" && status !== "finished",
      // Changeable any time until the admin's last day (owner, 21 Dec 2026: no "pick once").
      canEditDetails: !completed && !locked && profile.status !== "withdrawn",
      editableFrom,
      openDates,
      ...(ranges ? { ranges: ranges.filter(shown).map(rangeView), maxRangeDays: MAX_SELF_DAYS } : {}),
      ...(locked ? { locked: true } : {}),
      datesSet,
    },
    schedule: allDays.map((d) => ({ date: d.date, batch: d.batch, done: loggedIds.has(d.id) })),
  };
}

/**
 * PUT /clinic/opd/availability: the student's internship length and time of day
 * (changeable until the admin's last day) and their dates away from editableFrom on.
 * Answers the plan card.
 */
export async function saveAvailability(db: Db, userId: string, body: ClinicOpdAvailabilityBody, now: number): Promise<ClinicMyOpdPlan> {
  const m = await mine(db, userId, body.cohortId);
  if (!m) throw new ApiFail("unavailable", OPD_NOT_READY);
  const { cohortId, raw, profile } = m;
  await notCompleted(db, cohortId);
  const today = localDate(now);
  if (answerLocked(raw, now, Boolean(profile.shift ?? (await oldBatchOf(db, cohortId, userId))))) throw new ApiFail("conflict", LOCKED_CHOICES);
  const notice = typeof raw.notice_days === "number" ? raw.notice_days : 2;
  const editableFrom = addDays(today, notice);
  // The internship length is the admin's (20 Dec 2026): an older app may still send one; it only fills a blank.
  if (profile.duration_key) body = { ...body, durationKey: undefined, durationWeeks: undefined };
  const wantsDetails = body.shift !== undefined || body.durationKey !== undefined || body.durationWeeks !== undefined;
  const changesDetails =
    wantsDetails &&
    ((body.shift !== undefined && body.shift !== profile.shift) ||
      (body.durationKey !== undefined && body.durationKey !== profile.duration_key) ||
      (body.durationWeeks !== undefined && (body.durationWeeks ?? null) !== (profile.duration_weeks ?? null)));
  if (profile.status === "withdrawn") throw new ApiFail("conflict", "Your OPD is closed. Ask the admin.");

  // After the schedule is out, a new day away is an OPD leave (it uses a leave and the admin decides). Days already given stay.
  if (body.away?.length) {
    const win = await publishedWindow(db, cohortId, userId, today);
    if (win && body.away.some((d) => d >= win.from && d <= win.to)) {
      const given = new Set((softOpd(await db.from("clinic_opd_away").select("date").eq("cohort_id", cohortId).eq("user_id", userId), [] as { date: string }[]) ?? []).map((r) => r.date));
      if (body.away.some((d) => d >= win.from && d <= win.to && !given.has(d))) throw new ApiFail("conflict", ASK_OPD_LEAVE, { reason: "ask_opd_leave" });
    }
  }

  const patch: Record<string, unknown> = {};
  if (changesDetails) {
    const key = body.durationKey ?? profile.duration_key;
    const weeks = key === "other" ? (body.durationWeeks ?? profile.duration_weeks ?? null) : null;
    if (key === "other" && !weeks) throw new ApiFail("bad_request", "Say how many weeks your internship is.", { fields: ["durationWeeks"] });
    patch.shift = body.shift ?? profile.shift;
    patch.duration_key = key;
    patch.duration_weeks = weeks;
    // Saved, but never locked: the student can change it until the admin's last day.
    if (patch.shift) {
      patch.details_saved_at = new Date(now).toISOString();
      patch.details_locked = false;
    }
  }
  if (Object.keys(patch).length || !("cohort_id" in (profile as object))) {
    readyOpd(await db.from("clinic_opd_students").upsert({ cohort_id: cohortId, user_id: userId, ...(("cohort_id" in (profile as object)) ? {} : { status: "active" }), ...patch, updated_by: userId, updated_at: new Date(now).toISOString() }, { onConflict: "cohort_id,user_id" }), null);
  }
  if (body.away !== undefined) {
    const rows = softOpd(await db.from("clinic_opd_away").select("date, kind").eq("cohort_id", cohortId).eq("user_id", userId), [] as { date: string; kind: string }[]) ?? [];
    const blocked = new Set(rows.filter((r) => r.kind === "blocked").map((r) => r.date));
    const mineNow = body.away.filter((d) => !blocked.has(d) && d >= editableFrom);
    // Any number of single dates, no admin OK needed (owner, 20 Dec 2026); the board shows students away a lot.
    await replaceDates(db, cohortId, userId, "away", mineNow, editableFrom, userId, null);
  }
  if (patch.shift) await syncOldBatch(db, cohortId, userId, patch.shift as ClinicOpdShift, userId);
  await recordEvent(db, { cohort_id: cohortId, user_id: userId, entity: "student", action: "availability", actor: userId, after: { ...patch, away: body.away?.length ?? undefined } });
  await markOpdDirty(db, cohortId, "availability", now);
  const plan = await myOpdPlan(db, userId, cohortId, now);
  if (!plan) throw new ApiFail("unavailable", OPD_NOT_READY);
  return plan;
}

/** GET /clinic/today `opdPlan`: the small card from the full plan (null when there is none). */
export function todayOpdPlan(plan: ClinicMyOpdPlan | null): NonNullable<ClinicTodayOpdPlanFields["opdPlan"]> | null {
  if (!plan) return null;
  const n = plan.upcoming[0] ?? null;
  return {
    status: plan.status,
    next: n ? { date: n.date, batch: n.batch, start: n.start, end: n.end } : null,
    casesDone: plan.cases.done,
    casesRequired: plan.cases.required,
    ...(plan.cases.extra ? { casesExtra: plan.cases.extra } : {}),
    papersDue: plan.papers.due + plan.papers.overdue + plan.papers.changes,
  };
}
