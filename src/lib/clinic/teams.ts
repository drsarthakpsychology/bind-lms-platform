import { timeWords, hoursWords } from "@/lib/times";
import "server-only";
import { engineOn, refuseInEngineMode, withoutLogged } from "./engine/guard";
import type {
  ClinicBatch,
  ClinicBatchTimes,
  ClinicBuildTeamsBody,
  ClinicDayRequest,
  ClinicMyTeam,
  ClinicScheduleChange,
  ClinicScheduleSync,
  ClinicTeam,
  ClinicTeamEditBody,
  ClinicTeamSchedule,
  ClinicTeamsResult,
  ClinicTeamsView,
  ClinicTimesBody,
  ClinicMyTeamRoundFields,
  ClinicTeamsModeFields,
} from "@/lib/app-api/contract";
import { tableMissing } from "@/lib/app-api/devices";
import { ApiFail } from "@/lib/app-api/respond";
import { notifyClinic } from "@/lib/notify/clinic";
import { sendNotifications } from "@/lib/notify/send";
import { textToHtml } from "@/lib/email/rich-html";
import { appUrl } from "@/lib/app-url";
import { assertSandbox, chunk, cohortStudents, loadBundle, loadSettings, must, namesOf, opdTaking, requireCohort, studentCohort, todayOf, type Bundle, type Db, type Person } from "./data";
import { opdDays, seatsOn } from "./opd";
import { ensureOpdSessions } from "./opd-sessions";
import { TEAM_RULE, buildTeams, changedUsers, diffPlan, leadsNeeded, nextTeamNames, planTeams, suggestedLeads, type PlanDiff, type RotResult, type RotTeam } from "./team-plan";
import { addDays, weekday } from "./time";
import { batchOfKind } from "./timetable";
import type { OpdSettingsRow } from "./types";

/**
 * OPD by teams, the database side (the pure parts are in ./team-plan.ts).
 *
 * Before supabase/migrations_pending/2026_12_06_opd_teams.sql runs, every read
 * here answers `ready: false` (students see nothing new, the admin sees "not
 * ready yet") and every write answers 503 `unavailable`.
 *
 * The schedule is automatic: making teams, moving a student, and deciding a
 * fixed weekday request update the published OPD days at once, but only from
 * the end of the freeze window on (settings "freeze days"). Days inside the
 * freeze window never change by themselves; the admin's "Update schedule"
 * also fills days in it that nobody has yet. Students whose days change get a
 * notice.
 */

export type TeamRow = {
  id: string;
  cohort_id: string;
  batch: ClinicBatch;
  name: string;
  position: number;
  lead_id: string | null;
  created_at: string;
  /** After the 2026_12_14 OPD rounds step (absent before). */
  round_id?: string | null;
  archived_at?: string | null;
  chat_link?: string | null;
};
export type MemberRow = { cohort_id: string; user_id: string; team_id: string };
export type DayRequestRow = {
  id: string;
  cohort_id: string;
  user_id: string;
  /** Null for change requests (after the 2026_12_14 OPD rounds step). */
  weekday: number | null;
  reason: string | null;
  status: "pending" | "approved" | "rejected" | "withdrawn";
  decided_by: string | null;
  decided_at: string | null;
  decision_note: string | null;
  created_at: string;
  /** After the 2026_12_14 OPD rounds step (absent before: a fixed weekday request). */
  kind?: "weekday" | "date" | "batch" | "other";
  round_id?: string | null;
  from_date?: string | null;
  to_batch?: ClinicBatch | null;
  applied?: unknown;
};

/** A fixed weekday request (every row before the OPD rounds step). */
export const isWeekdayRow = (r: DayRequestRow): r is DayRequestRow & { weekday: number } => (r.kind ?? "weekday") === "weekday" && typeof r.weekday === "number";

export const NOT_READY = "OPD teams are not switched on yet. Run the OPD teams database step first.";
export const DEFAULT_TIMES: ClinicBatchTimes = { morning: { start: "11:00", end: "14:00" }, evening: { start: "17:00", end: "20:00" } };
export const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

type Res<T> = { data: T | null; error: { code?: string; message?: string } | null };

/** A table or column of the teams step is not in the database yet. */
export function stepMissing(e: { code?: string; message?: string } | null | undefined): boolean {
  if (!e) return false;
  return tableMissing(e) || e.code === "42703" || e.code === "PGRST204" || (/clinic_teams|clinic_team_members|clinic_day_requests|batch_times|clinic_opd_rounds|clinic_opd_round_prefs|archived_at|chat_link|round_id|team_id|from_date|to_batch/.test(e.message ?? "") && /does not exist|schema cache|could not find/i.test(e.message ?? ""));
}

/** The rows, or null when the teams step is not in the database yet. */
export function soft<T>(r: Res<T>, fallback: T): T | null {
  if (r.error && stepMissing(r.error)) return null;
  return must(r, fallback);
}

/** Old team actions refused once a cohort's schedule is made from preferences. */
export const ROUND_MODE = "This cohort's OPD schedule is made from preferences. Open OPD schedule to change it.";

/**
 * True when the cohort has any OPD preference round that is not cancelled
 * (collecting, closed, draft, publishing or published): from the first round
 * on, the schedule is made from preferences and the old rotation must never
 * rewrite it, also while the next period's answers are collected. Old screens
 * still read teams and days as before; only old writes that would re-run the
 * rotation are refused. Cancelling the only round switches it back. False
 * before the OPD rounds step. (Here, not in ./rounds.ts, so the old team code
 * needs no import from the rounds code.)
 */
export async function roundModeOf(db: Db, cohortId: string): Promise<boolean> {
  const rows = soft(await db.from("clinic_opd_rounds").select("id, status").eq("cohort_id", cohortId), [] as { id: string; status: string }[]);
  return Boolean(rows?.some((r) => r.status !== "cancelled"));
}

export async function refuseInRoundMode(db: Db, cohortId: string): Promise<void> {
  if (await roundModeOf(db, cohortId)) throw new ApiFail("conflict", ROUND_MODE);
}

const ready = <T>(v: T | null): T => {
  if (v === null) throw new ApiFail("unavailable", NOT_READY);
  return v;
};

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
/** The times saved for the cohort, or the defaults (11 to 2, 5 to 8). */
export function timesOf(settings: unknown): ClinicBatchTimes {
  const raw = (settings as { batch_times?: unknown } | null)?.batch_times as Partial<Record<ClinicBatch, { start?: unknown; end?: unknown }>> | undefined;
  const one = (b: ClinicBatch) => {
    const r = raw?.[b];
    const start = typeof r?.start === "string" && HHMM.test(r.start) ? r.start : DEFAULT_TIMES[b].start;
    const end = typeof r?.end === "string" && HHMM.test(r.end) ? r.end : DEFAULT_TIMES[b].end;
    return { start, end };
  };
  return { morning: one("morning"), evening: one("evening") };
}

/** "11:00" as "11 am", "14:00" as "2 pm", "17:30" as "5:30 pm". */
export const clockWords = timeWords;

/** "Next: Tue 1 Dec, 11 am to 2 pm; ...; and 3 more." from sorted "date|batch" keys. */
export function nextDaysLine(keys: readonly string[], times: ClinicBatchTimes): string {
  const line = (k: string) => {
    const batch = k.slice(11) as ClinicBatch;
    return `${fmtDay(k.slice(0, 10))}, ${hoursWords(times[batch].start, times[batch].end)}`;
  };
  return `Next: ${keys.slice(0, 5).map(line).join("; ")}${keys.length > 5 ? `; and ${keys.length - 5} more` : ""}.`;
}

const fmtDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/* ------------------------------------------------------------- reads */

export async function loadTeams(db: Db, cohortId: string): Promise<{ teams: TeamRow[]; members: MemberRow[] } | null> {
  const all = soft(await db.from("clinic_teams").select("*").eq("cohort_id", cohortId).order("position"), [] as TeamRow[]);
  if (all === null) return null;
  // An archived team (an earlier period) is kept for history but is not a team any more.
  const teams = all.filter((t) => !t.archived_at);
  const members = soft(await db.from("clinic_team_members").select("cohort_id, user_id, team_id").eq("cohort_id", cohortId), [] as MemberRow[]);
  if (members === null) return null;
  return { teams: [...teams].sort((a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at)), members };
}

/** True when the cohort plans OPD by teams (it has at least one team). False before the SQL. */
export async function teamsActive(db: Db, cohortId: string): Promise<boolean> {
  return Boolean((await loadTeams(db, cohortId))?.teams.length);
}

async function loadRequests(db: Db, cohortId: string, userId?: string): Promise<DayRequestRow[] | null> {
  let q = db.from("clinic_day_requests").select("*").eq("cohort_id", cohortId);
  if (userId) q = q.eq("user_id", userId);
  return soft(await q.order("created_at", { ascending: false }), [] as DayRequestRow[]);
}

/** Change requests have no weekday: -1, or the weekday of the date they ask about. */
export function toDayRequest(r: DayRequestRow): ClinicDayRequest {
  const w = typeof r.weekday === "number" ? r.weekday : r.from_date ? weekday(r.from_date) : -1;
  return { id: r.id, weekday: w, reason: r.reason, status: r.status, decisionNote: r.decision_note, createdAt: r.created_at, decidedAt: r.decided_at };
}

/** Approved fixed weekdays by student. */
export function fixedDays(rows: readonly DayRequestRow[]): Map<string, number> {
  return new Map(rows.filter(isWeekdayRow).filter((r) => r.status === "approved").map((r) => [r.user_id, r.weekday]));
}

/* ----------------------------------------------------------- student */

const EMPTY_TEAM = (cohortId: string | null, times: ClinicBatchTimes = DEFAULT_TIMES, batch: ClinicBatch | null = null, isReady = false): ClinicMyTeam => ({ v: 1, ready: isReady, cohortId, batch, times, team: null, request: null, canRequest: false });

/**
 * My time of day (with its times), my team (its name, lead and members) and my fixed weekday request. Never an error before the SQL.
 * Round mode (schedule made from preferences): `canRequest` is false, and `batch` is null unless the caller
 * says it knows round mode (`roundAware`, `?mode=round`), so older apps hide "Same day every week".
 */
export async function myTeam(db: Db, userId: string, cohort: string | null | undefined, opts: { roundAware?: boolean } = {}): Promise<ClinicMyTeam & ClinicMyTeamRoundFields> {
  const c = await studentCohort(db, userId, cohort);
  if (!c) return EMPTY_TEAM(null);
  let settings: OpdSettingsRow;
  let batch: ClinicBatch | null = null;
  try {
    settings = await loadSettings(db, c.cohortId);
    batch = must(await db.from("clinic_opd_prefs").select("batch").eq("user_id", userId).eq("cohort_id", c.cohortId).maybeSingle(), null as { batch: ClinicBatch } | null)?.batch ?? null;
  } catch (e) {
    if (e instanceof ApiFail && e.code === "unavailable") return EMPTY_TEAM(c.cohortId);
    throw e;
  }
  const times = timesOf(settings);
  const mine = soft(await db.from("clinic_team_members").select("team_id").eq("cohort_id", c.cohortId).eq("user_id", userId).maybeSingle(), null as { team_id: string } | null);
  const allRequests = await loadRequests(db, c.cohortId, userId);
  if (mine === null || allRequests === null) return EMPTY_TEAM(c.cohortId, times, batch);
  // Change requests (round 13) are not fixed weekday requests: older apps never see them here.
  const requests = allRequests.filter(isWeekdayRow);
  const roundOn = await roundModeOf(db, c.cohortId);
  let team: ClinicMyTeam["team"] = null;
  let chatLink: string | null = null;
  if (mine) {
    const row = must(await db.from("clinic_teams").select("*").eq("id", mine.team_id).maybeSingle(), null as TeamRow | null);
    if (row && !row.archived_at) {
      chatLink = row.chat_link ?? null;
      const ms = must(await db.from("clinic_team_members").select("user_id").eq("team_id", row.id), [] as { user_id: string }[]);
      const names = await namesOf(db, ms.map((m) => m.user_id));
      const members = ms
        .map((m) => ({ userId: m.user_id, name: names.get(m.user_id)?.name ?? null, lead: m.user_id === row.lead_id }))
        .sort((a, b) => Number(b.lead) - Number(a.lead) || (a.name ?? "").localeCompare(b.name ?? ""));
      const lead = members.find((m) => m.lead) ?? null;
      team = { id: row.id, name: row.name, batch: row.batch, lead: lead ? { userId: lead.userId, name: lead.name } : null, members };
    }
  }
  const active = requests.find((r) => r.status === "pending" || r.status === "approved");
  const request = active ?? requests[0] ?? null;
  return {
    v: 1,
    ready: true,
    cohortId: c.cohortId,
    batch: roundOn && !opts.roundAware ? null : batch,
    times,
    team,
    request: request ? toDayRequest(request) : null,
    canRequest: !active && !roundOn,
    mode: roundOn ? "round" : "rotation",
    chatLink,
  };
}

/* ------------------------------------------------------------- admin */

export async function teamsView(db: Db, cohort: string | null | undefined, now: number): Promise<ClinicTeamsView & ClinicTeamsModeFields> {
  const cohortId = await requireCohort(db, cohort);
  const mode = (await roundModeOf(db, cohortId)) ? ("round" as const) : ("rotation" as const);
  const settings = await loadSettings(db, cohortId);
  const times = timesOf(settings);
  const people = await cohortStudents(db, cohortId);
  const prefs = must(await db.from("clinic_opd_prefs").select("user_id, batch").eq("cohort_id", cohortId), [] as { user_id: string; batch: ClinicBatch }[]);
  const batchOf = new Map(prefs.map((p) => [p.user_id, p.batch]));
  const loaded = await loadTeams(db, cohortId);
  const requests = await loadRequests(db, cohortId);
  const rule = { ...TEAM_RULE };
  if (!loaded || !requests) {
    return { v: 1, ready: false, cohortId, times, rule, teams: [], students: people.map((p) => ({ userId: p.userId, name: p.name, roll: p.roll, batch: batchOf.get(p.userId) ?? null, teamId: null })), waiting: [], mode };
  }
  const known = new Set(people.map((p) => p.userId));
  const teamOf = new Map(loaded.members.filter((m) => known.has(m.user_id)).map((m) => [m.user_id, m.team_id]));
  const fixed = fixedDays(requests);
  let turns: Map<string, number> = new Map();
  try {
    const ctx = await scheduleCtx(db, cohortId, now);
    if (ctx) for (const t of compute(ctx, false).rot.turns) if (t.teamId) turns.set(t.teamId, (turns.get(t.teamId) ?? 0) + 1);
  } catch {
    turns = new Map();
  }
  const teams: ClinicTeam[] = loaded.teams.map((t) => {
    const members = people
      .filter((p) => teamOf.get(p.userId) === t.id)
      .map((p) => ({ userId: p.userId, name: p.name, roll: p.roll, lead: p.userId === t.lead_id, fixedWeekday: fixed.get(p.userId) ?? null, batchMismatch: (batchOf.get(p.userId) ?? t.batch) !== t.batch }))
      .sort((a, b) => Number(b.lead) - Number(a.lead) || (a.name ?? "").localeCompare(b.name ?? ""));
    return { id: t.id, name: t.name, batch: t.batch, position: t.position, leadId: t.lead_id, members, days: turns.get(t.id) ?? 0, small: members.length < TEAM_RULE.min, big: members.length > TEAM_RULE.max };
  });
  // Not on the OPD list and in no team: they do not do OPD, so they are never "new students" to place (owner, 23 Dec 2026).
  const taking = await opdTaking(db, cohortId);
  const out = (u: string) => Boolean(taking) && !taking!.has(u) && !teamOf.get(u);
  const students = people.filter((p) => !out(p.userId)).map((p) => ({ userId: p.userId, name: p.name, roll: p.roll, batch: batchOf.get(p.userId) ?? null, teamId: teamOf.get(p.userId) ?? null }));
  const notDoing = people.filter((p) => out(p.userId)).map((p) => ({ userId: p.userId, name: p.name, roll: p.roll }));
  const waiting = (["morning", "evening"] as const).map((batch) => {
    const count = students.filter((s) => s.batch === batch && !s.teamId).length;
    return { batch, count, suggestedLeads: suggestedLeads(count), leadsNeeded: leadsNeeded(count), hasTeams: teams.some((t) => t.batch === batch) };
  });
  return { v: 1, ready: true, cohortId, times, rule, teams, students, waiting, notDoing, mode };
}

async function insertTeams(db: Db, cohortId: string, batch: ClinicBatch, made: { name: string; leadId: string | null; members: string[] }[], startPosition: number, actor: string | null): Promise<void> {
  for (const [i, t] of made.entries()) {
    const r = await db.from("clinic_teams").insert({ id: crypto.randomUUID(), cohort_id: cohortId, batch, name: t.name, position: startPosition + i, lead_id: t.leadId, created_by: actor }).select("*");
    if (r.error?.code === "23505") throw new ApiFail("conflict", "Teams just changed. Reload and try again.");
    const row = ready(soft(r, [] as TeamRow[]))[0];
    if (!row) throw new ApiFail("server_error");
    const m = await db.from("clinic_team_members").insert(t.members.map((u) => ({ cohort_id: cohortId, user_id: u, team_id: row.id, added_by: actor })));
    if (m.error) {
      // No empty team left behind: its name stays free for the next try.
      await db.from("clinic_teams").delete().eq("id", row.id);
      if (m.error.code === "23505") throw new ApiFail("conflict", "A student is already in a team. Reload and try again.");
    }
    ready(soft(m, null));
  }
}

/** Makes teams from the students of one time of day who are not in a team yet, then updates the schedule. */
export async function buildTeamsFor(db: Db, body: ClinicBuildTeamsBody, actor: string, now: number): Promise<ClinicTeamsResult> {
  const cohortId = await requireCohort(db, body.cohortId);
  await assertSandbox([cohortId]);
  const loaded = ready(await loadTeams(db, cohortId));
  await refuseInRoundMode(db, cohortId);
  await refuseInEngineMode(db, cohortId);
  const people = await cohortStudents(db, cohortId);
  const prefs = must(await db.from("clinic_opd_prefs").select("user_id, batch").eq("cohort_id", cohortId).eq("batch", body.batch), [] as { user_id: string }[]);
  const inBatch = new Set(prefs.map((p) => p.user_id));
  const placed = new Set(loaded.members.map((m) => m.user_id));
  const taking = await opdTaking(db, cohortId);
  const free = people.filter((p) => inBatch.has(p.userId) && !placed.has(p.userId) && (!taking || taking.has(p.userId)));
  const r = buildTeams({ people: free.map((p) => ({ userId: p.userId, name: p.name })), leadIds: body.leadIds, usedNames: loaded.teams.map((t) => t.name) });
  if (!r.ok) {
    if (r.reason === "no_students") throw new ApiFail("conflict", "Every student of this time of day is already in a team.");
    throw new ApiFail("bad_request", "A lead you picked is already in a team or not in this time of day.", { fields: ["leadIds"] });
  }
  const start = loaded.teams.reduce((n, t) => Math.max(n, t.position + 1), 0);
  await insertTeams(db, cohortId, body.batch, r.teams, start, actor);
  // A leftover case-based draft could later be published over the team schedule: it goes now.
  must(await db.from("clinic_opd_assignments").delete().eq("cohort_id", cohortId).eq("state", "draft"), null);
  const sync = await syncSchedule(db, cohortId, actor, now, { fillEmpty: true });
  return { view: await teamsView(db, cohortId, now), sync };
}

/** The database function is not there yet (pending SQL not pasted). */
function fnMissing(e: { code?: string; message?: string }): boolean {
  return e.code === "PGRST202" || e.code === "42883" || /clinic_delete_empty_team/.test(e.message ?? "");
}

const NOT_EMPTY = "Only an empty team can be deleted. Move or take out its students first.";

/**
 * Delete a team only while nobody is in it. The members are read again right
 * before the delete (a move a moment ago counts), and a move that lands during
 * the delete itself finds the team gone and says so (see the move in editTeam).
 * First choice: the database function clinic_delete_empty_team (pending SQL
 * 2026_12_15_clinic_delete_team.sql), which checks and deletes in one locked step.
 * Until that file runs (or if the call fails) the old two-call path below is used.
 */
export async function deleteEmptyTeam(db: Db, cohortId: string, teamId: string): Promise<void> {
  if (typeof db.rpc === "function") {
    const r = (await db.rpc("clinic_delete_empty_team", { p_cohort: cohortId, p_team: teamId })) as { data: unknown; error: { code?: string; message?: string } | null };
    if (!r.error) {
      if (r.data === "not_empty") throw new ApiFail("conflict", NOT_EMPTY);
      if (r.data === "deleted" || r.data === "gone") return;
    } else if (!fnMissing(r.error)) {
      console.error("clinic delete team:", r.error.code, r.error.message);
    }
  }
  const now = must(await db.from("clinic_team_members").select("user_id").eq("cohort_id", cohortId).eq("team_id", teamId), [] as { user_id: string }[]);
  if (now.length) throw new ApiFail("conflict", NOT_EMPTY);
  must(await db.from("clinic_teams").delete().eq("id", teamId).eq("cohort_id", cohortId), null);
}

/** One change by hand: move a student, change a lead, rename a team, take a student out of a team, or delete an empty team. */
export async function editTeam(db: Db, body: ClinicTeamEditBody, actor: string, now: number): Promise<ClinicTeamsResult> {
  const cohortId = await requireCohort(db, body.cohortId);
  await assertSandbox([cohortId]);
  const loaded = ready(await loadTeams(db, cohortId));
  const team = loaded.teams.find((t) => t.id === body.teamId);
  if (!team) throw new ApiFail("not_found", "That team was not found.");
  // Rename and lead still work in round mode; everything that changes who is in a team goes through OPD schedule.
  if (body.action !== "rename" && body.action !== "lead") {
    await refuseInRoundMode(db, cohortId);
    await refuseInEngineMode(db, cohortId);
  }
  let sync: ClinicScheduleSync | null = null;
  if (body.action === "rename") {
    const name = body.name.trim().replace(/\s+/g, " ");
    if (!name) throw new ApiFail("bad_request", "Give the team a name.", { fields: ["name"] });
    if (loaded.teams.some((t) => t.id !== team.id && t.name.toLowerCase() === name.toLowerCase())) throw new ApiFail("conflict", "Another team has that name.");
    const r = await db.from("clinic_teams").update({ name }).eq("id", team.id);
    if (r.error?.code === "23505") throw new ApiFail("conflict", "Another team has that name.");
    must(r, null);
  } else if (body.action === "lead") {
    if (!loaded.members.some((m) => m.team_id === team.id && m.user_id === body.userId)) throw new ApiFail("bad_request", "The lead must be in the team.", { fields: ["userId"] });
    must(await db.from("clinic_teams").update({ lead_id: body.userId }).eq("id", team.id), null);
  } else if (body.action === "remove") {
    // Out of the team, nothing else: their days stay until they join a team (Move, make teams, or Update schedule).
    if (!loaded.members.some((m) => m.team_id === team.id && m.user_id === body.userId)) throw new ApiFail("conflict", "That student is not in this team any more. Reload and try again.");
    if (team.lead_id === body.userId) must(await db.from("clinic_teams").update({ lead_id: null }).eq("id", team.id), null);
    must(await db.from("clinic_team_members").delete().eq("cohort_id", cohortId).eq("user_id", body.userId).eq("team_id", team.id), null);
  } else if (body.action === "delete") {
    // Only an empty team: an empty team never gets OPD days, so the schedule does not change.
    if (loaded.members.some((m) => m.team_id === team.id)) throw new ApiFail("conflict", NOT_EMPTY);
    await deleteEmptyTeam(db, cohortId, team.id);
  } else {
    const people = await cohortStudents(db, cohortId);
    if (!people.some((p) => p.userId === body.userId)) throw new ApiFail("not_found", "That student is not in this cohort.");
    const was = loaded.members.find((m) => m.user_id === body.userId);
    if (was?.team_id === team.id) return { view: await teamsView(db, cohortId, now), sync: null };
    if (was) {
      const old = loaded.teams.find((t) => t.id === was.team_id);
      if (old?.lead_id === body.userId) must(await db.from("clinic_teams").update({ lead_id: null }).eq("id", old.id), null);
    }
    must(await db.from("clinic_team_members").upsert({ cohort_id: cohortId, user_id: body.userId, team_id: team.id, added_by: actor, added_at: new Date(now).toISOString() }, { onConflict: "cohort_id,user_id" }), null);
    // A delete of this team at the same moment would drop the new membership with it: say so instead of a silent "moved".
    if (!must(await db.from("clinic_teams").select("id").eq("id", team.id), [] as { id: string }[]).length) throw new ApiFail("conflict", "That team was just deleted. Pick another team.");
    // The team's time of day is the student's time of day.
    must(await db.from("clinic_opd_prefs").upsert({ user_id: body.userId, cohort_id: cohortId, batch: team.batch, set_by: actor, updated_at: new Date(now).toISOString() }, { onConflict: "user_id,cohort_id" }), null);
    sync = await syncSchedule(db, cohortId, actor, now, { onlyUsers: [body.userId], placeNew: false });
  }
  return { view: await teamsView(db, cohortId, now), sync };
}

/* ------------------------------------------------------------ message */

/** The most the admin may write in one team message. */
export const MAX_TEAM_MESSAGE = 1000;
export const MAX_TEAM_SUBJECT = 140;

/** Web-only: the admin writes one message to every member of a team. */
export type TeamMessageBody = { cohortId: string; teamId: string; subject?: string; text: string; /** An email too, only when the admin switched it on. */ alsoEmail?: boolean };
/** How the send went, in students: `notified` have the notice, `failed` do not, `total` the team's size. */
export type TeamMessageResult = { notified: number; failed: number; total: number };

/**
 * One message to every student of one team, through the same clinic notice
 * path as the automatic OPD notices (bell + push; see notifyClinicResult).
 * A message never changes the schedule, so it also works in round mode.
 * Answers how many members were reached so the admin can be told when some
 * were not.
 */
export async function messageTeam(db: Db, body: TeamMessageBody, actor: string): Promise<TeamMessageResult> {
  const cohortId = await requireCohort(db, body.cohortId);
  await assertSandbox([cohortId]);
  const text = (body.text ?? "").trim().replace(/\s+/g, " ");
  if (!text) throw new ApiFail("bad_request", "Write the message first.", { fields: ["text"] });
  if (text.length > MAX_TEAM_MESSAGE) throw new ApiFail("bad_request", `Keep the message to ${MAX_TEAM_MESSAGE} characters.`, { fields: ["text"] });
  const subject = (body.subject ?? "").trim().replace(/\s+/g, " ");
  if (subject.length > MAX_TEAM_SUBJECT) throw new ApiFail("bad_request", `Keep the subject to ${MAX_TEAM_SUBJECT} characters.`, { fields: ["subject"] });
  const loaded = ready(await loadTeams(db, cohortId));
  const team = loaded.teams.find((t) => t.id === body.teamId);
  if (!team) throw new ApiFail("not_found", "That team was not found.");
  const members = must(await db.from("clinic_team_members").select("user_id").eq("cohort_id", cohortId).eq("team_id", team.id), [] as { user_id: string }[]);
  if (!members.length) throw new ApiFail("conflict", "This team has no students to message.");
  const title = subject || `Your OPD team: ${team.name}`;
  // In-app bell and phone push, and an email only when it was switched on (Kavya, 26 Dec 2026).
  const html = `${textToHtml(text)}<p><a href="${appUrl()}/opd">Open your schedule</a></p>`;
  const result = await sendNotifications({ userIds: members.map((m) => m.user_id), title, html, type: "message", sentBy: actor, alsoEmail: body.alsoEmail === true });
  // Nobody got it: say why, never "sent to 0". A stop part way still counts who it reached.
  if (result.error && !result.created) throw new ApiFail(result.needsDbStep ? "unavailable" : "server_error", result.error);
  if (result.error) console.error("messageTeam: stopped part way:", result.error);
  // Counted in students: a failed or waiting email copy is not a missed student, they have the notice in the app.
  return { notified: result.created, failed: Math.max(0, members.length - result.created), total: members.length };
}

/**
 * The admin changed a student's time of day. With teams: the student leaves a
 * team of the other time of day (and stops being its lead) and joins the
 * smallest team of the new time of day that is under the team size limit
 * (ties: the earliest made). A new team is made only when every team of that
 * time of day is full or there is none. Then only that student's days change,
 * from the end of the freeze window on. Null when there are no teams (or before the SQL).
 */
export async function teamsAfterBatchChange(db: Db, cohortId: string, userId: string, batch: ClinicBatch, actor: string, now: number): Promise<ClinicScheduleSync | null> {
  const loaded = await loadTeams(db, cohortId);
  if (!loaded || !loaded.teams.length) return null;
  const was = loaded.members.find((m) => m.user_id === userId);
  const old = was ? loaded.teams.find((t) => t.id === was.team_id) : undefined;
  if (old?.batch === batch) return null;
  if (was) {
    if (old?.lead_id === userId) must(await db.from("clinic_teams").update({ lead_id: null }).eq("id", old.id), null);
    must(await db.from("clinic_team_members").delete().eq("cohort_id", cohortId).eq("user_id", userId), null);
  }
  const size = (id: string) => loaded.members.filter((m) => m.team_id === id && m.user_id !== userId).length;
  // loadTeams sorts by position, then when made: the first of the smallest is the earliest made.
  let target: TeamRow | null = null;
  for (const t of loaded.teams) if (t.batch === batch && size(t.id) < TEAM_RULE.max && (!target || size(t.id) < size(target.id))) target = t;
  const newTeams: string[] = [];
  if (target) {
    must(await db.from("clinic_team_members").insert({ cohort_id: cohortId, user_id: userId, team_id: target.id, added_by: actor }), null);
  } else {
    const [name] = nextTeamNames(loaded.teams.map((t) => t.name), 1);
    const start = loaded.teams.reduce((n, t) => Math.max(n, t.position + 1), 0);
    await insertTeams(db, cohortId, batch, [{ name: name!, leadId: null, members: [userId] }], start, actor);
    newTeams.push(name!);
  }
  const sync = await syncSchedule(db, cohortId, actor, now, { onlyUsers: [userId], placeNew: false });
  return { ...sync, newTeams };
}

export async function saveTimes(db: Db, body: ClinicTimesBody, actor: string, now: number): Promise<ClinicBatchTimes> {
  const cohortId = await requireCohort(db, body.cohortId);
  await assertSandbox([cohortId]);
  for (const b of ["morning", "evening"] as const) {
    const t = body.times[b];
    if (!HHMM.test(t.start) || !HHMM.test(t.end) || t.end <= t.start) throw new ApiFail("bad_request", "Each end time must be after its start time.", { fields: [`times.${b}`] });
  }
  const r = await db.from("clinic_opd_settings").upsert({ cohort_id: cohortId, batch_times: body.times, updated_by: actor, updated_at: new Date(now).toISOString() }, { onConflict: "cohort_id" });
  ready(soft(r, null));
  return timesOf(await loadSettings(db, cohortId));
}

/* ---------------------------------------------------------- schedule */

type Ctx = {
  cohortId: string;
  b: Bundle;
  people: Person[];
  teams: TeamRow[];
  members: MemberRow[];
  requests: DayRequestRow[];
  prefs: Map<string, ClinicBatch>;
  today: string;
  freezeEnd: string;
  logged: Set<string>;
};

function closedKeys(b: Bundle): string[] {
  const out = new Set<string>(b.settings.holidays);
  const byKey = new Map<string, boolean>();
  for (const s of b.sessions) {
    const batch = batchOfKind(s.kind);
    if (!batch) continue;
    const k = `${s.date}|${batch}`;
    byKey.set(k, (byKey.get(k) ?? true) && s.status === "cancelled");
  }
  for (const [k, allCancelled] of byKey) if (allCancelled) out.add(k);
  return [...out];
}

async function scheduleCtx(db: Db, cohortId: string, now: number): Promise<Ctx | null> {
  const loaded = await loadTeams(db, cohortId);
  const requests = await loadRequests(db, cohortId);
  if (!loaded || !requests) return null;
  const b = await loadBundle(db, cohortId);
  const people = await cohortStudents(db, cohortId);
  const today = todayOf(now);
  return {
    cohortId,
    b,
    people,
    teams: loaded.teams,
    members: loaded.members,
    requests,
    prefs: new Map(b.prefs.map((p) => [p.user_id, p.batch])),
    today,
    freezeEnd: addDays(today, Math.max(0, b.settings.freeze_days)),
    logged: new Set(b.logs.map((l) => l.assignment_id)),
  };
}

function compute(ctx: Ctx, fillEmpty: boolean, onlyUsers?: readonly string[] | null): { rot: RotResult; diff: PlanDiff } {
  const { b, today } = ctx;
  const s = b.settings;
  const closed = closedKeys(b);
  const days = opdDays({ seats: s.seats, startDate: s.start_date, endDate: s.end_date, holidays: s.holidays, cancelled: closed.filter((k) => k.includes("|")), from: today });
  const known = new Map(ctx.people.map((p) => [p.userId, p]));
  const fixed = fixedDays(ctx.requests);
  const leaveDates = new Map<string, string[]>();
  for (const l of b.leaves) {
    if (l.status !== "approved" || l.kind !== "leave") continue;
    for (const id of l.session_ids) {
      const ss = b.sessionById.get(id);
      if (ss) leaveDates.set(l.user_id, [...(leaveDates.get(l.user_id) ?? []), ss.date]);
    }
  }
  const teams: RotTeam[] = ctx.teams.map((t) => ({
    id: t.id,
    batch: t.batch,
    position: t.position,
    members: ctx.members
      .filter((m) => m.team_id === t.id && known.has(m.user_id))
      .map((m) => ({ userId: m.user_id, joinedOn: known.get(m.user_id)!.joinedOn, blockedDates: leaveDates.get(m.user_id) ?? [], fixedWeekday: fixed.get(m.user_id) ?? null })),
  }));
  const published = b.assignments.map((a) => ({ userId: a.user_id, date: a.date, batch: a.batch }));
  const rot = planTeams({ today, syncFrom: ctx.freezeEnd, days, teams, published, fillEmpty });
  const live = b.assignments.filter((a) => a.date >= today).map((a) => ({ id: a.id, userId: a.user_id, date: a.date, batch: a.batch, logged: ctx.logged.has(a.id) }));
  const teamUsers = new Set(teams.flatMap((t) => t.members.map((m) => m.userId)));
  const teamBatches = new Set(teams.filter((t) => t.members.length).map((t) => t.batch));
  const diff = diffPlan({ want: rot.want, live, planned: rot.planned, filled: rot.filled, teamUsers, teamBatches, onlyUsers });
  return { rot, diff };
}

function changes(diff: PlanDiff, names: Map<string, string | null>): ClinicScheduleChange[] {
  return changedUsers(diff).map((u) => ({
    userId: u,
    name: names.get(u) ?? null,
    added: [...diff.insert.filter((x) => x.userId === u).map((x) => `${x.date}|${x.batch}`), ...diff.rebatch.filter((x) => x.userId === u).map((x) => `${x.date}|${x.to}`)].sort(),
    removed: [...diff.remove.filter((x) => x.userId === u).map((x) => `${x.date}|${x.batch}`), ...diff.rebatch.filter((x) => x.userId === u).map((x) => `${x.date}|${x.batch}`)].sort(),
  }));
}

/** Students in a time of day that has teams, with that time of day picked, but in no team yet. */
function unplacedOf(ctx: Ctx): Map<ClinicBatch, Person[]> {
  const placed = new Set(ctx.members.map((m) => m.user_id));
  const out = new Map<ClinicBatch, Person[]>();
  for (const batch of ["morning", "evening"] as const) {
    if (!ctx.teams.some((t) => t.batch === batch)) continue;
    const list = ctx.people.filter((p) => ctx.prefs.get(p.userId) === batch && !placed.has(p.userId));
    if (list.length) out.set(batch, list);
  }
  return out;
}

/** The schedule by day: which team comes, and who else (fixed weekday students), plus what "Update schedule" would change. */
export async function teamSchedule(db: Db, cohort: string | null | undefined, now: number): Promise<ClinicTeamSchedule & ClinicTeamsModeFields> {
  const cohortId = await requireCohort(db, cohort);
  const today = todayOf(now);
  const ctx = await scheduleCtx(db, cohortId, now);
  if (!ctx) return { v: 1, ready: false, cohortId, teamsOn: false, today, freezeUntil: today, days: [], pending: [], overflow: [], short: [], unplaced: 0 };
  const roundOn = await roundModeOf(db, cohortId);
  const { rot, diff } = compute(ctx, true);
  const names = new Map<string, string | null>(ctx.people.map((p) => [p.userId, p.name]));
  const missing = await namesOf(db, ctx.b.assignments.map((a) => a.user_id).filter((u) => !names.has(u)));
  for (const [id, n] of missing) names.set(id, n.name);
  const teamById = new Map(ctx.teams.map((t) => [t.id, t]));
  const teamOfUser = new Map(ctx.members.map((m) => [m.user_id, m.team_id]));
  const s = ctx.b.settings;
  const days = rot.turns.map((t) => {
    const team = t.teamId ? teamById.get(t.teamId) ?? null : null;
    const people = ctx.b.assignments
      .filter((a) => a.date === t.date && a.batch === t.batch)
      .map((a) => {
        const tid = teamOfUser.get(a.user_id) ?? null;
        return { userId: a.user_id, name: names.get(a.user_id) ?? null, teamName: tid ? teamById.get(tid)?.name ?? null : null, extra: !team || tid !== team.id };
      })
      .sort((x, y) => Number(x.extra) - Number(y.extra) || (x.name ?? "").localeCompare(y.name ?? ""));
    return { date: t.date, weekday: weekday(t.date), batch: t.batch, seats: seatsOn(s.seats, t.date, t.batch), team: team ? { id: team.id, name: team.name } : null, frozen: t.date < ctx.freezeEnd, people };
  });
  let unplaced = 0;
  for (const list of unplacedOf(ctx).values()) unplaced += list.length;
  return {
    v: 1,
    ready: true,
    cohortId,
    teamsOn: ctx.teams.length > 0,
    today,
    freezeUntil: ctx.freezeEnd,
    days,
    // Round mode: the old rotation would change nothing (it is switched off), so nothing is pending.
    pending: ctx.teams.length && !roundOn ? changes(diff, names) : [],
    overflow: rot.overflow,
    short: rot.short.map((x) => ({ userId: x.userId, name: names.get(x.userId) ?? null, missing: x.missing })),
    unplaced,
    mode: roundOn ? "round" : "rotation",
  };
}

/**
 * Brings the published OPD days in line with the teams. Days inside the
 * freeze window are never changed; `fillEmpty` (the owner tapped Update, or
 * teams were just made) also plans days in it that nobody has. `onlyUsers`
 * changes only those students (a move or a fixed weekday decision).
 * `placeNew` first puts students not in a team yet into a new team.
 */
export async function syncSchedule(db: Db, cohortId: string, actor: string | null, now: number, opts: { fillEmpty?: boolean; onlyUsers?: string[]; placeNew?: boolean; notify?: boolean } = {}): Promise<ClinicScheduleSync> {
  // A schedule made from preferences is never rewritten by the old rotation.
  if (await roundModeOf(db, cohortId)) return { added: 0, removed: 0, moved: 0, notified: 0, newTeams: [] };
  // Nor a cohort the OPD planner runs.
  if (await engineOn(db, cohortId)) return { added: 0, removed: 0, moved: 0, notified: 0, newTeams: [] };
  let ctx = await scheduleCtx(db, cohortId, now);
  if (!ctx) throw new ApiFail("unavailable", NOT_READY);
  const newTeams: string[] = [];
  if (opts.placeNew !== false && !opts.onlyUsers) {
    const waiting = unplacedOf(ctx);
    if (waiting.size) {
      let start = ctx.teams.reduce((n, t) => Math.max(n, t.position + 1), 0);
      const used = ctx.teams.map((t) => t.name);
      for (const [batch, list] of waiting) {
        const r = buildTeams({ people: list.map((p) => ({ userId: p.userId, name: p.name })), leadIds: [], usedNames: [...used, ...newTeams] });
        if (!r.ok) continue;
        await insertTeams(db, cohortId, batch, r.teams, start, actor);
        start += r.teams.length;
        newTeams.push(...r.teams.map((t) => t.name));
      }
      ctx = (await scheduleCtx(db, cohortId, now))!;
    }
  }
  if (!ctx.teams.length) return { added: 0, removed: 0, moved: 0, notified: 0, newTeams };
  const { diff } = compute(ctx, Boolean(opts.fillEmpty), opts.onlyUsers ?? null);
  const stamp = new Date(now).toISOString();
  // Each new day has a clinic session before any student is on it (marks and leave need one).
  await ensureOpdSessions(db, cohortId, [...diff.insert, ...diff.rebatch.map((x) => ({ date: x.date, batch: x.to }))], timesOf(ctx.b.settings), actor);
  // New days first, then batch changes, then removals: a failure half way never leaves a student with fewer days.
  for (const part of chunk(diff.insert, 500)) {
    const r = await db.from("clinic_opd_assignments").insert(part.map((x) => ({ cohort_id: cohortId, user_id: x.userId, date: x.date, batch: x.batch, state: "published", source: "new", published_at: stamp, created_by: actor })));
    if (r.error?.code === "23505") throw new ApiFail("conflict", "The schedule just changed. Reload and try again.");
    must(r, null);
  }
  for (const batch of ["morning", "evening"] as const) {
    const ids = diff.rebatch.filter((x) => x.to === batch).map((x) => x.id);
    for (const part of chunk(ids)) must(await db.from("clinic_opd_assignments").update({ batch, source: "moved", published_at: stamp }).in("id", part).eq("state", "published"), null);
  }
  // A day with a case log is never deleted (the log would go with it).
  for (const part of chunk(await withoutLogged(db, diff.remove.map((x) => x.id)))) must(await db.from("clinic_opd_assignments").delete().in("id", part).eq("state", "published"), null);

  let notified = 0;
  if (opts.notify !== false) {
    const times = timesOf(ctx.b.settings);
    const after = new Map<string, string[]>();
    const removedIds = new Set(diff.remove.map((x) => x.id));
    const rebatched = new Map(diff.rebatch.map((x) => [x.id, x.to]));
    for (const a of ctx.b.assignments) if (a.date >= ctx.today && !removedIds.has(a.id)) after.set(a.user_id, [...(after.get(a.user_id) ?? []), `${a.date}|${rebatched.get(a.id) ?? a.batch}`]);
    for (const x of diff.insert) after.set(x.userId, [...(after.get(x.userId) ?? []), `${x.date}|${x.batch}`]);
    for (const u of changedUsers(diff)) {
      const list = (after.get(u) ?? []).sort();
      const text = list.length ? `Your OPD days changed. ${nextDaysLine(list, times)}` : "Your OPD days changed. You have no OPD days planned now.";
      notified += await notifyClinic({ userIds: [u], title: "Your OPD days changed", text, sentBy: actor, link: "/opd" });
    }
  }
  return { added: diff.insert.length, removed: diff.remove.length, moved: diff.rebatch.length, notified, newTeams };
}

/** The owner's "Update schedule": new students into a new team, then every change from the freeze window on (and empty days in it). */
export async function updateSchedule(db: Db, body: { cohortId: string; notify?: boolean }, actor: string, now: number): Promise<{ sync: ClinicScheduleSync; schedule: ClinicTeamSchedule }> {
  const cohortId = await requireCohort(db, body.cohortId);
  await assertSandbox([cohortId]);
  await refuseInRoundMode(db, cohortId);
  await refuseInEngineMode(db, cohortId);
  const sync = await syncSchedule(db, cohortId, actor, now, { fillEmpty: true, notify: body.notify });
  return { sync, schedule: await teamSchedule(db, cohortId, now) };
}

/** Every request row of a cohort, for the admin queue (null before the SQL). */
export async function requestsOf(db: Db, cohortId: string): Promise<DayRequestRow[] | null> {
  return loadRequests(db, cohortId);
}

