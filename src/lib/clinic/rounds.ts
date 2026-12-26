import "server-only";
import { countsFrom } from "@/lib/cohorts/joining";
import { engineOn, refuseInEngineMode, withoutLogged } from "./engine/guard";
import { applySeatChanges } from "./seat-changes";
import { createHash } from "node:crypto";
import type {
  ClinicBatch,
  ClinicBatchTimes,
  ClinicChatLinkBody,
  ClinicChangeRequest,
  ClinicMakeupOption,
  ClinicMyOpdRoundFields,
  ClinicMyRound,
  ClinicPlanReason,
  ClinicSeatChange,
  ClinicRemindResult,
  ClinicRoundAdmin,
  ClinicRoundAdminStatus,
  ClinicRoundDay,
  ClinicRoundLiveEdit,
  ClinicRoundMakeBody,
  ClinicRoundOpenBody,
  ClinicRoundPatchBody,
  ClinicRoundPreview,
  ClinicRoundPreviewEdit,
  ClinicRoundPrefBody,
  ClinicRoundPublishBody,
  ClinicRoundPublishResult,
  ClinicRoundStatus,
  ClinicSeats,
  ClinicTimePref,
  ClinicTodayRoundFields,
  ClinicVisit,
  ClinicVisitRoundFields,
} from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { notifyClinic } from "@/lib/notify/clinic";
import { opdNotice } from "./round-notice";
import { assertSandbox, casesSaved, chunk, cohortStudents, fetchAll, loadBundle, loadSettings, must, namesOf, opdSessionOf, requireCohort, studentCohort, todayOf, type Bundle, type Db, type Person } from "./data";
import { opdDays, type GenDay } from "./opd";
import { ONE_TEAM, sessionStats } from "./one-team";
import { applyEdit, checkPlan, makeSchedule, makeupOptions, planStats, regiveDays, repairPlan, roomCheck, suggestLeads, type PlanProblem, type RepairMove, type RepairTrim, type RoundInput, type RoundPlan, type RoundStudent } from "./round-plan";
import { ensureOpdSession } from "./opd-sessions";
import { withDaysLock } from "./schedule-lock";
import { TEAM_RULE, changedUsers, diffPlan, nextTeamNames, type LiveRow, type RotWant } from "./team-plan";
import { clockWords, isWeekdayRow, loadTeams, nextDaysLine, roundModeOf, soft, stepMissing, timesOf, toDayRequest, type DayRequestRow, type MemberRow, type TeamRow } from "./teams";
import { parseEmails } from "./invite-emails";
import { readRanges } from "./engine/away-ranges";
import { askPartners } from "./partner-asks";
import { readPairs } from "./engine/pairs";
import { matesOf, moveStudents } from "./move-together";
import { namesOfAll, partedFrom, partnersStop } from "./travel-partners";
import { listPrefs, listTaking, type ListAwayRow, type ListPref, type ListRangeRow, type ListStudentRow } from "./round-list";
import { addDays, instant, localDate, localTime, weekday } from "./time";
import { batchOfKind } from "./timetable";
import type { AssignmentRow, OpdSettingsRow, SessionRow } from "./types";

/**
 * OPD preference rounds (plan: OPD scheduling rebuild). A round collects each
 * student's morning or evening, days that suit them and dates away; the admin
 * picks leads, makes a schedule (a draft kept on the round, made by the pure
 * scheduler in ./round-plan.ts), edits the preview and publishes. Only Publish
 * writes the live teams and OPD days; nothing changes by itself.
 *
 * Before supabase/migrations_pending/2026_12_14_opd_rounds.sql runs every read
 * answers `ready: false` and every write answers 503 `unavailable`.
 */

export type RoundRow = {
  id: string;
  cohort_id: string;
  status: ClinicRoundAdminStatus;
  prefs_close_at: string;
  start_date: string;
  end_date: string;
  max_unavailable: number;
  lead_ids: string[];
  params: RoundParams | null;
  seed: number | string | null;
  plan: RoundPlan | null;
  before: unknown;
  locks: Record<string, string> | null;
  edits: number;
  inputs_hash: string | null;
  made_at: string | null;
  made_by: string | null;
  published_at: string | null;
  published_by: string | null;
  notified_at: string | null;
  last_day_sent_at?: string | null;
  /** After the invite database step: "list" = invite only (an empty list is nobody), "everyone" = the whole cohort. */
  invite_mode?: InviteMode | null;
  /** What a publish replaced, kept a few minutes for Undo (2026_12_20_opd_choices_lock.sql). */
  undo?: UndoSnap | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
export type RoundPrefRow = {
  round_id: string;
  user_id: string;
  cohort_id: string;
  time_pref: ClinicTimePref;
  weekdays: number[];
  unavailable: string[];
  submitted_at: string;
  updated_at: string;
  set_by: string | null;
  /** After the invite database step (absent before: a saved answer counts as locked). */
  locked?: boolean | null;
  unlocked_by?: string | null;
  unlocked_at?: string | null;
};
export type InviteMode = "list" | "everyone";
export type RoundInviteRow = { round_id: string; user_id: string; email: string | null; added_by: string | null; added_at: string };
export type RoundParams = {
  startDate?: string;
  endDate?: string;
  weekdays?: number[];
  seatsPerSession?: number;
  seats?: { morning?: number; evening?: number };
  caseTarget?: number;
  casesPerVisit?: number;
  holidays?: string[];
  /** Students per day for some dates only (applySeatChanges). */
  seatChanges?: ClinicSeatChange[];
  keepTeams?: boolean;
  /** "Make anyway": teams may grow past the most per team when there are too few leads. */
  allowBigTeams?: boolean;
  /** One team per session, 3 of its students each time (./one-team.ts). On for every schedule made from 23 Dec 2026 unless turned off. */
  oneTeam?: boolean;
  /** Days were given again with "Tell students" off: the next press that tells must tell, also when no day changes. */
  untold?: boolean;
  /** The OPD days each student was last told (`date|batch`), kept while a change waits to be told, so the notice compares with what they know. */
  told?: Record<string, string[]>;
  /** Lead changes by hand in the draft (not scheduler input). */
  handLeads?: number;
};

/** The live state a publish replaced, so Undo can put it back. */
export type UndoSnap = {
  held: true;
  /** Published with "Tell students" off: nothing is sent after the Undo time either. */
  quiet?: boolean;
  at: string;
  from: string;
  end: string;
  users: string[];
  assignments: Record<string, unknown>[];
  teams: TeamRow[];
  members: MemberRow[];
  prefs: Record<string, unknown>[];
  newQuotas: string[];
  settings: Record<string, unknown> | null;
};
/** How long Undo works after a publish (the notices wait this long). */
export const UNDO_MS = 5 * 60_000;

export { parseEmails };

export const ROUNDS_NOT_READY = "OPD preferences are not switched on yet. They start once the OPD preferences database update is run.";
export const CASE_TARGET = 8;
/** Students per OPD session when the admin has not set one (a fallback only, not a team-size rule). */
export const DEFAULT_SEATS_PER_SESSION = 7;
const BATCHES = ["morning", "evening"] as const;
const LIVE: ClinicRoundAdminStatus[] = ["collecting", "closed", "draft", "publishing"];
const CLOSED_LINE = "Preferences are closed now. Your last saved answer is kept.";
export const LOCKED_LINE = "Your preference is saved. Only the admin can change it now.";
export const NOT_INVITED_LINE = "This OPD round is not open for you.";
export const INVITES_NOT_READY = "The OPD invite list is not switched on yet. It starts once the OPD invite database update is run.";

const unready = <T>(v: T | null): T => {
  if (v === null) throw new ApiFail("unavailable", ROUNDS_NOT_READY);
  return v;
};
const iso = (now: number) => new Date(now).toISOString();
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const fmtDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "Sun 20 Dec, 9 pm" for a closing instant (India time). */
export function closeWords(at: string): string {
  const ms = Date.parse(at);
  return `${fmtDay(localDate(ms))}, ${clockWords(localTime(ms))}`;
}

/* ------------------------------------------------------------- reads */

/** Every round of a cohort, newest first; null before the database step. */
export async function loadRounds(db: Db, cohortId: string): Promise<RoundRow[] | null> {
  return soft(await db.from("clinic_opd_rounds").select("*").eq("cohort_id", cohortId).order("created_at", { ascending: false }), [] as RoundRow[]);
}

/** The newest round that is not cancelled. */
export const currentRound = (rows: readonly RoundRow[]): RoundRow | null => rows.find((r) => r.status !== "cancelled") ?? null;

/** The newest published round: the schedule students have now (the current round may be the next period, still collecting). */
export const publishedRound = (rows: readonly RoundRow[]): RoundRow | null => rows.find((r) => r.status === "published") ?? null;

/** True once the database step for rounds is in. */
export async function roundsReady(db: Db): Promise<boolean> {
  const r = await db.from("clinic_opd_rounds").select("id").limit(1);
  if (r.error && stepMissing(r.error)) return false;
  must(r, null);
  return true;
}

/** True when the cohort's newest round is published (the old rotation is off). */
export const roundMode = roundModeOf;

async function loadRound(db: Db, id: string): Promise<RoundRow> {
  const res = await db.from("clinic_opd_rounds").select("*").eq("id", id).maybeSingle();
  if (res.error && stepMissing(res.error)) throw new ApiFail("unavailable", ROUNDS_NOT_READY);
  const row = must(res, null as RoundRow | null);
  if (!row) throw new ApiFail("not_found", "That OPD round was not found.");
  return row;
}

async function loadPrefs(db: Db, roundId: string): Promise<RoundPrefRow[]> {
  return unready(soft(await db.from("clinic_opd_round_prefs").select("*").eq("round_id", roundId).order("user_id"), [] as RoundPrefRow[]));
}

/** The OPD list answers of a cohort (students answer once). Never fails: a missing table is no answers. */
export async function loadListAnswers(db: Db, cohortId: string, window?: { from: string; to: string }): Promise<{ prefs: Map<string, ListPref>; taking: Set<string> | null }> {
  const read = async <T>(build: () => PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[]> => {
    try {
      const r = await build();
      return r.error || !Array.isArray(r.data) ? [] : r.data;
    } catch {
      return [];
    }
  };
  // Paged reads: the API returns at most 1000 rows, and a big cohort has far more dates away than that.
  const paged = async <T>(build: () => PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[]> => {
    try {
      return await fetchAll<T>(build as never) as T[];
    } catch {
      return [];
    }
  };
  const students = await paged<ListStudentRow>(() => db.from("clinic_opd_students").select("*").eq("cohort_id", cohortId).order("user_id"));
  const away = await paged<ListAwayRow>(() => db.from("clinic_opd_away").select("user_id, date, kind").eq("cohort_id", cohortId).order("user_id").order("date"));
  const ranges = ((await readRanges(db, cohortId).catch(() => null)) ?? []) as ListRangeRow[];
  return { prefs: listPrefs({ students, away, ranges, ...(window ?? {}) }), taking: listTaking(students) };
}

/**
 * The round's answers, plus the OPD list answer of every student with no
 * round answer (owner, 20 Dec 2026: students answer once, on the OPD list).
 */
async function prefsWithList(db: Db, r: RoundRow): Promise<RoundPrefRow[]> {
  const own = await loadPrefs(db, r.id);
  const have = new Set(own.map((p) => p.user_id));
  const { prefs } = await loadListAnswers(db, r.cohort_id, { from: r.params?.startDate ?? r.start_date, to: r.params?.endDate ?? r.end_date });
  const extra: RoundPrefRow[] = [...prefs.values()]
    .filter((p) => !have.has(p.user_id))
    .map((p) => ({ round_id: r.id, user_id: p.user_id, cohort_id: r.cohort_id, time_pref: p.time_pref, weekdays: p.weekdays, unavailable: p.unavailable, submitted_at: p.submitted_at ?? r.created_at, updated_at: p.submitted_at ?? r.created_at, set_by: p.user_id, locked: true }));
  return [...own, ...extra].sort((a, b) => (a.user_id < b.user_id ? -1 : 1));
}

/** Who takes part: the invite list in invite only mode, else the cohort's OPD list once it is in use, else everyone (null). */
async function takingSet(db: Db, r: RoundRow): Promise<Set<string> | null> {
  const invited = await invitedSet(db, r);
  if (invited) return invited;
  return (await loadListAnswers(db, r.cohort_id)).taking;
}

/** The round's invite list; null before the invite database step. */
export async function loadInvites(db: Db, roundId: string): Promise<RoundInviteRow[] | null> {
  return soft(await db.from("clinic_opd_round_invites").select("*").eq("round_id", roundId).order("user_id"), [] as RoundInviteRow[]);
}

/** The round's mode: as stored, else "list" when it has invite rows. */
export const modeOf = (r: Pick<RoundRow, "invite_mode">, rows: readonly RoundInviteRow[] | null): InviteMode =>
  r.invite_mode === "list" || r.invite_mode === "everyone" ? r.invite_mode : rows && rows.length ? "list" : "everyone";

/** Who takes part: null = everyone in the cohort ("everyone" mode, or before the step), else the invited user ids (empty = nobody). */
export async function invitedSet(db: Db, r: RoundRow): Promise<Set<string> | null> {
  const rows = await loadInvites(db, r.id);
  return rows && modeOf(r, rows) === "list" ? new Set(rows.map((x) => x.user_id)) : null;
}

async function setMode(db: Db, roundId: string, mode: InviteMode): Promise<void> {
  unready2(soft(await db.from("clinic_opd_rounds").update({ invite_mode: mode }).eq("id", roundId), null));
}

/** In invite only mode a lead must be on the list: leads not on it are dropped. */
async function trimLeads(db: Db, roundId: string, now: number): Promise<void> {
  const r = await loadRound(db, roundId);
  const list = await invitedSet(db, r);
  if (!list) return;
  const keep = (r.lead_ids ?? []).filter((u) => list.has(u));
  if (keep.length !== (r.lead_ids ?? []).length) must(await db.from("clinic_opd_rounds").update({ lead_ids: keep, updated_at: iso(now) }).eq("id", r.id), null);
}
const takesPart = (list: ReadonlySet<string> | null, userId: string) => !list || list.has(userId);

/** A saved answer is locked unless the admin let the student change it (`locked: false`). */
export const isLocked = (p: Pick<RoundPrefRow, "locked"> | null | undefined) => Boolean(p) && p!.locked !== false;

/** Taking answers now: collecting and before the closing time (server clock). */
export const isOpenNow = (r: RoundRow, now: number) => r.status === "collecting" && Date.parse(r.prefs_close_at) > now;

/** What a student sees. */
export function studentStatus(r: RoundRow, now: number): ClinicRoundStatus {
  if (r.status === "published") return "published";
  return isOpenNow(r, now) ? "open" : "closed";
}

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const hasSeats = (seats: ClinicSeats, w: number) => BATCHES.some((b) => Number(seats[String(w)]?.[b] ?? 0) > 0);

/** The OPD weekdays from the settings, or Monday to Saturday when none are set. */
export function settingsWeekdays(settings: OpdSettingsRow): number[] {
  const set = ALL_DAYS.filter((w) => hasSeats(settings.seats ?? {}, w));
  return set.length ? set : [1, 2, 3, 4, 5, 6];
}

/** The seats used by a round: the settings, with the round's weekdays and numbers on top. */
export function seatsFor(params: RoundParams, settings: OpdSettingsRow): ClinicSeats {
  const base = settings.seats ?? {};
  const weekdays = params.weekdays ?? settingsWeekdays(settings);
  const out: ClinicSeats = {};
  for (const w of weekdays) {
    const row = base[String(w)] ?? {};
    const one = (b: ClinicBatch) => {
      const own = Number(row[b] ?? 0);
      return params.seats?.[b] ?? params.seatsPerSession ?? (own > 0 ? own : hasSeats(base, w) ? 0 : DEFAULT_SEATS_PER_SESSION);
    };
    out[String(w)] = { morning: one("morning"), evening: one("evening") };
  }
  return out;
}

/** "date|batch" keys where every OPD session is cancelled. */
export function cancelledKeys(sessions: readonly SessionRow[]): string[] {
  const all = new Map<string, boolean>();
  for (const s of sessions) {
    const b = batchOfKind(s.kind);
    if (!b) continue;
    const k = `${s.date}|${b}`;
    all.set(k, (all.get(k) ?? true) && s.status === "cancelled");
  }
  return [...all].filter(([, c]) => c).map(([k]) => k);
}

/** The round's OPD dates (for the student calendar) and weekdays (for the ticks). */
export function roundDates(r: RoundRow, settings: OpdSettingsRow): { dates: string[]; weekdays: number[] } {
  const seats = seatsFor(r.params ?? {}, settings);
  const days = applySeatChanges(opdDays({ seats, startDate: r.start_date, endDate: r.end_date, holidays: settings.holidays, from: r.start_date }), r.params?.seatChanges);
  const dates = [...new Set(days.map((d) => d.date))];
  const weekdays = [...new Set(dates.map(weekday))].sort((a, b) => a - b);
  return { dates, weekdays };
}

/** Fewest days to tick: two when OPD runs on three or more weekdays, else one. */
export const minWeekdays = (weekdays: readonly number[]) => (weekdays.length >= 3 ? 2 : weekdays.length ? 1 : 0);

/* ----------------------------------------------------------- student */

const EMPTY_MINE = (cohortId: string | null, isReady: boolean): ClinicMyRound => ({ v: 1, ready: isReady, cohortId, round: null, pref: null, canEdit: false, schedule: null, change: null, canAskChange: false });

function toChange(r: DayRequestRow): ClinicChangeRequest {
  return { ...toDayRequest(r), kind: (r.kind ?? "other") as ClinicChangeRequest["kind"], fromDate: r.from_date ?? null, toBatch: r.to_batch ?? null };
}

/** The live team of a student (not archived), with members' names. */
async function liveTeamOf(db: Db, cohortId: string, userId: string): Promise<{ row: TeamRow; members: MemberRow[] } | null> {
  const loaded = await loadTeams(db, cohortId);
  if (!loaded) return null;
  const mine = loaded.members.find((m) => m.user_id === userId);
  const row = mine ? loaded.teams.find((t) => t.id === mine.team_id) : undefined;
  if (!row) return null;
  return { row, members: loaded.members.filter((m) => m.team_id === row.id) };
}

/** Team names by id, archived ones too (an old make-up day can name an old team). */
async function teamNames(db: Db, cohortId: string): Promise<Map<string, string>> {
  const rows = soft(await db.from("clinic_teams").select("id, name").eq("cohort_id", cohortId), [] as { id: string; name: string }[]) ?? [];
  return new Map(rows.map((t) => [t.id, t.name]));
}

type AssignmentPlus = AssignmentRow & { team_id?: string | null; round_id?: string | null };

function dayOf(b: Bundle, a: AssignmentPlus, times: ClinicBatchTimes, myTeamId: string | null, names: Map<string, string>, mateNames: Map<string, string[]>): ClinicRoundDay {
  const s = opdSessionOf(b, a.date, a.batch);
  const withTeam = a.team_id && a.team_id !== myTeamId ? names.get(a.team_id) ?? null : null;
  return { assignmentId: a.id, date: a.date, batch: a.batch, start: s ? s.start_time.slice(0, 5) : times[a.batch].start, end: s ? s.end_time.slice(0, 5) : times[a.batch].end, withTeam, teamMateNames: mateNames.get(`${a.date}|${a.batch}`) ?? [], extra: a.kind === "extra" ? true : undefined };
}

/** GET /clinic/opd/round: the round, my answer, and after publish my team, my days and my change request. */
export async function myRound(db: Db, userId: string, cohort: string | null | undefined, now: number): Promise<ClinicMyRound> {
  const c = await studentCohort(db, userId, cohort);
  if (!c) return EMPTY_MINE(null, await roundsReady(db));
  const rounds = await loadRounds(db, c.cohortId);
  if (rounds === null) return EMPTY_MINE(c.cohortId, false);
  const cur = currentRound(rounds);
  if (!cur) return EMPTY_MINE(c.cohortId, true);
  const settings = await loadSettings(db, c.cohortId);
  const times = timesOf(settings);
  const { dates, weekdays } = roundDates(cur, settings);
  const invited = takesPart(await takingSet(db, cur), userId);
  const pref = invited ? must(await db.from("clinic_opd_round_prefs").select("*").eq("round_id", cur.id).eq("user_id", userId).maybeSingle(), null as RoundPrefRow | null) : null;
  const status = studentStatus(cur, now);
  const locked = isLocked(pref);
  let schedule: ClinicMyRound["schedule"] = null;
  let change: ClinicChangeRequest | null = null;
  let canAskChange = false;
  // The schedule is the newest published round's, also while the next period's answers are being collected.
  const pub = publishedRound(rounds);
  if (pub) {
    const team = await liveTeamOf(db, c.cohortId, userId);
    let teamOut: NonNullable<ClinicMyRound["schedule"]>["team"] = null;
    if (team) {
      const nm = await namesOf(db, team.members.map((m) => m.user_id));
      const members = team.members
        .map((m) => ({ userId: m.user_id, name: nm.get(m.user_id)?.name ?? null, lead: m.user_id === team.row.lead_id }))
        .sort((a, b) => Number(b.lead) - Number(a.lead) || (a.name ?? "").localeCompare(b.name ?? ""));
      const lead = members.find((m) => m.lead) ?? null;
      teamOut = { id: team.row.id, name: team.row.name, batch: team.row.batch, lead: lead ? { userId: lead.userId, name: lead.name } : null, members, chatLink: team.row.chat_link ?? null, iAmLead: team.row.lead_id === userId };
    }
    const b = await loadBundle(db, c.cohortId, userId);
    const today = todayOf(now);
    const names = await teamNames(db, c.cohortId);
    // Teammates' published assignments: every member sees who is with them each day; the lead also sees the full roster.
    const mateNames = new Map<string, string[]>();
    if (teamOut) {
      const theirs = must(await db.from("clinic_opd_assignments").select("user_id, date, batch").eq("cohort_id", c.cohortId).eq("state", "published").gte("date", today).in("user_id", teamOut.members.map((m) => m.userId)), [] as { user_id: string; date: string; batch: ClinicBatch }[]);
      const nameOf = new Map(teamOut.members.map((m) => [m.userId, m.name]));
      const byUser = new Map<string, { date: string; batch: ClinicBatch }[]>();
      for (const a of theirs) {
        byUser.set(a.user_id, [...(byUser.get(a.user_id) ?? []), { date: a.date, batch: a.batch }]);
        if (a.user_id !== userId) {
          const nm = nameOf.get(a.user_id);
          if (nm) {
            const key = `${a.date}|${a.batch}`;
            mateNames.set(key, [...(mateNames.get(key) ?? []), nm]);
          }
        }
      }
      if (teamOut.iAmLead) teamOut.memberDays = teamOut.members.map((m) => ({ userId: m.userId, name: m.name, days: (byUser.get(m.userId) ?? []).sort((x, y) => x.date.localeCompare(y.date)) }));
    }
    const days = (b.assignments as AssignmentPlus[]).filter((a) => a.user_id === userId && a.date >= today).sort((x, y) => x.date.localeCompare(y.date)).map((a) => dayOf(b, a, times, team?.row.id ?? null, names, mateNames));
    const person = pub.plan?.people.find((p) => p.userId === userId) ?? null;
    const pubPref = pub.id === cur.id ? pref : must(await db.from("clinic_opd_round_prefs").select("*").eq("round_id", pub.id).eq("user_id", userId).maybeSingle(), null as RoundPrefRow | null);
    const gotTimePref = pubPref && pubPref.time_pref !== "either" && person ? person.gotTime : null;
    const note = gotTimePref === false && pubPref && person ? `${cap(pubPref.time_pref)} was full, so you are in the ${person.batch} this time.` : null;
    schedule = { team: teamOut, days, gotTimePref, note };
    const rows = (soft(await db.from("clinic_day_requests").select("*").eq("cohort_id", c.cohortId).eq("user_id", userId).order("created_at", { ascending: false }), [] as DayRequestRow[]) ?? []).filter((r) => !isWeekdayRow(r));
    const waiting = rows.find((r) => r.status === "pending");
    const last = waiting ?? rows[0];
    change = last ? toChange(last) : null;
    canAskChange = !waiting && Boolean(teamOut || days.length);
  }
  return {
    v: 1,
    ready: true,
    cohortId: c.cohortId,
    round: invited ? { id: cur.id, status, closesAt: new Date(Date.parse(cur.prefs_close_at)).toISOString(), startDate: cur.start_date, endDate: cur.end_date, weekdays, openDates: dates, maxUnavailable: cur.max_unavailable, minWeekdays: minWeekdays(weekdays), times } : null,
    pref: pref ? { timePref: pref.time_pref, weekdays: [...(pref.weekdays ?? [])].sort((a, b) => a - b), unavailable: [...(pref.unavailable ?? [])].sort(), submittedAt: pref.submitted_at, updatedAt: pref.updated_at } : null,
    canEdit: invited && status === "open" && !locked,
    invited,
    locked,
    schedule,
    change,
    canAskChange,
  };
}

/** Checks an answer against the round; `admin` may go past the away limit. Answers the cleaned lists. */
function cleanPref(r: RoundRow, settings: OpdSettingsRow, pref: { weekdays: number[]; unavailable: string[] }, admin: boolean): { weekdays: number[]; unavailable: string[] } {
  const { dates, weekdays } = roundDates(r, settings);
  const ticks = [...new Set(pref.weekdays)].filter((w) => weekdays.includes(w)).sort((a, b) => a - b);
  const min = minWeekdays(weekdays);
  if (ticks.length < min) throw new ApiFail("bad_request", min >= 2 ? "Tick at least two days." : "Tick at least one day.", { fields: ["weekdays"] });
  const away = [...new Set(pref.unavailable)].sort();
  const open = new Set(dates);
  if (away.some((d) => !open.has(d))) throw new ApiFail("bad_request", "Pick only OPD dates from the calendar.", { fields: ["unavailable"] });
  if (!admin && away.length > r.max_unavailable) throw new ApiFail("bad_request", "That is the most dates you can mark. Ask the admin if you need more.", { fields: ["unavailable"] });
  return { weekdays: ticks, unavailable: away };
}

/** Saves an answer; the first save time never moves. */
async function writePref(db: Db, r: RoundRow, userId: string, pref: { timePref: ClinicTimePref; weekdays: number[]; unavailable: string[] }, setBy: string | null, now: number, onInsert: Record<string, unknown> = {}): Promise<void> {
  const had = must(await db.from("clinic_opd_round_prefs").select("submitted_at").eq("round_id", r.id).eq("user_id", userId).maybeSingle(), null as { submitted_at: string } | null);
  const row = { time_pref: pref.timePref, weekdays: pref.weekdays, unavailable: pref.unavailable, updated_at: iso(now), set_by: setBy };
  if (had) {
    must(await db.from("clinic_opd_round_prefs").update(row).eq("round_id", r.id).eq("user_id", userId), null);
    return;
  }
  const ins = await db.from("clinic_opd_round_prefs").insert({ round_id: r.id, user_id: userId, cohort_id: r.cohort_id, submitted_at: iso(now), ...row, ...onInsert });
  if (ins.error?.code === "23505") {
    // Two saves at once: the other one made the row. A student's second save is refused (save once); the admin's updates it.
    if (!setBy) throw new ApiFail("conflict", LOCKED_LINE);
    must(await db.from("clinic_opd_round_prefs").update(row).eq("round_id", r.id).eq("user_id", userId), null);
    return;
  }
  must(ins, null);
}

/** PUT /clinic/opd/round/pref */
export async function savePref(db: Db, userId: string, body: ClinicRoundPrefBody, now: number): Promise<ClinicMyRound> {
  const r = await loadRound(db, body.roundId);
  const c = await studentCohort(db, userId, r.cohort_id);
  if (!c) throw new ApiFail("forbidden", "You are not in a cohort yet.");
  const rounds = unready(await loadRounds(db, r.cohort_id));
  if (!takesPart(await takingSet(db, r), userId)) throw new ApiFail("forbidden", NOT_INVITED_LINE);
  if (currentRound(rounds)?.id !== r.id || !isOpenNow(r, now)) throw new ApiFail("conflict", CLOSED_LINE);
  const had = must(await db.from("clinic_opd_round_prefs").select("*").eq("round_id", r.id).eq("user_id", userId).maybeSingle(), null as RoundPrefRow | null);
  if (isLocked(had)) throw new ApiFail("conflict", LOCKED_LINE);
  const settings = await loadSettings(db, r.cohort_id);
  const clean = cleanPref(r, settings, body, false);
  // Saved once: the answer locks again (only an unlocked row needs the write; new rows lock by default).
  if (had) {
    const done = must(await db.from("clinic_opd_round_prefs").update({ time_pref: body.timePref, ...clean, updated_at: iso(now), set_by: null, locked: true }).eq("round_id", r.id).eq("user_id", userId).eq("locked", false).select("user_id"), [] as { user_id: string }[]);
    if (!done.length) throw new ApiFail("conflict", LOCKED_LINE);
  } else await writePref(db, r, userId, { timePref: body.timePref, ...clean }, null, now);
  return myRound(db, userId, r.cohort_id, now);
}

/** Old apps' one-time morning or evening pick: while a round is open it also counts as an answer. Never fails the pick. */
export async function prefFromOldPick(db: Db, cohortId: string, userId: string, batch: ClinicBatch, now: number): Promise<void> {
  try {
    const rounds = await loadRounds(db, cohortId);
    const cur = rounds ? currentRound(rounds) : null;
    if (!cur || !isOpenNow(cur, now)) return;
    if (!takesPart(await takingSet(db, cur), userId)) return;
    const had = must(await db.from("clinic_opd_round_prefs").select("user_id").eq("round_id", cur.id).eq("user_id", userId).maybeSingle(), null as { user_id: string } | null);
    if (had) return;
    // No days were ticked: the student may still fill the whole form once (not locked), after the invite step.
    await writePref(db, cur, userId, { timePref: batch, weekdays: [], unavailable: [] }, null, now, (await invitesReady(db)) ? { locked: false } : {});
  } catch (e) {
    console.error("clinic round: old pick not saved as an answer:", e instanceof Error ? e.message : e);
  }
}

/** Optional fields for GET /clinic/today: the answer due, or the next OPD day. Empty before the step or with no round. */
export async function todayRoundFields(db: Db, cohortId: string, userId: string, visits: readonly ClinicVisit[], now: number): Promise<ClinicTodayRoundFields> {
  const rounds = await loadRounds(db, cohortId).catch(() => null);
  const cur = rounds ? currentRound(rounds) : null;
  if (!rounds || !cur) return {};
  const today = todayOf(now);
  let prefDue: ClinicTodayRoundFields["prefDue"] = null;
  if (isOpenNow(cur, now) && takesPart(await takingSet(db, cur), userId)) {
    const filled = must(await db.from("clinic_opd_round_prefs").select("user_id").eq("round_id", cur.id).eq("user_id", userId).maybeSingle(), null as { user_id: string } | null);
    prefDue = { closesAt: new Date(Date.parse(cur.prefs_close_at)).toISOString(), filled: Boolean(filled) };
  }
  if (!publishedRound(rounds)) return { prefDue, nextOpd: null };
  const next = visits.filter((v) => v.date > today && v.state === "upcoming").sort((a, b) => a.date.localeCompare(b.date))[0];
  if (!next) return { prefDue, nextOpd: null };
  const team = await liveTeamOf(db, cohortId, userId);
  return { prefDue, nextOpd: { date: next.date, batch: next.batch, start: next.start, end: next.end, teamName: team?.row.name ?? null } };
}

/** Optional fields for GET /clinic/opd: the round line, and each day's team. */
export async function opdRoundFields(db: Db, cohortId: string, userId: string, b: Bundle, visits: readonly ClinicVisit[], now: number): Promise<{ round: ClinicMyOpdRoundFields["round"] | undefined; visits: (ClinicVisit & ClinicVisitRoundFields)[] }> {
  const rounds = await loadRounds(db, cohortId).catch(() => null);
  // Before the database step the answer keeps its old shape (no `round`).
  if (!rounds) return { round: undefined, visits: [...visits] };
  const cur = currentRound(rounds);
  if (!cur) return { round: null, visits: [...visits] };
  // Not on this round's invite list: nothing new about the round (their published days still show).
  const invited = takesPart(await takingSet(db, cur), userId);
  const filled = invited ? must(await db.from("clinic_opd_round_prefs").select("user_id").eq("round_id", cur.id).eq("user_id", userId).maybeSingle(), null as { user_id: string } | null) : null;
  const round = invited ? { status: studentStatus(cur, now), filled: Boolean(filled), closesAt: new Date(Date.parse(cur.prefs_close_at)).toISOString() } : null;
  if (!publishedRound(rounds)) return { round, visits: [...visits] };
  const team = await liveTeamOf(db, cohortId, userId);
  const names = await teamNames(db, cohortId);
  const byId = new Map((b.assignments as AssignmentPlus[]).map((a) => [a.id, a]));
  // Who else from my team is on each of my days.
  const mateNames = new Map<string, string[]>();
  if (team) {
    const others = team.members.map((m) => m.user_id).filter((u) => u !== userId);
    if (others.length) {
      const nm = await namesOf(db, others);
      const theirs = must(await db.from("clinic_opd_assignments").select("user_id, date, batch").eq("cohort_id", cohortId).eq("state", "published").gte("date", todayOf(now)).in("user_id", others), [] as { user_id: string; date: string; batch: ClinicBatch }[]);
      for (const a of theirs) {
        const name = nm.get(a.user_id)?.name;
        if (name) {
          const key = `${a.date}|${a.batch}`;
          mateNames.set(key, [...(mateNames.get(key) ?? []), name]);
        }
      }
    }
  }
  return {
    round,
    visits: visits.map((v) => {
      const tid = byId.get(v.assignmentId)?.team_id ?? null;
      return { ...v, teamName: tid ? names.get(tid) ?? null : null, guest: Boolean(tid && team && tid !== team.row.id), teamMateNames: mateNames.get(`${v.date}|${v.batch}`) ?? [] };
    }),
  };
}

/** PUT /clinic/opd/team/chat-link: the team's lead only, https:// only. */
export async function setChatLink(db: Db, userId: string, body: ClinicChatLinkBody, now: number): Promise<ClinicMyRound> {
  const c = await studentCohort(db, userId, body.cohortId);
  if (!c) throw new ApiFail("forbidden", "You are not in a cohort yet.");
  unready(await loadRounds(db, c.cohortId));
  const team = await liveTeamOf(db, c.cohortId, userId);
  if (!team) throw new ApiFail("not_found", "You are not in a team yet.");
  if (team.row.lead_id !== userId) throw new ApiFail("forbidden", "Only your team lead can add the chat link.");
  const link = checkLink(body.link);
  unready(soft(await db.from("clinic_teams").update({ chat_link: link }).eq("id", team.row.id), null));
  return myRound(db, userId, c.cohortId, now);
}

export function checkLink(raw: string | null | undefined): string | null {
  const link = (raw ?? "").trim();
  if (!link) return null;
  let ok = false;
  try {
    const u = new URL(link);
    ok = u.protocol === "https:" && Boolean(u.hostname) && !/\s/.test(link);
  } catch {
    ok = false;
  }
  if (!ok || !link.startsWith("https://") || link.length > 300) throw new ApiFail("bad_request", "Paste a link that starts with https://", { fields: ["link"] });
  return link;
}

/* ------------------------------------------------------------- admin */

type AdminCtx = {
  cohortId: string;
  settings: OpdSettingsRow;
  times: ClinicBatchTimes;
  people: Person[];
  rounds: RoundRow[];
  oldBatch: Map<string, ClinicBatch>;
  live: { teams: TeamRow[]; members: MemberRow[] };
};

async function adminCtx(db: Db, cohortId: string): Promise<AdminCtx | null> {
  const rounds = await loadRounds(db, cohortId);
  if (rounds === null) return null;
  const settings = await loadSettings(db, cohortId);
  const people = await cohortStudents(db, cohortId);
  const old = must(await db.from("clinic_opd_prefs").select("user_id, batch").eq("cohort_id", cohortId), [] as { user_id: string; batch: ClinicBatch }[]);
  const live = (await loadTeams(db, cohortId)) ?? { teams: [], members: [] };
  return { cohortId, settings, times: timesOf(settings), people, rounds, oldBatch: new Map(old.map((p) => [p.user_id, p.batch])), live };
}

function adminRoundOf(r: RoundRow, now: number): NonNullable<ClinicRoundAdmin["round"]> {
  return {
    id: r.id,
    status: r.status,
    closesAt: new Date(Date.parse(r.prefs_close_at)).toISOString(),
    startDate: r.start_date,
    endDate: r.end_date,
    maxUnavailable: r.max_unavailable,
    leadIds: r.lead_ids ?? [],
    edits: r.edits ?? 0,
    madeAt: r.made_at,
    publishedAt: r.published_at,
    open: isOpenNow(r, now),
  };
}

/** GET /clinic/admin/opd/round?cohort= */
export async function roundAdmin(db: Db, cohort: string | null | undefined, canWrite: boolean, now: number): Promise<ClinicRoundAdmin> {
  const cohortId = await requireCohort(db, cohort);
  const ctx = await adminCtx(db, cohortId);
  const settings = ctx?.settings ?? (await loadSettings(db, cohortId));
  const defaults = {
    startDate: settings.start_date,
    endDate: settings.end_date,
    weekdays: settingsWeekdays(settings),
    // Students per session: the largest configured number, or the default when none are set.
    seatsPerSession: Math.max(DEFAULT_SEATS_PER_SESSION, ...Object.values(settings.seats ?? {}).flatMap((r) => [Number(r.morning ?? 0), Number(r.evening ?? 0)])),
    caseTarget: CASE_TARGET,
    casesPerVisit: settings.cases_per_visit,
  };
  if (!ctx) {
    return { v: 1, ready: false, cohortId, canWrite, mode: "rotation", times: timesOf(settings), round: null, answered: { count: 0, total: 0 }, counts: { morning: 0, evening: 0, either: 0, none: 0 }, people: [], leads: { suggested: { morning: 0, evening: 0, total: 0 }, needed: 0, picked: { morning: 0, evening: 0, either: 0 } }, defaults, liveTeams: 0, history: [] };
  }
  const cur = currentRound(ctx.rounds);
  const prefs = cur ? await prefsWithList(db, cur) : [];
  const prefOf = new Map(prefs.map((p) => [p.user_id, p]));
  // The invite list (null before its database step: the field is left out).
  const inviteRows = cur ? await loadInvites(db, cur.id) : await invitesReady(db).then((ok) => (ok ? [] : null));
  const inviteList = inviteRows && cur && modeOf(cur, inviteRows) === "list" ? new Set(inviteRows.map((r) => r.user_id)) : null;
  // No invite list: the OPD list's ticked students (once the cohort uses it) take part.
  const fromList = await loadListAnswers(db, cohortId);
  const list = inviteList ?? fromList.taking;
  const emails = inviteRows ? await emailsOf(db, ctx.people.map((p) => p.userId)) : new Map<string, string | null>();
  const placed = new Set(ctx.live.members.map((m) => m.user_id));
  const leads = new Set(cur?.lead_ids ?? []);
  const people = ctx.people.map((p) => {
    const pr = prefOf.get(p.userId);
    const old = ctx.oldBatch.get(p.userId) ?? null;
    return {
      userId: p.userId,
      name: p.name,
      roll: p.roll,
      answered: Boolean(pr),
      timePref: pr?.time_pref ?? old,
      weekdays: [...(pr?.weekdays ?? [])].sort((a, b) => a - b),
      away: pr?.unavailable?.length ?? 0,
      awayDates: [...(pr?.unavailable ?? [])].sort(),
      submittedAt: pr?.submitted_at ?? null,
      filledByAdmin: Boolean(pr?.set_by && pr.set_by !== p.userId),
      lead: leads.has(p.userId),
      source: pr ? ("form" as const) : old ? ("old" as const) : ("none" as const),
      inSchedule: placed.has(p.userId),
      taking: takesPart(list, p.userId),
      ...(inviteRows ? { invited: takesPart(list, p.userId), locked: isLocked(pr), email: emails.get(p.userId) ?? null } : {}),
    };
  });
  // With a list, only invited students count (answers, counts, lead estimate).
  const taking = people.filter((p) => takesPart(list, p.userId));
  const counts = { morning: 0, evening: 0, either: 0, none: 0 };
  for (const p of taking) {
    if (p.answered) counts[p.timePref as ClinicTimePref]++;
    else counts.none++;
  }
  // The lead estimate counts an earlier morning or evening pick for students who have not answered.
  const est = { morning: 0, evening: 0, either: 0, none: 0 };
  for (const p of taking) {
    if (p.timePref) est[p.timePref]++;
    else est.none++;
  }
  const s = suggestLeads(est, { ...TEAM_RULE });
  const picked = { morning: 0, evening: 0, either: 0 };
  for (const p of people) if (p.lead) picked[p.timePref === "morning" || p.timePref === "evening" ? p.timePref : "either"]++;
  return {
    v: 1,
    ready: true,
    cohortId,
    canWrite,
    // Same rule as the old team code: any round that is not cancelled switches the old rotation off.
    mode: cur ? "round" : "rotation",
    times: ctx.times,
    round: cur ? adminRoundOf(cur, now) : null,
    answered: { count: taking.filter((p) => p.answered).length, total: taking.length },
    counts,
    people,
    leads: { suggested: { morning: s.morning, evening: s.evening, total: s.total }, needed: s.needed, picked },
    defaults: cur ? { ...defaults, startDate: cur.params?.startDate ?? cur.start_date, endDate: cur.params?.endDate ?? cur.end_date, weekdays: cur.params?.weekdays ?? defaults.weekdays, caseTarget: cur.params?.caseTarget ?? CASE_TARGET, casesPerVisit: cur.params?.casesPerVisit ?? defaults.casesPerVisit, seatChanges: cur.params?.seatChanges ?? [], oneTeam: cur.params?.oneTeam ?? true } : { ...defaults, oneTeam: true },
    liveTeams: ctx.live.teams.length,
    history: ctx.rounds.filter((r) => r.status === "published").map((r) => ({ id: r.id, startDate: r.start_date, endDate: r.end_date, publishedAt: r.published_at })),
    ...(inviteRows ? { invite: await inviteSummary(db, ctx, cur, inviteList) } : {}),
  };
}

/** True once the invite database step is in. */
async function invitesReady(db: Db): Promise<boolean> {
  const r = await db.from("clinic_opd_round_invites").select("user_id").limit(1);
  if (r.error && stepMissing(r.error)) return false;
  must(r, null);
  return true;
}

/** Each student's email, lower case (for the admin table). */
async function emailsOf(db: Db, ids: readonly string[]): Promise<Map<string, string | null>> {
  const out = new Map<string, string | null>();
  for (const part of chunk(ids)) {
    const rows = must(await db.from("profiles").select("id, email").in("id", part), [] as { id: string; email: string | null }[]);
    for (const r of rows) out.set(r.id, r.email ? r.email.toLowerCase() : null);
  }
  return out;
}

type InviteResult = NonNullable<ClinicRoundAdmin["inviteResult"]>;

/** Adds students to a round's list by email. Only students of the round's cohort match. */
async function addInvites(db: Db, r: RoundRow, raw: readonly string[], actor: string, now: number): Promise<{ result: InviteResult; added: string[] }> {
  const wanted = parseEmails(raw);
  const people = await cohortStudents(db, r.cohort_id);
  const emails = await emailsOf(db, people.map((p) => p.userId));
  const byEmail = new Map<string, string>();
  for (const p of people) {
    const e = emails.get(p.userId);
    if (e && !byEmail.has(e)) byEmail.set(e, p.userId);
  }
  const have = new Set((unready2(await loadInvites(db, r.id))).map((x) => x.user_id));
  const rows: { round_id: string; user_id: string; email: string; added_by: string; added_at: string }[] = [];
  const result: InviteResult = { added: 0, already: 0, notFound: [], notInCohort: [] };
  const others: string[] = [];
  const seen = new Set<string>();
  for (const e of wanted) {
    const u = byEmail.get(e);
    if (!u) {
      others.push(e);
      continue;
    }
    if (have.has(u) || seen.has(u)) result.already++;
    else {
      seen.add(u);
      rows.push({ round_id: r.id, user_id: u, email: e, added_by: actor, added_at: iso(now) });
    }
  }
  // Not a student of this cohort: someone with that email exists (another cohort, staff), or nobody.
  const known = new Set<string>();
  for (const part of chunk(others)) {
    const found = must(await db.from("profiles").select("id, email").in("email", part), [] as { id: string; email: string | null }[]);
    for (const f of found) if (f.email) known.add(f.email.toLowerCase());
  }
  // Emails stored with capitals: one case-blind look each (at most 200, the rest count as not found).
  // "*" is a wildcard in this kind of search, so an email holding one is only matched exactly above.
  for (const e of others.filter((x) => !known.has(x) && !x.includes("*")).slice(0, 200)) {
    const hit = must(await db.from("profiles").select("id").ilike("email", e.replace(/[%_\\]/g, (m) => `\\${m}`)).limit(1), [] as { id: string }[]);
    if (hit.length) known.add(e);
  }
  for (const e of others) (known.has(e) ? result.notInCohort : result.notFound).push(e);
  for (const part of chunk(rows, 500)) unready2(soft(await db.from("clinic_opd_round_invites").upsert(part, { onConflict: "round_id,user_id", ignoreDuplicates: true }), null));
  result.added = rows.length;
  return { result, added: rows.map((x) => x.user_id) };
}

/** Like `unready`, for the invite list's own database step. */
function unready2<T>(v: T | null): T {
  if (v === null) throw new ApiFail("unavailable", INVITES_NOT_READY);
  return v;
}

/** What a new round would copy: the mode of the newest round (not cancelled, not `skip`) and, in invite only mode, its list (students still in the cohort). Null before the step. */
async function carryList(db: Db, rounds: readonly RoundRow[], cohortStudentIds: ReadonlySet<string>, skip?: string): Promise<{ mode: InviteMode; rows: RoundInviteRow[] } | null> {
  const from = rounds.find((r) => r.id !== skip && r.status !== "cancelled");
  if (!from) return (await invitesReady(db)) ? { mode: "everyone", rows: [] } : null;
  const rows = await loadInvites(db, from.id);
  if (!rows) return null;
  return modeOf(from, rows) === "list" ? { mode: "list", rows: rows.filter((x) => cohortStudentIds.has(x.user_id)) } : { mode: "everyone", rows: [] };
}

/** `invite` on the admin answer: the round being worked on, or (none going) what the next open would copy. */
async function inviteSummary(db: Db, ctx: AdminCtx, cur: RoundRow | null, list: ReadonlySet<string> | null): Promise<NonNullable<ClinicRoundAdmin["invite"]>> {
  if (cur && LIVE.includes(cur.status)) {
    if (list) return { on: true, count: list.size, mode: "list" };
    const kept = (await loadInvites(db, cur.id))?.length ?? 0;
    return { on: false, count: 0, mode: "everyone", ...(kept ? { kept } : {}) };
  }
  const next = (await carryList(db, ctx.rounds, new Set(ctx.people.map((p) => p.userId)))) ?? { mode: "everyone" as const, rows: [] };
  return { on: next.mode === "list", count: next.rows.length, mode: next.mode };
}

/** The previous round's list, copied onto a new invite only round. Answers the number copied. */
async function copyRows(db: Db, rows: readonly RoundInviteRow[], to: RoundRow, actor: string, now: number): Promise<number> {
  for (const part of chunk(rows, 500)) {
    must(await db.from("clinic_opd_round_invites").upsert(part.map((x) => ({ round_id: to.id, user_id: x.user_id, email: x.email, added_by: actor, added_at: iso(now) })), { onConflict: "round_id,user_id", ignoreDuplicates: true }), null);
  }
  return rows.length;
}

function closingOf(body: { closesAt?: string; closesOn?: string; closesTime?: string }, now: number): number {
  let at: number;
  if (body.closesAt) {
    // A time with no zone ("2026-12-18T21:00") is India time, like every other clinic time.
    const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(:\d{2}(\.\d+)?)?$/.exec(body.closesAt);
    at = m ? instant(m[1]!, m[2]!) : Date.parse(body.closesAt);
  }
  else if (body.closesOn) at = instant(body.closesOn, body.closesTime ?? "21:00");
  else at = instant(addDays(todayOf(now), 5), "21:00");
  if (!Number.isFinite(at) || at <= now) throw new ApiFail("bad_request", "Pick a closing time after now.", { fields: ["closesAt"] });
  return at;
}

async function studentIds(db: Db, cohortId: string): Promise<string[]> {
  return (await cohortStudents(db, cohortId)).map((p) => p.userId);
}

/** POST /clinic/admin/opd/round: open a round (students are told once), or copy the last answers (nobody is asked). */
export async function openRound(db: Db, body: ClinicRoundOpenBody, actor: string, now: number): Promise<ClinicRoundAdmin> {
  const cohortId = await requireCohort(db, body.cohortId);
  await assertSandbox([cohortId]);
  await refuseInEngineMode(db, cohortId);
  const rounds = unready(await loadRounds(db, cohortId));
  if (body.endDate < body.startDate) throw new ApiFail("bad_request", "The end date must be on or after the start date.", { fields: ["endDate"] });
  if (Date.parse(`${body.endDate}T00:00:00Z`) - Date.parse(`${body.startDate}T00:00:00Z`) > 366 * 86_400_000) throw new ApiFail("bad_request", "Pick at most one year.", { fields: ["endDate"] });
  if (body.endDate < todayOf(now)) throw new ApiFail("bad_request", "The end date has passed.", { fields: ["endDate"] });
  if (rounds.some((r) => LIVE.includes(r.status))) throw new ApiFail("conflict", "An OPD round is already going for this cohort. Publish or cancel it first.");
  const emailsGiven = parseEmails(body.emails ?? []).length > 0;
  // Emails given before the invite step: refused before anything is made.
  if (emailsGiven && !(await invitesReady(db))) throw new ApiFail("unavailable", INVITES_NOT_READY);
  const copyFrom = body.copyFromRoundId ? rounds.find((r) => r.id === body.copyFromRoundId) : null;
  if (body.copyFromRoundId && !copyFrom) throw new ApiFail("not_found", "That earlier round was not found.");
  // From the OPD list answers: closed at once, nobody asked again (students answered on the OPD list).
  const fromList = body.fromList === true && !copyFrom;
  const closesAt = copyFrom || fromList ? now : closingOf(body, now);
  // The mode is decided before the round exists, so a failure half way never leaves a round open to everyone.
  const carry = emailsGiven || fromList ? null : await carryList(db, rounds, new Set(await studentIds(db, cohortId)));
  const listMode = emailsGiven || carry?.mode === "list";
  // Leads are prefilled with the current leads.
  const live = (await loadTeams(db, cohortId)) ?? { teams: [], members: [] };
  const leadIds = [...new Set(live.teams.map((t) => t.lead_id).filter((x): x is string => Boolean(x)))];
  const id = crypto.randomUUID();
  const ins = await db.from("clinic_opd_rounds").insert({
    id,
    cohort_id: cohortId,
    status: copyFrom || fromList ? "closed" : "collecting",
    prefs_close_at: iso(closesAt),
    start_date: body.startDate,
    end_date: body.endDate,
    max_unavailable: body.maxUnavailable ?? 8,
    lead_ids: leadIds,
    params: {},
    locks: {},
    edits: 0,
    created_by: actor,
    created_at: iso(now),
    updated_at: iso(now),
    // Only written in invite only mode (the column exists then); otherwise the default, "everyone".
    ...(listMode ? { invite_mode: "list" } : {}),
  });
  if (ins.error?.code === "23505") throw new ApiFail("conflict", "An OPD round is already going for this cohort. Publish or cancel it first.");
  unready(soft(ins, null));
  // The OPD settings hold the dates too: one source for the student form and every other screen.
  await followDates(db, cohortId, body.startDate, body.endDate, actor, now);
  const round = await loadRound(db, id);
  // The invite list: the emails given, else the previous round's list carried forward.
  let inviteResult: InviteResult | undefined;
  let inviteCopied = 0;
  if (emailsGiven) inviteResult = (await addInvites(db, round, body.emails ?? [], actor, now)).result;
  else if (carry?.mode === "list") inviteCopied = await copyRows(db, carry.rows, round, actor, now);
  if (listMode) await trimLeads(db, id, now);
  const list = await invitedSet(db, await loadRound(db, id));
  if (copyFrom) {
    // Their last answers, as they were (dates away outside the new dates drop out).
    const { dates } = roundDates(round, await loadSettings(db, cohortId));
    const open = new Set(dates);
    const old = await loadPrefs(db, copyFrom.id);
    for (const part of chunk(old, 200)) {
      must(
        await db.from("clinic_opd_round_prefs").insert(
          part.map((p) => ({ round_id: id, user_id: p.user_id, cohort_id: cohortId, time_pref: p.time_pref, weekdays: p.weekdays ?? [], unavailable: (p.unavailable ?? []).filter((d) => open.has(d)), submitted_at: p.submitted_at, updated_at: iso(now), set_by: p.set_by })),
        ),
        null,
      );
    }
  } else if (!fromList && body.notify !== false) {
    await notifyClinic({ userIds: (await studentIds(db, cohortId)).filter((u) => takesPart(list, u)), title: "OPD preference is open", text: `Tell us morning or evening, the days that suit you and the dates you cannot come. Open until ${closeWords(iso(closesAt))}.`, sentBy: actor, link: "/opd" });
  }
  const out = await roundAdmin(db, cohortId, true, now);
  return { ...out, ...(inviteResult ? { inviteResult } : {}), ...(inviteCopied ? { inviteCopied } : {}) };
}

/**
 * The round's dates written to the OPD settings as well (src/lib/clinic/engine/opd-window.ts):
 * the student form reads the settings, so a round never leaves them empty again.
 * Quiet on failure: the round itself is saved.
 */
async function followDates(db: Db, cohortId: string, start: string, end: string, actor: string, now: number): Promise<void> {
  const r = await db.from("clinic_opd_settings").upsert({ cohort_id: cohortId, start_date: start, end_date: end, updated_by: actor, updated_at: iso(now) }, { onConflict: "cohort_id" });
  if (r.error) console.warn("opd dates not copied to settings:", r.error.code, r.error.message);
}

/** Moves a round from one status to another only if nobody changed it meanwhile. */
async function claim(db: Db, r: RoundRow, patch: Record<string, unknown>, now: number): Promise<RoundRow> {
  const rows = must(await db.from("clinic_opd_rounds").update({ ...patch, updated_at: iso(now) }).eq("id", r.id).eq("status", r.status).eq("edits", r.edits).select("*"), [] as RoundRow[]);
  if (!rows[0]) throw new ApiFail("conflict", "This round just changed. Reload and try again.");
  return rows[0];
}

/** PATCH /clinic/admin/opd/round/:id */
export async function patchRound(db: Db, id: string, body: ClinicRoundPatchBody, actor: string, now: number): Promise<ClinicRoundAdmin> {
  const r = await loadRound(db, id);
  await assertSandbox([r.cohort_id]);
  if (r.status === "cancelled") throw new ApiFail("conflict", "This round was cancelled.");
  const listActions = ["invite", "uninvite", "clearInvites", "inviteAll", "unlock"];
  // The list and the lock need their own database step.
  const before = listActions.includes(body.action) ? unready2(await loadInvites(db, r.id)) : null;
  const wasList = before ? modeOf(r, before) === "list" : false;
  if (before && body.action !== "unlock" && (r.status === "published" || r.status === "publishing")) throw new ApiFail("conflict", "This schedule is published. The list can change for the next period.");
  let inviteResult: InviteResult | undefined;
  switch (body.action) {
    case "undoPublish": {
      await undoPublish(db, r, now);
      break;
    }
    case "invite": {
      const res = await addInvites(db, r, body.emails, actor, now);
      inviteResult = res.result;
      await setMode(db, r.id, "list");
      await trimLeads(db, r.id, now);
      // Told when the round was already invite only and answers are open (in "everyone" mode everyone was told at opening).
      if (wasList && res.added.length && isOpenNow(r, now)) {
        await notifyClinic({ userIds: res.added, title: "OPD preference is open", text: `Tell us morning or evening, the days that suit you and the dates you cannot come. Open until ${closeWords(r.prefs_close_at)}.`, sentBy: actor, link: "/opd" });
      }
      break;
    }
    case "uninvite": {
      // Their answer is kept; they drop out of the list, the leads and the next schedule.
      const ids = [...new Set(body.userIds)];
      for (const part of chunk(ids)) must(await db.from("clinic_opd_round_invites").delete().eq("round_id", r.id).in("user_id", part), null);
      // Invite only stays on even when the list empties (nobody sees the form).
      if (wasList) await setMode(db, r.id, "list");
      await trimLeads(db, r.id, now);
      break;
    }
    case "clearInvites": {
      // Invite only stays on: nobody sees the form until students are invited.
      if (wasList) await setMode(db, r.id, "list");
      must(await db.from("clinic_opd_round_invites").delete().eq("round_id", r.id), null);
      await trimLeads(db, r.id, now);
      break;
    }
    case "inviteAll": {
      // Every student of the cohort. The list rows are kept (unused in this mode); those not on it are told while answers are open.
      await setMode(db, r.id, "everyone");
      if (wasList && isOpenNow(r, now)) {
        const had = new Set(before!.map((x) => x.user_id));
        const newcomers = (await studentIds(db, r.cohort_id)).filter((u) => !had.has(u));
        if (newcomers.length) await notifyClinic({ userIds: newcomers, title: "OPD preference is open", text: `Tell us morning or evening, the days that suit you and the dates you cannot come. Open until ${closeWords(r.prefs_close_at)}.`, sentBy: actor, link: "/opd" });
      }
      break;
    }
    case "unlock": {
      if (r.status === "published" || r.status === "publishing") throw new ApiFail("conflict", "The schedule is published. Answers can no longer change.");
      const had = must(await db.from("clinic_opd_round_prefs").select("*").eq("round_id", r.id).eq("user_id", body.userId).maybeSingle(), null as RoundPrefRow | null);
      if (!had) throw new ApiFail("conflict", "This student has not saved a preference yet.");
      unready2(soft(await db.from("clinic_opd_round_prefs").update({ locked: false, unlocked_by: actor, unlocked_at: iso(now) }).eq("round_id", r.id).eq("user_id", body.userId), null));
      break;
    }
    case "close": {
      if (r.status !== "collecting") throw new ApiFail("conflict", "Preferences are already closed.");
      await claim(db, r, { status: "closed", prefs_close_at: iso(Math.min(now, Date.parse(r.prefs_close_at))) }, now);
      break;
    }
    case "reopen":
    case "extend": {
      if (r.status !== "collecting" && r.status !== "closed" && r.status !== "draft") throw new ApiFail("conflict", "A published schedule cannot take answers again. Start the next period instead.");
      await claim(db, r, { status: "collecting", prefs_close_at: iso(closingOf(body, now)) }, now);
      break;
    }
    case "cancel": {
      if (r.status === "published" || r.status === "publishing") throw new ApiFail("conflict", "A published schedule cannot be cancelled. Change it in the Published tab.");
      await claim(db, r, { status: "cancelled" }, now);
      break;
    }
    case "leads": {
      if (r.status === "published" || r.status === "publishing") throw new ApiFail("conflict", "The schedule is published. Change a lead in the Published tab.");
      const known = new Set(await studentIds(db, r.cohort_id));
      const leadIds = [...new Set(body.leadIds)];
      if (leadIds.some((u) => !known.has(u))) throw new ApiFail("bad_request", "A lead you picked is not a student of this cohort.", { fields: ["leadIds"] });
      const list = await invitedSet(db, r);
      if (leadIds.some((u) => !takesPart(list, u))) throw new ApiFail("bad_request", "A lead you picked is not on the invite list.", { fields: ["leadIds"] });
      must(await db.from("clinic_opd_rounds").update({ lead_ids: leadIds, updated_at: iso(now) }).eq("id", r.id), null);
      break;
    }
    case "pref": {
      if (r.status === "published" || r.status === "publishing") throw new ApiFail("conflict", "The schedule is published. Answers can no longer change.");
      if (!(await studentIds(db, r.cohort_id)).includes(body.userId)) throw new ApiFail("not_found", "That student is not in this cohort.");
      if (!takesPart(await invitedSet(db, r), body.userId)) throw new ApiFail("conflict", "That student is not on the invite list. Add them first.");
      const clean = cleanPref(r, await loadSettings(db, r.cohort_id), body.pref, true);
      await writePref(db, r, body.userId, { timePref: body.pref.timePref, ...clean }, actor, now);
      break;
    }
  }
  const out = await roundAdmin(db, r.cohort_id, true, now);
  return inviteResult ? { ...out, inviteResult } : out;
}

/** POST /clinic/admin/opd/round/:id/remind: those who have not answered. */
export async function remindRound(db: Db, id: string, actor: string, now: number): Promise<ClinicRemindResult> {
  const r = await loadRound(db, id);
  await assertSandbox([r.cohort_id]);
  if (!isOpenNow(r, now)) throw new ApiFail("conflict", "Preferences are closed, so there is nobody to remind.");
  const done = new Set((await prefsWithList(db, r)).map((p) => p.user_id));
  const list = await takingSet(db, r);
  // Someone added ahead is not reminded before their first day.
  const ids = (await cohortStudents(db, r.cohort_id)).filter((p) => countsFrom(p.firstDay, todayOf(now)) && !done.has(p.userId) && takesPart(list, p.userId)).map((p) => p.userId);
  if (!ids.length) return { notified: 0 };
  const notified = await notifyClinic({ userIds: ids, title: "OPD preference", text: `Please fill your OPD preference. Open until ${closeWords(r.prefs_close_at)}.`, sentBy: actor, link: "/opd" });
  return { notified };
}

/* ------------------------------------------------------ the schedule */

type MakeCtx = {
  round: RoundRow;
  b: Bundle;
  people: Person[];
  params: RoundParams;
  input: RoundInput;
  hash: string;
  live: { teams: TeamRow[]; members: MemberRow[] };
  allTeams: TeamRow[];
  window: { start: string; end: string; from: string };
  logged: Set<string>;
  names: Map<string, string | null>;
  /** Every student of the cohort, also those not on the OPD list. */
  everyone: Person[];
  /** Approved leave dates of each student. */
  leaveDates: Map<string, string[]>;
  prefOf: Map<string, RoundPrefRow>;
  /** Extra visits by session ("date|batch"): they take seats, so the scheduler never gives those away. */
  extraAt: Map<string, string[]>;
  /** The open sessions from a date on (the scheduler itself starts tomorrow). */
  daysFrom: (first: string) => GenDay[];
};

/** Every number and list the scheduler gets, from the database as it is now. */
async function makeCtx(db: Db, round: RoundRow, params: RoundParams, seed: number, now: number): Promise<MakeCtx> {
  const cohortId = round.cohort_id;
  const b = await loadBundle(db, cohortId);
  // With an invite list only invited students are placed.
  const list = await takingSet(db, round);
  const prefs = await prefsWithList(db, round);
  const prefOf = new Map(prefs.map((p) => [p.user_id, p]));
  // With a list (OPD list or invites), only students who filled the form are in OPD (owner, 21 Dec 2026).
  const everyone = await cohortStudents(db, cohortId);
  const people = everyone.filter((p) => takesPart(list, p.userId) && (!list || prefOf.has(p.userId)));
  const oldBatch = new Map(b.prefs.map((p) => [p.user_id, p.batch]));
  const reqs = (soft(await db.from("clinic_day_requests").select("*").eq("cohort_id", cohortId), [] as DayRequestRow[]) ?? []).filter(isWeekdayRow);
  const fixedDay = new Map(reqs.filter((r) => r.status === "approved").map((r) => [r.user_id, r.weekday]));
  const leaveDates = new Map<string, string[]>();
  for (const l of b.leaves) {
    if (l.status !== "approved" || l.kind !== "leave") continue;
    for (const sid of l.session_ids) {
      const s = b.sessionById.get(sid);
      if (s) leaveDates.set(l.user_id, [...(leaveDates.get(l.user_id) ?? []), s.date]);
    }
  }
  // Extra days the admin gave (kind "extra") are not part of the schedule: never counted, never moved, and no second visit that date.
  const extraDates = new Map<string, string[]>();
  const extraAt = new Map<string, string[]>();
  for (const a of b.assignments) {
    if (a.kind !== "extra") continue;
    extraDates.set(a.user_id, [...(extraDates.get(a.user_id) ?? []), a.date]);
    if (a.state === "published") extraAt.set(`${a.date}|${a.batch}`, [...(extraAt.get(`${a.date}|${a.batch}`) ?? []), a.user_id]);
  }
  const rounds = (await loadRounds(db, cohortId)) ?? [];
  const lost = new Map<string, number>();
  for (const r of rounds) {
    if (r.id === round.id || r.status !== "published" || !r.plan) continue;
    for (const p of r.plan.people ?? []) if (p.gotTime === false) lost.set(p.userId, (lost.get(p.userId) ?? 0) + 1);
  }
  const start = params.startDate ?? round.start_date;
  const end = params.endDate ?? round.end_date;
  const tomorrow = addDays(todayOf(now), 1);
  const from = start > tomorrow ? start : tomorrow;
  const daysFrom = (first: string): GenDay[] => applySeatChanges(opdDays({ seats: seatsFor(params, b.settings), startDate: start, endDate: end, holidays: params.holidays ?? b.settings.holidays, cancelled: cancelledKeys(b.sessions), from: first }), params.seatChanges).map((d) => {
    const n = extraAt.get(`${d.date}|${d.batch}`)?.length ?? 0;
    return n ? { ...d, seats: Math.max(0, d.seats - n) } : d;
  });
  const days = daysFrom(from);
  const students: RoundStudent[] = people.map((p) => {
    const pr = prefOf.get(p.userId);
    const away = [...new Set([...(pr?.unavailable ?? []), ...(leaveDates.get(p.userId) ?? []), ...(extraDates.get(p.userId) ?? [])])].sort();
    const fixed = fixedDay.get(p.userId);
    return {
      userId: p.userId,
      name: p.name,
      joinedOn: p.joinedOn,
      timePref: pr?.time_pref ?? oldBatch.get(p.userId) ?? null,
      weekdays: pr ? [...(pr.weekdays ?? [])].sort((x, y) => x - y) : fixed !== undefined ? [fixed] : [],
      unavailable: away,
      submittedAt: pr?.submitted_at ?? null,
      lostBefore: lost.get(p.userId) ?? 0,
    };
  });
  const loaded = (await loadTeams(db, cohortId)) ?? { teams: [], members: [] };
  const allTeams = soft(await db.from("clinic_teams").select("*").eq("cohort_id", cohortId), [] as TeamRow[]) ?? [];
  const logged = new Set(b.logs.map((l) => l.assignment_id));
  const known = new Set(people.map((p) => p.userId));
  const fixedVisits = b.assignments.filter((a) => a.kind !== "extra" && logged.has(a.id) && known.has(a.user_id) && a.date >= from && a.date <= end).map((a) => ({ userId: a.user_id, date: a.date, batch: a.batch }));
  // Students who travel together (admin links): one team each group. None before the pairs update.
  const pairIds = await readPairs(db, cohortId).catch(() => new Map<string, string>());
  const byPair = new Map<string, string[]>();
  for (const [u, g] of pairIds) if (known.has(u)) byPair.set(g, [...(byPair.get(g) ?? []), u]);
  const together = [...byPair.values()].filter((g) => g.length > 1).map((g) => g.sort()).sort((a, b) => (a[0]! < b[0]! ? -1 : 1));
  const keepTeams = params.keepTeams
    ? loaded.teams.map((t) => ({ teamId: t.id, name: t.name, batch: t.batch, leadId: t.lead_id, members: loaded.members.filter((m) => m.team_id === t.id && known.has(m.user_id)).map((m) => m.user_id) }))
    : undefined;
  const input: RoundInput = {
    seed,
    students,
    // In invite only mode, only leads on the list (makeRound refuses first, naming them).
    leadIds: (round.lead_ids ?? []).filter((u) => takesPart(list, u) && (!list || prefOf.has(u))),
    days,
    caseTarget: params.caseTarget ?? CASE_TARGET,
    casesPerVisit: params.casesPerVisit ?? b.settings.cases_per_visit,
    rule: { ...TEAM_RULE },
    usedNames: allTeams.map((t) => t.name),
    ...(keepTeams ? { keepTeams } : {}),
    locks: { ...(round.locks ?? {}) },
    fixedVisits,
    together,
    ...(params.allowBigTeams ? { allowBig: true } : {}),
    ...(params.oneTeam ? { oneTeam: true } : {}),
    ...(b.settings.ask_partner === true ? { askPartners: true } : {}),
  };
  const hash = createHash("sha256")
    .update(JSON.stringify({ students: input.students.map((s) => ({ ...s, name: null })), leadIds: [...input.leadIds].sort(), days: input.days, caseTarget: input.caseTarget, casesPerVisit: input.casesPerVisit, keep: Boolean(keepTeams), ...(together.length ? { together } : {}), ...(params.oneTeam ? { oneTeam: true } : {}) }))
    .digest("hex")
    .slice(0, 32);
  return { round, b, people, params, input, hash, live: loaded, allTeams, window: { start, end, from }, logged, names: new Map(people.map((p) => [p.userId, p.name])), everyone, leaveDates, prefOf, extraAt, daysFrom };
}

const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]!;
const seedOf = (r: RoundRow) => (r.seed === null || r.seed === undefined ? null : Number(r.seed));

function refuseMake(res: Extract<ReturnType<typeof makeSchedule>, { ok: false }>): never {
  switch (res.reason) {
    case "no_students":
      throw new ApiFail("conflict", "There are no students in this cohort yet.");
    case "no_days":
      throw new ApiFail("conflict", `There are no ${res.batch ? `${res.batch} ` : ""}OPD dates between these dates. Check the OPD days of the week and the dates.`);
    case "bad_lead":
      throw new ApiFail("conflict", "A lead you picked is not a student of this cohort any more. Pick the leads again.");
    case "no_leads":
      throw new ApiFail("conflict", "Pick at least one lead first. Each team is built around one lead.");
  }
}

/** POST /clinic/admin/opd/round/:id/make: a draft schedule on the round. Nothing live changes. */
export async function makeRound(db: Db, id: string, body: ClinicRoundMakeBody, actor: string, now: number): Promise<ClinicRoundPreview> {
  const r = await loadRound(db, id);
  await assertSandbox([r.cohort_id]);
  await refuseInEngineMode(db, r.cohort_id);
  if (r.status === "published" || r.status === "publishing") throw new ApiFail("conflict", "This schedule is published. Start the next period to make a new one.");
  if (r.status === "cancelled") throw new ApiFail("conflict", "This round was cancelled.");
  if (isOpenNow(r, now)) throw new ApiFail("conflict", "Preferences are still open. Close them first.");
  const rounds = (await loadRounds(db, r.cohort_id)) ?? [];
  const hadPublished = rounds.some((x) => x.status === "published");
  const prev = r.params ?? {};
  const params: RoundParams = {
    ...prev,
    ...Object.fromEntries(Object.entries({ startDate: body.startDate, endDate: body.endDate, weekdays: body.weekdays, seatsPerSession: body.seatsPerSession, seats: body.seats, caseTarget: body.caseTarget, casesPerVisit: body.casesPerVisit, holidays: body.holidays, seatChanges: body.seatChanges, keepTeams: body.keepTeams, allowBigTeams: body.allowBigTeams, oneTeam: body.oneTeam }).filter(([, v]) => v !== undefined)),
  };
  // First schedule for a cohort: new random teams; from the second period on: keep the same teams.
  if (params.keepTeams === undefined) params.keepTeams = hadPublished;
  // Owner, 23 Dec 2026: one team per session is the rule unless the admin turns it off.
  if (params.oneTeam === undefined) params.oneTeam = true;
  // A new shuffle loses lead changes made by hand (the confirm said so).
  if (body.reroll || seedOf(r) === null) delete params.handLeads;
  if (params.startDate && params.endDate && params.endDate < params.startDate) throw new ApiFail("bad_request", "The end date must be on or after the start date.", { fields: ["endDate"] });
  if (body.startDate || body.endDate) await followDates(db, r.cohort_id, params.startDate ?? r.start_date, params.endDate ?? r.end_date, actor, now);
  const fresh = Boolean(body.reroll) || seedOf(r) === null;
  const seed = fresh ? newSeed() : seedOf(r)!;
  const keepMoves = !body.reroll || Boolean(body.keepHandMoves);
  const locks = keepMoves ? { ...(r.locks ?? {}) } : {};
  const list = await invitedSet(db, r);
  const offList = list ? (r.lead_ids ?? []).filter((u) => !list.has(u)) : [];
  if (offList.length) {
    const name = (await namesOf(db, [offList[0]!])).get(offList[0]!)?.name ?? "A student";
    throw new ApiFail("conflict", `${name} is a lead but not on the invite list. Pick another lead.`);
  }
  const ctx = await makeCtx(db, { ...r, locks }, params, seed, now);
  const res = makeSchedule(ctx.input);
  if (!res.ok) refuseMake(res);
  const rows = must(
    await db
      .from("clinic_opd_rounds")
      .update({ status: "draft", params, seed, plan: res.plan, locks, edits: keepMoves ? r.edits ?? 0 : 0, inputs_hash: ctx.hash, made_at: iso(now), made_by: actor, updated_at: iso(now) })
      .eq("id", r.id)
      .eq("status", r.status)
      .select("*"),
    [] as RoundRow[],
  );
  if (!rows[0]) throw new ApiFail("conflict", "This round just changed. Reload and try again.");
  return previewFrom(db, { ...ctx, round: rows[0] });
}

/** The scheduler's line, with dates in words ("Tue 22 Dec"). */
function problemText(p: PlanProblem): string {
  return p.text.replace(/\b(\d{4}-\d{2}-\d{2})\b/g, (d) => fmtDay(d));
}

const NOT_POSSIBLE: Record<string, string> = {
  move: "That move is not possible. A lead cannot be moved; pick a new lead for the team first.",
  lead: "That student cannot be the lead of this team.",
  swapLead: "Those two leads cannot swap.",
  visit: "That visit cannot move there. The date has no free seat, or the student cannot come then.",
};

/** What changed since the preview was made, as short plain items. */
function staleOf(ctx: MakeCtx, plan: RoundPlan): string[] {
  if (ctx.round.inputs_hash && ctx.round.inputs_hash === ctx.hash) return [];
  const out: string[] = [];
  const inPlan = new Set(plan.people.map((p) => p.userId));
  const now = new Set(ctx.input.students.map((s) => s.userId));
  const added = ctx.input.students.filter((s) => !inPlan.has(s.userId)).length;
  const gone = plan.people.filter((p) => !now.has(p.userId)).length;
  const away = new Map(ctx.input.students.map((s) => [s.userId, new Set(s.unavailable)]));
  const clashes = plan.visits.filter((v) => away.get(v.userId)?.has(v.date)).length;
  const leadGone = (ctx.round.lead_ids ?? []).filter((u) => !now.has(u)).length;
  if (added) out.push(plural(added, "new student", "new students"));
  if (gone) out.push(plural(gone, "student left", "students left"));
  if (clashes) out.push(plural(clashes, "new leave", "new leaves"));
  if (leadGone) out.push(plural(leadGone, "lead left", "leads left"));
  if (!out.length) out.push("answers or OPD dates changed");
  return out;
}

async function noSessionDates(ctx: MakeCtx, plan: RoundPlan): Promise<string[]> {
  const keys = new Set(plan.visits.map((v) => `${v.date}|${v.batch}`));
  const out = new Set<string>();
  for (const k of keys) {
    const [date, batch] = k.split("|") as [string, ClinicBatch];
    if (!opdSessionOf(ctx.b, date, batch)) out.add(date);
  }
  return [...out].sort();
}

/** How the sessions came out against the one team rule. */
function ruleOf(plan: RoundPlan, oneTeam: boolean): NonNullable<ClinicRoundPreview["rule"]> {
  const own = new Map(plan.teams.flatMap((t) => t.members.map((m) => [m, t.key] as const)));
  const s = sessionStats(plan.visits, (u) => own.get(u) ?? null);
  return { oneTeam, sessions: s.sessions, mixed: s.mixed.length, sizes: s.sizes };
}

async function previewFrom(db: Db, ctx: MakeCtx): Promise<ClinicRoundPreview> {
  const r = ctx.round;
  const plan = r.plan;
  const base: ClinicRoundPreview = { v: 1, roundId: r.id, status: r.status, made: false, seed: seedOf(r), edits: r.edits ?? 0, visitsEach: 0, teams: [], days: [], stats: null, room: null, problems: [], stale: [], noSession: [] };
  if (!plan) return base;
  const names = new Map(ctx.names);
  const missing = plan.people.map((p) => p.userId).filter((u) => !names.has(u));
  if (missing.length) for (const [k, v] of await namesOf(db, missing)) names.set(k, v.name);
  const personOf = new Map(plan.people.map((p) => [p.userId, p]));
  const locks = r.locks ?? {};
  const teamName = new Map(plan.teams.map((t) => [t.key, t.name]));
  const seatsAt = new Map(ctx.input.days.map((d) => [`${d.date}|${d.batch}`, d.seats + (ctx.extraAt.get(`${d.date}|${d.batch}`)?.length ?? 0)]));
  const byDay = new Map<string, { date: string; batch: ClinicBatch; teams: Set<string>; guests: string[]; used: number }>();
  for (const v of plan.visits) {
    const k = `${v.date}|${v.batch}`;
    const d = byDay.get(k) ?? { date: v.date, batch: v.batch, teams: new Set<string>(), guests: [], used: 0 };
    d.used++;
    if (v.guest) d.guests.push(names.get(v.userId) ?? "A student");
    else d.teams.add(teamName.get(v.teamKey) ?? v.teamKey);
    byDay.set(k, d);
  }
  // Extra visits sit in the seats too.
  const nameOfAny = new Map(ctx.everyone.map((p) => [p.userId, p.name]));
  for (const [k, users] of ctx.extraAt) {
    if (!seatsAt.has(k)) continue;
    const [date, batch] = k.split("|") as [string, ClinicBatch];
    const d = byDay.get(k) ?? { date, batch, teams: new Set<string>(), guests: [], used: 0 };
    d.used += users.length;
    d.guests.push(...users.map((u) => nameOfAny.get(u) ?? "A student"));
    byDay.set(k, d);
  }
  const sizes: Record<ClinicBatch, { count: number; students: number }> = { morning: { count: 0, students: 0 }, evening: { count: 0, students: 0 } };
  for (const t of plan.teams) {
    sizes[t.batch].count++;
    sizes[t.batch].students += t.members.length;
  }
  // Hard problems block Publish; the others are warnings.
  const problems =
    r.status === "published"
      ? // Published: what still needs the admin (days that found no free later day).
        (plan.needsDay ?? []).map((n) => ({ code: "needs_day", hard: false, userId: n.userId, date: n.date, text: needsDayText(n, names) }))
      : checkPlan(plan, ctx.input).map((p) => ({ code: p.code, hard: p.hard, ...(p.userId ? { userId: p.userId } : {}), ...(p.date ? { date: p.date } : {}), text: problemText(p) }));
  const out: ClinicRoundPreview = {
    ...base,
    made: true,
    visitsEach: plan.visitsEach,
    teams: plan.teams.map((t) => ({
      key: t.key,
      teamId: t.teamId,
      name: t.name,
      batch: t.batch,
      leadId: t.leadId,
      leadName: t.leadId ? names.get(t.leadId) ?? null : null,
      members: t.members
        .map((u) => {
          const p = personOf.get(u);
          return { userId: u, name: names.get(u) ?? null, lead: u === t.leadId, locked: Boolean(locks[u]), gotTime: p?.gotTime ?? null, onTickedDay: p?.onTickedDay ?? 0, visits: p?.visits ?? 0, reasons: [...(p?.reasons ?? [])] as ClinicPlanReason[] };
        })
        .sort((a, b) => Number(b.lead) - Number(a.lead) || (a.name ?? "").localeCompare(b.name ?? "")),
      days: [...t.days].sort(),
    })),
    days: [...byDay.values()]
      .sort((a, b) => a.date.localeCompare(b.date) || a.batch.localeCompare(b.batch))
      .map((d) => ({ date: d.date, weekday: weekday(d.date), batch: d.batch, seats: seatsAt.get(`${d.date}|${d.batch}`) ?? 0, used: d.used, teams: [...d.teams], guests: d.guests.sort() })),
    stats: planStats(plan, ctx.input),
    room: roomCheck(ctx.input, sizes),
    problems,
    stale: r.status === "published" ? [] : staleOf(ctx, plan),
    noSession: await noSessionDates(ctx, plan),
    handLeads: r.params?.handLeads ?? 0,
    rule: ruleOf(plan, Boolean(r.params?.oneTeam)),
  };
  if (r.status === "published") {
    const placed = new Set(ctx.live.members.map((m) => m.user_id));
    out.notInSchedule = ctx.people.filter((p) => !placed.has(p.userId)).map((p) => ({ userId: p.userId, name: p.name }));
  }
  return out;
}

async function ctxFor(db: Db, r: RoundRow, now: number): Promise<MakeCtx> {
  return makeCtx(db, r, r.params ?? {}, seedOf(r) ?? 0, now);
}

/** GET /clinic/admin/opd/round/:id/preview */
export async function previewOf(db: Db, id: string, now: number): Promise<ClinicRoundPreview> {
  const r = await loadRound(db, id);
  return previewFrom(db, await ctxFor(db, r, now));
}

function planEditOf(plan: RoundPlan, edit: Exclude<ClinicRoundPreviewEdit, { action: "discard" }>, makeup: (u: string, d: string) => { date: string }[]): void {
  const team = (k: string) => plan.teams.find((t) => t.key === k);
  const inPlan = (u: string) => plan.people.some((p) => p.userId === u);
  if (edit.action === "move") {
    if (!inPlan(edit.userId)) throw new ApiFail("not_found", "That student is not in this schedule.");
    if (!team(edit.toTeamKey)) throw new ApiFail("not_found", "That team was not found.");
  } else if (edit.action === "lead") {
    if (!team(edit.teamKey)?.members.includes(edit.userId)) throw new ApiFail("bad_request", "The lead must be in the team.", { fields: ["userId"] });
  } else if (edit.action === "swapLead") {
    if (!team(edit.a) || !team(edit.b)) throw new ApiFail("not_found", "That team was not found.");
  } else {
    if (!plan.visits.some((v) => v.userId === edit.userId && v.date === edit.fromDate)) throw new ApiFail("bad_request", "That student has no visit on that date.", { fields: ["fromDate"] });
    if (!makeup(edit.userId, edit.fromDate).some((o) => o.date === edit.toDate)) throw new ApiFail("bad_request", "That date has no free seat. Pick another.", { fields: ["toDate"] });
  }
}

/** PATCH /clinic/admin/opd/round/:id/preview: one change by hand to the draft, or discard it. */
export async function editPreview(db: Db, id: string, edit: ClinicRoundPreviewEdit, actor: string, now: number): Promise<ClinicRoundPreview> {
  const r = await loadRound(db, id);
  await assertSandbox([r.cohort_id]);
  if (r.status !== "draft" || !r.plan) throw new ApiFail("conflict", r.status === "published" ? "This schedule is published. Change it in the Published tab." : "There is no schedule to change. Make the schedule first.");
  if (edit.action === "discard") {
    const done = await claim(db, r, { status: "closed", plan: null, seed: null, locks: {}, edits: 0, inputs_hash: null, made_at: null, made_by: null }, now);
    return previewFrom(db, await ctxFor(db, done, now));
  }
  const ctx = await ctxFor(db, r, now);
  planEditOf(r.plan, edit, (u, d) => makeupOptions(r.plan!, ctx.input, u, d));
  const names = (u: string) => ctx.names.get(u);
  const done_ = edit.action === "move" ? moveIn(r.plan, ctx.input, names, edit.userId, edit.toTeamKey, "", false) : edit.action === "swapLead" ? swapIn(r.plan, ctx.input, names, edit.a, edit.b, "") : edit.action === "visit" ? visitIn(r.plan, ctx.input, names, edit, () => false) : { plan: applyEdit(r.plan, ctx.input, edit), moved: new Map<string, string>(), told: null };
  const plan = done_.plan;
  if (plan === r.plan) throw new ApiFail("conflict", NOT_POSSIBLE[edit.action] ?? "That change is not possible.");
  // Lead changes by hand are not kept by "Shuffle teams again": counted so the confirm can say so.
  const params = edit.action === "lead" || edit.action === "swapLead" ? { ...(r.params ?? {}), handLeads: (r.params?.handLeads ?? 0) + 1 } : r.params ?? {};
  const locks = { ...(r.locks ?? {}) };
  if (edit.action === "move") for (const [u, k] of done_.moved) locks[u] = k;
  const done = await claim(db, r, { plan, locks, params, edits: (r.edits ?? 0) + 1, made_by: actor }, now);
  return withTold(await previewFrom(db, { ...ctx, round: done }), done_.told);
}

/* ------------------------------------- a change by hand, with travel partners */

const withTold = (p: ClinicRoundPreview, told: string | null): ClinicRoundPreview => (told ? { ...p, told } : p);
/** `moved`: who changes team (student -> team key). `users`: everyone whose days can change. `told`: one line for the admin. */
type HandChange = { plan: RoundPlan; moved: Map<string, string>; users: string[]; told: string | null };
type NameOf = (u: string) => string | null | undefined;

/** Travel partners who go along to `key`: everyone in the schedule who is not in that team yet. */
const along = (plan: RoundPlan, input: RoundInput, userId: string, key: string): string[] => matesOf(input.together, userId).filter((m) => plan.teams.some((t) => t.key !== key && t.members.includes(m)));
/** A partner who leads another team: `userId` cannot take them along until that team has a new lead. */
function stopIfLead(plan: RoundPlan, names: NameOf, userId: string, mates: readonly string[]): void {
  for (const m of mates) {
    const t = plan.teams.find((x) => x.leadId === m);
    if (t) throw new ApiFail("conflict", `${names(userId) ?? "This student"} travels with ${names(m) ?? "a student"}, who leads ${t.name}. Pick a new lead for ${t.name} first. Nothing was changed.`);
  }
}
const redoneLine = (names: NameOf, redone: readonly string[]) => (redone.length ? ` The days of ${namesOfAll(redone.map(names))} changed too, so they come together.` : "");

/** Move: the student and every travel partner go to the team, on the same days. Refuses when a partner cannot; the plan as it was when the move is not possible at all. */
function moveIn(plan: RoundPlan, input: RoundInput, names: NameOf, userId: string, key: string, from: string, live: boolean): HandChange {
  const team = plan.teams.find((t) => t.key === key);
  const old = plan.teams.find((t) => t.members.includes(userId));
  const mates = along(plan, input, userId, key);
  const placed = matesOf(input.together, userId).filter((m) => plan.teams.some((t) => t.members.includes(m)));
  const moved = new Map([userId, ...mates].map((u) => [u, key]));
  if (!placed.length || !team || !old || old === team || (!live && old.leadId === userId)) return { plan: applyEdit(plan, input, { action: "move", userId, toTeamKey: key }, from || undefined), moved: new Map([[userId, key]]), users: [userId], told: null };
  stopIfLead(plan, names, userId, mates);
  const r = moveStudents(plan, input, moved, from, true);
  if (!r.ok) throw new ApiFail("conflict", partnersStop(r, names, team.name));
  const told = mates.length ? `${namesOfAll([userId, ...mates].map(names))} travel together, so ${mates.length > 1 ? "all" : "both"} moved to ${team.name}, on the same days.` : `${names(userId) ?? "The student"} comes on the same days as ${namesOfAll(placed.map(names))}.`;
  return { plan: r.plan, moved, users: [...moved.keys(), ...r.redone], told: told + redoneLine(names, r.redone) };
}

/** Swap lead: each lead takes their travel partners along to the other team. Two leads who travel together keep sharing their days. */
function swapIn(plan: RoundPlan, input: RoundInput, names: NameOf, a: string, b: string, from: string): HandChange {
  const ta = plan.teams.find((t) => t.key === a);
  const tb = plan.teams.find((t) => t.key === b);
  const la = ta?.leadId;
  const lb = tb?.leadId;
  const placed = [la, lb].flatMap((l) => (l ? matesOf(input.together, l).filter((m) => plan.teams.some((t) => t.members.includes(m))) : []));
  if (!ta || !tb || ta === tb || !la || !lb || !placed.length) return { plan: applyEdit(plan, input, { action: "swapLead", a, b }, from || undefined), moved: new Map([...(la ? [[la, b] as const] : []), ...(lb ? [[lb, a] as const] : [])]), users: [la, lb].filter((u): u is string => Boolean(u)), told: null };
  const pair = matesOf(input.together, la).includes(lb);
  const withA = pair ? [] : along(plan, input, la, b);
  const withB = pair ? [] : along(plan, input, lb, a);
  stopIfLead(plan, names, la, withA);
  stopIfLead(plan, names, lb, withB);
  const moved = new Map([...[la, ...withA].map((u) => [u, b] as const), ...[lb, ...withB].map((u) => [u, a] as const)]);
  const r = moveStudents(plan, input, moved, from, true);
  if (!r.ok) throw new ApiFail("conflict", partnersStop(r, names, r.users.some((u) => moved.get(u) === b) ? tb.name : ta.name));
  const leadOf = new Map([[a, lb], [b, la]]);
  const teams = r.plan.teams.map((t) => (leadOf.has(t.key) ? { ...t, leadId: leadOf.get(t.key)!, members: [leadOf.get(t.key)!, ...t.members.filter((m) => m !== leadOf.get(t.key))] } : t));
  const line = (l: string, mates: string[], to: string) => (mates.length ? [`${namesOfAll(mates.map(names))} moved to ${to} with ${names(l) ?? "the lead"}, because they travel together.`] : []);
  const told = [...line(la, withA, tb.name), ...line(lb, withB, ta.name)].join(" ") + redoneLine(names, r.redone);
  return { plan: { ...r.plan, teams }, moved, users: [...moved.keys(), ...r.redone], told: told.trim() || null };
}

/** One visit to another date: the travel partners who come that day move with it. */
function visitIn(plan: RoundPlan, input: RoundInput, names: NameOf, edit: { userId: string; fromDate: string; toDate: string; toBatch?: ClinicBatch }, logged: (u: string) => boolean): HandChange {
  const { userId, fromDate, toDate, toBatch } = edit;
  const mates = partedFrom(plan, input.together, userId, { kind: "date", date: fromDate });
  const users = [userId, ...mates];
  const stop = (why: string) => new ApiFail("conflict", `${names(userId) ?? "This student"} travels with ${namesOfAll(mates.map(names))}, and ${why} Nothing was changed.`);
  for (const m of mates) if (logged(m)) throw stop(`cases of ${names(m) ?? "that student"} are already logged for ${fmtDay(fromDate)}.`);
  let next = plan;
  for (const u of users) {
    const one = applyEdit(next, input, { action: "visit", userId: u, fromDate, toDate, ...(toBatch ? { toBatch } : {}) });
    if (one === next) {
      if (u === userId) return { plan, moved: new Map(), users: [], told: null };
      throw stop(`${fmtDay(toDate)} does not fit all of them. Pick another date.`);
    }
    next = one;
  }
  return { plan: next, moved: new Map(), users, told: mates.length ? `${namesOfAll(users.map(names))} travel together, so ${mates.length > 1 ? "all" : "both"} now come on ${fmtDay(toDate)} instead of ${fmtDay(fromDate)}.` : null };
}

/** Makes the live OPD days of some students match a plan (from tomorrow, inside the round's dates). Logged days never change. */
async function writeDays(db: Db, ctx: MakeCtx, plan: RoundPlan, users: ReadonlySet<string> | null, rowByKey: Map<string, string>, actor: string | null, now: number): Promise<{ added: number; removed: number; changed: string[] }> {
  const { from, end } = ctx.window;
  const cohortId = ctx.round.cohort_id;
  // Publish (no `users`): only the scheduled students. Days of anyone else (test accounts, former members) stay as they are.
  const scope = users ?? new Set(ctx.input.students.map((x) => x.userId));
  const inScope = (u: string) => scope.has(u);
  const want: RotWant[] = plan.visits.filter((v) => inScope(v.userId) && v.date >= from && v.date <= end).map((v) => ({ userId: v.userId, date: v.date, batch: v.batch, teamId: v.teamKey, extra: v.guest }));
  const rows = (ctx.b.assignments as AssignmentPlus[]).filter((a) => a.kind !== "extra" && inScope(a.user_id) && a.date >= from && a.date <= end);
  const live: LiveRow[] = rows.map((a) => ({ id: a.id, userId: a.user_id, date: a.date, batch: a.batch, logged: ctx.logged.has(a.id) }));
  const planned = [...new Set([...ctx.input.days.map((d) => `${d.date}|${d.batch}`), ...rows.map((a) => `${a.date}|${a.batch}`), ...want.map((w) => `${w.date}|${w.batch}`)])];
  const teamUsers = new Set([...plan.people.map((p) => p.userId), ...rows.map((a) => a.user_id)].filter(inScope));
  const diff = diffPlan({ want, live, planned, teamUsers, teamBatches: new Set(BATCHES), onlyUsers: [...scope] });
  const stamp = iso(now);
  const keyOf = new Map(want.map((w) => [`${w.userId}|${w.date}`, w.teamId]));
  const teamFor = (u: string, d: string) => rowByKey.get(keyOf.get(`${u}|${d}`) ?? "") ?? null;
  // New days first, then time of day changes, then removals: a failure half way never leaves anyone with fewer days.
  for (const part of chunk(diff.insert, 500)) {
    const ins = await db.from("clinic_opd_assignments").insert(part.map((x) => ({ cohort_id: cohortId, user_id: x.userId, date: x.date, batch: x.batch, state: "published", source: "new", published_at: stamp, created_by: actor, round_id: ctx.round.id, team_id: teamFor(x.userId, x.date) })));
    if (ins.error?.code === "23505") throw new ApiFail("conflict", "The schedule just changed. Reload and try again.");
    must(ins, null);
  }
  // A session for each date someone newly comes on, so the admin can mark who came.
  await syncOpdSessions(db, cohortId, [...diff.insert, ...diff.rebatch.map((x) => ({ date: x.date, batch: x.to }))], timesOf(ctx.b.settings), actor);
  for (const batch of BATCHES) {
    const ids = diff.rebatch.filter((x) => x.to === batch).map((x) => x.id);
    for (const part of chunk(ids)) must(await db.from("clinic_opd_assignments").update({ batch, source: "moved", published_at: stamp }).in("id", part).eq("state", "published"), null);
  }
  // Kept days: the round and the team they come with.
  const removed = new Set(diff.remove.map((x) => x.id));
  const byTeam = new Map<string, string[]>();
  for (const a of rows) {
    if (removed.has(a.id) || ctx.logged.has(a.id)) continue;
    const t = teamFor(a.user_id, a.date);
    if (!t || (a.team_id === t && a.round_id === ctx.round.id)) continue;
    byTeam.set(t, [...(byTeam.get(t) ?? []), a.id]);
  }
  for (const [t, ids] of byTeam) for (const part of chunk(ids)) must(await db.from("clinic_opd_assignments").update({ team_id: t, round_id: ctx.round.id }).in("id", part), null);
  // A day with a case log is never deleted (the log would go with it).
  for (const part of chunk(await withoutLogged(db, [...removed]))) must(await db.from("clinic_opd_assignments").delete().in("id", part).eq("state", "published"), null);
  return { added: diff.insert.length, removed: diff.remove.length, changed: changedUsers(diff) };
}

async function daysAfter(db: Db, cohortId: string, userId: string, now: number): Promise<string[]> {
  const rows = must(await db.from("clinic_opd_assignments").select("date, batch").eq("cohort_id", cohortId).eq("user_id", userId).eq("state", "published").gte("date", todayOf(now)), [] as { date: string; batch: ClinicBatch }[]);
  return rows.map((r) => `${r.date}|${r.batch}`).sort();
}

async function tellChanged(db: Db, cohortId: string, users: readonly string[], times: ClinicBatchTimes, actor: string, now: number): Promise<number> {
  let n = 0;
  for (const u of users) {
    const list = await daysAfter(db, cohortId, u, now);
    const text = list.length ? `Your OPD days changed. ${nextDaysLine(list, times)}` : "Your OPD days changed. You have no OPD days planned now.";
    n += await notifyClinic({ userIds: [u], title: "Your OPD days changed", text, sentBy: actor, link: "/opd" });
  }
  return n;
}

/**
 * Ensures an OPD clinic session exists for every (date, time of day) in the
 * published plan, so the schedule shows in the attendance and clinic
 * interfaces. Idempotent: an existing session for that date, kind and cohort
 * is reused (the timetable may already have made one); publishing twice or
 * retrying never creates a duplicate. The roster stays the individual
 * `clinic_opd_assignments`; no one is marked present or absent here.
 */
async function syncOpdSessions(db: Db, cohortId: string, visits: readonly { date: string; batch: ClinicBatch }[], times: ClinicBatchTimes, actor: string | null): Promise<number> {
  const keys = [...new Set(visits.map((v) => `${v.date}|${v.batch}`))].sort();
  let created = 0;
  for (const k of keys) {
    const [date, batch] = k.split("|") as [string, ClinicBatch];
    if ((await ensureOpdSession(db, cohortId, date, batch, times, actor)).made) created++;
  }
  return created;
}

/** POST /clinic/admin/opd/round/:id/publish. Every step is an upsert or a diff: pressing again after a failure finishes the job. */
export async function publishRound(db: Db, id: string, body: ClinicRoundPublishBody, actor: string, now: number): Promise<ClinicRoundPublishResult> {
  let r = await loadRound(db, id);
  await assertSandbox([r.cohort_id]);
  if (r.status === "published") {
    // Published, but the notices never went (a failure right after step 8): send them now, once.
    // Held for Undo: the cron sends them once the Undo time is over.
    const notified = !r.notified_at && r.plan && !r.undo?.held ? await sendPublishNotices(db, r, r.plan, await ctxFor(db, r, now), actor, now) : 0;
    return { published: 0, removed: 0, notified, teams: r.plan?.teams.length ?? 0, archived: 0, already: true };
  }
  await refuseInEngineMode(db, r.cohort_id);
  if ((r.status !== "draft" && r.status !== "publishing") || !r.plan) throw new ApiFail("conflict", "Make the schedule first.");
  // 0. Claim.
  const claimed = must(await db.from("clinic_opd_rounds").update({ status: "publishing", updated_at: iso(now) }).eq("id", r.id).in("status", ["draft", "publishing"]).select("*"), [] as RoundRow[]);
  if (!claimed[0]) throw new ApiFail("conflict", "This schedule was just published. Reload to see it.");
  r = claimed[0];
  const plan = r.plan!;
  const ctx = await ctxFor(db, r, now);
  const hard = checkPlan(plan, ctx.input).filter((p) => p.hard);
  if (hard.length) {
    must(await db.from("clinic_opd_rounds").update({ status: "draft", updated_at: iso(now) }).eq("id", r.id).eq("status", "publishing"), null);
    const lines = hard.map(problemText);
    throw new ApiFail("conflict", `Fix these first: ${lines.slice(0, 3).join(" ")}`, { problems: lines });
  }
  const cohortId = r.cohort_id;
  // Undo (owner, 20 Dec 2026): what is live now is kept a few minutes and the notices wait.
  let snap: UndoSnap | null = null;
  if (body.holdNotices === true && !r.notified_at) {
    const scope = new Set(ctx.input.students.map((x) => x.userId));
    const people = new Set(plan.people.map((p) => p.userId));
    const rows = (ctx.b.assignments as (AssignmentPlus & { state?: string })[]).filter((a) => scope.has(a.user_id) && a.date >= ctx.window.from && a.date <= ctx.window.end && (a.state ?? "published") === "published");
    const prefs = (soft(await db.from("clinic_opd_prefs").select("*").eq("cohort_id", cohortId), [] as Record<string, unknown>[]) ?? []).filter((p) => people.has(String(p.user_id)));
    const haveQuota = new Set(ctx.b.quotas.map((q) => q.user_id));
    const st = ctx.b.settings as unknown as Record<string, unknown>;
    // A deep copy: what was read must not change with the writes that follow.
    snap = structuredClone({
      held: true as const,
      quiet: body.notify === false,
      at: iso(now),
      from: ctx.window.from,
      end: ctx.window.end,
      users: [...new Set([...scope, ...people])],
      assignments: rows.map((a) => ({ ...a })),
      teams: ctx.live.teams,
      members: ctx.live.members,
      prefs,
      newQuotas: plan.people.filter((p) => !haveQuota.has(p.userId)).map((p) => p.userId),
      settings: "start_date" in st ? { start_date: st.start_date ?? null, end_date: st.end_date ?? null, seats: st.seats ?? {}, cases_per_visit: st.cases_per_visit ?? null } : null,
    });
    const saved = await db.from("clinic_opd_rounds").update({ undo: snap }).eq("id", r.id);
    // Before the database step there is no Undo: the notices go at once, as before.
    if (saved.error) {
      if (!stepMissing(saved.error)) must(saved, null);
      snap = null;
    }
  }
  // 1. What the teams were, once.
  if (!r.before) must(await db.from("clinic_opd_rounds").update({ before: { teams: ctx.live.teams, members: ctx.live.members } }).eq("id", r.id), null);
  // 2. Teams: reuse rows (same name, the kept team, the same lead, then any left over), else new.
  const used = new Set<string>();
  const rowByKey = new Map<string, string>();
  const take = (t: TeamRow | undefined) => {
    if (!t) return null;
    used.add(t.id);
    return t;
  };
  const free = () => ctx.live.teams.filter((t) => !used.has(t.id));
  const pick = plan.teams.map((pt) => ({ pt, row: null as TeamRow | null }));
  for (const x of pick) x.row = take(free().find((t) => t.name === x.pt.name) ?? (x.pt.teamId ? free().find((t) => t.id === x.pt.teamId) : undefined));
  for (const x of pick) if (!x.row && x.pt.leadId) x.row = take(free().find((t) => t.lead_id === x.pt.leadId));
  for (const x of pick) if (!x.row) x.row = take(free()[0]);
  const taken = new Set([...ctx.allTeams.map((t) => t.name)]);
  for (const [i, x] of pick.entries()) {
    const fields = { batch: x.pt.batch, position: i, lead_id: x.pt.leadId, round_id: r.id, archived_at: null };
    if (x.row) {
      // The name: the plan's, unless another team of the cohort already has it (then the row keeps its own).
      const clash = x.row.name !== x.pt.name && ctx.allTeams.some((t) => t.id !== x.row!.id && t.name === x.pt.name);
      // The chat link belongs to the group: it stays only on the same team with the same lead.
      const sameGroup = x.pt.teamId === x.row.id && x.row.lead_id === x.pt.leadId;
      must(await db.from("clinic_teams").update({ ...fields, ...(clash ? {} : { name: x.pt.name }), ...(sameGroup ? {} : { chat_link: null }) }).eq("id", x.row.id), null);
      rowByKey.set(x.pt.key, x.row.id);
      if (clash) x.pt.name = x.row.name;
    } else {
      const name = taken.has(x.pt.name) ? nextTeamNames(taken, 1)[0]! : x.pt.name;
      taken.add(name);
      const rid = crypto.randomUUID();
      const ins = await db.from("clinic_teams").insert({ id: rid, cohort_id: cohortId, name, created_by: actor, ...fields });
      if (ins.error?.code === "23505") throw new ApiFail("conflict", "Teams just changed. Press Publish again.");
      must(ins, null);
      rowByKey.set(x.pt.key, rid);
      x.pt.name = name;
    }
  }
  // 3. Members.
  const memberRows = plan.teams.flatMap((t) => t.members.map((u) => ({ cohort_id: cohortId, user_id: u, team_id: rowByKey.get(t.key)!, added_by: actor, added_at: iso(now) })));
  for (const part of chunk(memberRows, 500)) must(await db.from("clinic_team_members").upsert(part, { onConflict: "cohort_id,user_id" }), null);
  // 4. Live teams not in the plan are archived, never deleted.
  const keep = new Set(rowByKey.values());
  const archive = ctx.live.teams.filter((t) => !keep.has(t.id)).map((t) => t.id);
  for (const part of chunk(archive)) must(await db.from("clinic_teams").update({ archived_at: iso(now) }).in("id", part), null);
  // 5. Each placed student's time of day.
  const prefRows = plan.people.map((p) => ({ user_id: p.userId, cohort_id: cohortId, batch: p.batch, set_by: actor, updated_at: iso(now) }));
  for (const part of chunk(prefRows, 500)) must(await db.from("clinic_opd_prefs").upsert(part, { onConflict: "user_id,cohort_id" }), null);
  // 6. Days.
  const days = await writeDays(db, ctx, plan, null, rowByKey, actor, now);
  must(await db.from("clinic_opd_assignments").delete().eq("cohort_id", cohortId).eq("state", "draft"), null);
  // 6b. Actual OPD sessions, one per scheduled (date, time of day). Idempotent: never duplicates.
  await syncOpdSessions(db, cohortId, plan.visits, timesOf(ctx.b.settings), actor);
  // 7. Case quota where there is none.
  const have = new Set(ctx.b.quotas.map((q) => q.user_id));
  const quotas = plan.people.filter((p) => !have.has(p.userId)).map((p) => ({ user_id: p.userId, cohort_id: cohortId, base: ctx.input.caseTarget, updated_by: actor, updated_at: iso(now) }));
  for (const part of chunk(quotas, 500)) must(await db.from("clinic_case_quotas").upsert(part, { onConflict: "user_id,cohort_id", ignoreDuplicates: true }), null);
  // The OPD settings follow the schedule, so the older screens agree.
  const settingsPatch: Record<string, unknown> = { cohort_id: cohortId, start_date: ctx.window.start, end_date: ctx.window.end, updated_by: actor, updated_at: iso(now) };
  if (r.params?.weekdays || r.params?.seats || r.params?.seatsPerSession) settingsPatch.seats = seatsFor(r.params ?? {}, ctx.b.settings);
  if (r.params?.casesPerVisit) settingsPatch.cases_per_visit = r.params.casesPerVisit;
  must(await db.from("clinic_opd_settings").upsert(settingsPatch, { onConflict: "cohort_id" }), null);
  // 8. Published, with the team rows written into the plan. No notices asked: marked as done, so a later press sends none.
  const finalPlan: RoundPlan = { ...plan, teams: plan.teams.map((t) => ({ ...t, teamId: rowByKey.get(t.key) ?? t.teamId })) };
  // Held for Undo, quiet or not: notified_at stays empty until the Undo time is over.
  const quiet = body.notify === false && !r.notified_at && !snap;
  // Held for Undo: notified_at stays empty; the clinic cron sends them once the Undo time is over.
  must(await db.from("clinic_opd_rounds").update({ status: "published", plan: finalPlan, published_at: iso(now), published_by: actor, updated_at: iso(now), ...(quiet ? { notified_at: iso(now) } : {}) }).eq("id", r.id), null);
  // 9. One notice per student, once.
  const notified = quiet || snap || r.notified_at ? 0 : await sendPublishNotices(db, r, finalPlan, ctx, actor, now);
  return { published: days.added, removed: days.removed, notified, teams: finalPlan.teams.length, archived: archive.length, already: false, ...(snap ? { undoUntil: new Date(now + UNDO_MS).toISOString() } : {}) };
}

/**
 * Undo a publish within UNDO_MS: the round goes back to review, the live days,
 * teams, members, times of day, new case targets and OPD dates go back to what
 * they were, and the held notices are never sent. Refused once a case is
 * logged on a new day (the log would be lost) or the time is over.
 */
async function undoPublish(db: Db, r: RoundRow, now: number): Promise<void> {
  const snap = r.undo;
  if (r.status !== "published" || !snap?.held || !r.published_at) throw new ApiFail("conflict", "There is nothing to undo.");
  if (now - Date.parse(r.published_at) > UNDO_MS || r.notified_at) throw new ApiFail("conflict", "Too late to undo. The students have been told. Change the schedule by hand instead.");
  const cohortId = r.cohort_id;
  const users = new Set(snap.users);
  const current = (await fetchAll<AssignmentPlus>(() => db.from("clinic_opd_assignments").select("*").eq("cohort_id", cohortId).eq("state", "published").gte("date", snap.from).lte("date", snap.end).order("id"))).filter((a) => users.has(a.user_id));
  const keepIds = new Set(snap.assignments.map((a) => String(a.id)));
  const added = current.filter((a) => !keepIds.has(a.id)).map((a) => a.id);
  if ((await withoutLogged(db, added)).length !== added.length) throw new ApiFail("conflict", "A case was logged on a new OPD day, so Undo would lose it. Change the schedule by hand instead.");
  // Claim first: the cron can no longer send the held notices.
  const won = must(await db.from("clinic_opd_rounds").update({ status: "draft", published_at: null, published_by: null, notified_at: null, undo: null, updated_at: iso(now) }).eq("id", r.id).eq("status", "published").is("notified_at", null).select("id"), [] as { id: string }[]);
  if (!won.length) throw new ApiFail("conflict", "This schedule just changed. Reload and try again.");
  // Days: new ones go, the old ones come back as they were.
  for (const part of chunk(added)) must(await db.from("clinic_opd_assignments").delete().in("id", part).eq("state", "published"), null);
  for (const part of chunk(snap.assignments, 500)) must(await db.from("clinic_opd_assignments").upsert(part, { onConflict: "id" }), null);
  // Teams: ones made by this publish are archived (never deleted); the old ones get their fields back.
  const oldTeamIds = new Set(snap.teams.map((t) => t.id));
  const made = (soft(await db.from("clinic_teams").select("*").eq("cohort_id", cohortId).eq("round_id", r.id), [] as TeamRow[]) ?? []).filter((t) => !oldTeamIds.has(t.id)).map((t) => t.id);
  for (const part of chunk(made)) must(await db.from("clinic_teams").update({ archived_at: iso(now) }).in("id", part), null);
  for (const t of snap.teams) {
    const { id, ...fields } = t as TeamRow & Record<string, unknown>;
    must(await db.from("clinic_teams").update(fields).eq("id", id), null);
  }
  // Members, times of day, case targets and the OPD dates.
  const who = [...new Set([...users, ...snap.members.map((m) => m.user_id)])];
  for (const part of chunk(who)) must(await db.from("clinic_team_members").delete().eq("cohort_id", cohortId).in("user_id", part), null);
  for (const part of chunk(snap.members, 500)) must(await db.from("clinic_team_members").upsert(part, { onConflict: "cohort_id,user_id" }), null);
  for (const part of chunk([...users])) must(await db.from("clinic_opd_prefs").delete().eq("cohort_id", cohortId).in("user_id", part), null);
  for (const part of chunk(snap.prefs, 500)) must(await db.from("clinic_opd_prefs").upsert(part, { onConflict: "user_id,cohort_id" }), null);
  for (const part of chunk(snap.newQuotas)) must(await db.from("clinic_case_quotas").delete().eq("cohort_id", cohortId).in("user_id", part), null);
  if (snap.settings) must(await db.from("clinic_opd_settings").update(snap.settings).eq("cohort_id", cohortId), null);
}

/**
 * The cron's part (every 10 minutes): notices held for Undo go out once the
 * Undo time is over. Each round sends once (sendPublishNotices claims it).
 */
export async function sendHeldNotices(db: Db, now: number): Promise<number> {
  const res = await db.from("clinic_opd_rounds").select("*").eq("status", "published").is("notified_at", null).order("id");
  if (res.error && stepMissing(res.error)) return 0;
  let sent = 0;
  for (const r of must(res, [] as RoundRow[])) {
    if (!r.undo?.held || !r.plan || !r.published_at || now - Date.parse(r.published_at) < UNDO_MS) continue;
    // A schedule where nobody has a day is never announced: it stays held until the days are given again.
    if (!r.undo.quiet && r.plan.people.length && !r.plan.visits.length) continue;
    // Every day of it is over (the clock stood still for long): old news, so nobody is told.
    const over = r.plan.visits.length > 0 && r.plan.visits.every((v) => v.date < localDate(now));
    if (r.undo.quiet || over) must(await db.from("clinic_opd_rounds").update({ notified_at: iso(now) }).eq("id", r.id).is("notified_at", null), null);
    else sent += await sendPublishNotices(db, r, r.plan, await ctxFor(db, r, now), r.published_by, now);
    must(await db.from("clinic_opd_rounds").update({ undo: null }).eq("id", r.id), null);
  }
  return sent;
}

/** The schedule notice of one member: team, time of day, lead (or "You lead"), their days. */
export function scheduleText(plan: Pick<RoundPlan, "visits">, t: Pick<RoundPlan["teams"][number], "name" | "batch" | "leadId">, u: string, lead: string | null, times: ClinicBatchTimes, from: string): string {
  const keys = plan.visits.filter((v) => v.userId === u && v.date >= from).map((v) => `${v.date}|${v.batch}`).sort();
  const when = `${clockWords(times[t.batch].start)} to ${clockWords(times[t.batch].end)}`;
  const who = t.leadId === u ? " You lead this team." : lead ? ` Lead: ${lead}.` : "";
  return `You are in ${t.name}, ${t.batch}, ${when}.${who} ${keys.length ? nextDaysLine(keys, times) : "No OPD days yet."} Open OPD to see your team.`;
}

/** "Wed 30 Dec", "Wed 30 Dec and Mon 4 Jan", "Wed 30 Dec, Mon 4 Jan and Tue 5 Jan". */
const dayList = (dates: readonly string[]) => (dates.length < 2 ? dates.map(fmtDay).join() : `${dates.slice(0, -1).map(fmtDay).join(", ")} and ${fmtDay(dates.at(-1)!)}`);

/**
 * The notice after "Give days again": the first new day comes first (it can be tomorrow), then the
 * days the student does not come any more, then all their days. `was` and `days` are dates still to come.
 * A kept day (up to `keepUntil`, often today) is said to stay, so it is never read as the first new one.
 */
export function regiveText(x: { was: readonly string[]; days: readonly string[]; keepUntil: string; team: string; batch: ClinicBatch; lead: string | null; isLead: boolean; times: ClinicBatchTimes }): { title: string; text: string } {
  const days = [...x.days].sort();
  const off = [...x.was].filter((d) => !days.includes(d)).sort();
  const same = !off.length && days.length === x.was.length;
  const when = `${clockWords(x.times[x.batch].start)} to ${clockWords(x.times[x.batch].end)}`;
  const kept = same ? [] : days.filter((d) => d <= x.keepUntil);
  const first = days[kept.length];
  const who = x.isLead ? " You lead this team." : x.lead ? ` Lead: ${x.lead}.` : "";
  return {
    title: same ? "Your OPD days" : "Your OPD days changed",
    text: [
      same ? "Your OPD days stay the same." : "",
      kept.length ? `${dayList(kept)} ${kept.length > 1 ? "stay" : "stays"} as before.` : "",
      first ? `Your first ${same ? "" : "new "}OPD day is ${fmtDay(first)}, ${when}.` : kept.length ? "You have no other OPD days planned now." : "You have no OPD days planned now.",
      off.length ? `You do not come on ${dayList(off)} any more.` : "",
      days.length > 1 ? `All your OPD days: ${dayList(days)}, ${when}.` : "",
      `You are in ${x.team}, ${x.batch}.${who} Open OPD to see your team.`,
    ].filter(Boolean).join(" "),
  };
}

/** The one publish notice per student. Claimed first (notified_at from empty to now): only one press ever sends. */
async function sendPublishNotices(db: Db, r: RoundRow, plan: RoundPlan, ctx: MakeCtx, actor: string | null, now: number, own?: (u: string, t: RoundPlan["teams"][number], lead: string | null) => { title: string; text: string }): Promise<number> {
  const won = must(await db.from("clinic_opd_rounds").update({ notified_at: iso(now) }).eq("id", r.id).is("notified_at", null).select("id"), [] as { id: string }[]);
  if (!won.length) return 0;
  const times = timesOf(ctx.b.settings);
  const stamp = iso(now);
  let notified = 0;
  for (const t of plan.teams) {
    const lead = t.leadId ? ctx.names.get(t.leadId) ?? null : null;
    for (const u of t.members) notified += await opdNotice({ userId: u, ...(own?.(u, t, lead) ?? { title: "Your OPD schedule is ready", text: scheduleText(plan, t, u, lead, times, ctx.window.from) }), sentBy: actor, key: `opd-round:${r.id}:schedule:${r.edits ?? 0}:${stamp}` });
  }
  return notified;
}

/**
 * Resend the published schedule notice to every assigned student, on demand,
 * without changing the schedule or the once-only `notified_at` flag. Uses a
 * fresh key each press, so a deliberate resend is never deduplicated away.
 */
export async function resendSchedule(db: Db, id: string, actor: string, now: number): Promise<{ notified: number }> {
  const r = await loadRound(db, id);
  await assertSandbox([r.cohort_id]);
  if (r.status !== "published" || !r.plan) throw new ApiFail("conflict", "This schedule is not published.");
  const ctx = await ctxFor(db, r, now);
  const times = timesOf(ctx.b.settings);
  const stamp = iso(now);
  let notified = 0;
  for (const t of r.plan.teams) {
    const lead = t.leadId ? ctx.names.get(t.leadId) ?? null : null;
    for (const u of t.members) notified += await opdNotice({ userId: u, title: "Your OPD schedule", text: scheduleText(r.plan, t, u, lead, times, ctx.window.from), sentBy: actor, key: `opd-round:${r.id}:resend:${stamp}:${u}` });
  }
  return { notified };
}

/* --------------------------------------------- after publish, by hand */

async function savePlan(db: Db, r: RoundRow, plan: RoundPlan, now: number): Promise<RoundRow> {
  const rows = must(await db.from("clinic_opd_rounds").update({ plan, edits: (r.edits ?? 0) + 1, updated_at: iso(now) }).eq("id", r.id).eq("edits", r.edits ?? 0).select("*"), [] as RoundRow[]);
  if (!rows[0]) throw new ApiFail("conflict", "The schedule just changed. Reload and try again.");
  return rows[0];
}

/** Adds a student to a plan team, with that team's remaining days where they are free (plus nothing else). */
function addToPlan(plan: RoundPlan, input: RoundInput, userId: string, teamKey: string, from: string): RoundPlan {
  const team = plan.teams.find((t) => t.key === teamKey)!;
  const s = input.students.find((x) => x.userId === userId);
  const away = new Set(s?.unavailable ?? []);
  const seats = new Map(input.days.map((d) => [`${d.date}|${d.batch}`, d.seats]));
  const used = new Map<string, number>();
  for (const v of plan.visits) used.set(`${v.date}|${v.batch}`, (used.get(`${v.date}|${v.batch}`) ?? 0) + 1);
  // Days they already came to (before they were taken out) stay and count.
  const past = plan.visits.filter((v) => v.userId === userId && v.date < from);
  const dates = [...new Set(plan.visits.filter((v) => v.teamKey === teamKey && !v.guest && v.date >= from).map((v) => v.date))].sort();
  const mine = dates.filter((d) => !away.has(d) && (!s?.joinedOn || d >= s.joinedOn) && (used.get(`${d}|${team.batch}`) ?? 0) < (seats.get(`${d}|${team.batch}`) ?? Infinity)).slice(0, Math.max(0, plan.visitsEach - past.length));
  const visits = [...past, ...mine.map((date) => ({ userId, date, batch: team.batch, teamKey, guest: false }))];
  const ticked = new Set(s?.weekdays ?? []);
  return {
    ...plan,
    teams: plan.teams.map((t) => (t.key === teamKey ? { ...t, members: [...t.members.filter((m) => m !== userId), userId] } : { ...t, members: t.members.filter((m) => m !== userId) })),
    visits: [...plan.visits.filter((v) => v.userId !== userId), ...visits],
    people: [
      ...plan.people.filter((p) => p.userId !== userId),
      { userId, batch: team.batch, teamKey, gotTime: s?.timePref === "morning" || s?.timePref === "evening" ? s.timePref === team.batch : null, visits: visits.length, onTickedDay: visits.filter((v) => ticked.has(weekday(v.date))).length, cases: visits.length * input.casesPerVisit, reasons: ["joined_late"] },
    ],
  };
}

function removeFromPlan(plan: RoundPlan, userId: string, from: string): RoundPlan {
  return {
    ...plan,
    teams: plan.teams.map((t) => ({ ...t, members: t.members.filter((m) => m !== userId), leadId: t.leadId === userId ? null : t.leadId })),
    visits: plan.visits.filter((v) => v.userId !== userId || v.date < from),
    people: plan.people.filter((p) => p.userId !== userId),
  };
}

/** The database writes of a swap: leads cleared, the two moved, each team given its new lead, days rewritten from tomorrow, the plan saved. */
async function swapWrites(db: Db, r: RoundRow, ctx: MakeCtx, next: RoundPlan, rowByKey: Map<string, string>, x: { ta: TeamRow; tb: TeamRow; la: string; lb: string; change: HandChange; keyA: string }, actor: string, now: number): Promise<string[]> {
  const { ta, tb, la, lb } = x;
  must(await db.from("clinic_teams").update({ lead_id: null }).in("id", [ta.id, tb.id]), null);
  const stamp = iso(now);
  // The two leads, and the travel partners who go along.
  for (const [u, key] of x.change.moved) {
    const to = key === x.keyA ? ta : tb;
    must(await db.from("clinic_team_members").upsert({ cohort_id: r.cohort_id, user_id: u, team_id: to.id, added_by: actor, added_at: stamp }, { onConflict: "cohort_id,user_id" }), null);
    must(await db.from("clinic_opd_prefs").upsert({ user_id: u, cohort_id: r.cohort_id, batch: to.batch, set_by: actor, updated_at: stamp }, { onConflict: "user_id,cohort_id" }), null);
  }
  must(await db.from("clinic_teams").update({ lead_id: lb }).eq("id", ta.id), null);
  must(await db.from("clinic_teams").update({ lead_id: la }).eq("id", tb.id), null);
  const res = await writeDays(db, ctx, next, new Set(x.change.users), rowByKey, actor, now);
  await savePlan(db, r, next, now);
  return res.changed;
}

/**
 * Swap lead on the published schedule (round 15): the two leads trade teams and
 * each leads the other's team. Their days follow the new team from tomorrow on;
 * past days and days with cases logged stay (writeDays keeps them). Both teams
 * are told who leads them now, and the two leads get their new days.
 */
async function swapLeadLive(db: Db, r: RoundRow, ctx: MakeCtx, edit: Extract<ClinicRoundLiveEdit, { action: "swapLead" }>, actor: string, now: number): Promise<ClinicRoundPreview> {
  const plan = r.plan!;
  const ta = ctx.live.teams.find((t) => t.id === edit.a);
  const tb = ctx.live.teams.find((t) => t.id === edit.b);
  if (!ta || !tb) throw new ApiFail("not_found", "That team was not found.");
  if (ta.id === tb.id) throw new ApiFail("bad_request", "Pick two different teams.", { fields: ["b"] });
  const la = ta.lead_id;
  const lb = tb.lead_id;
  const inTeam = (u: string | null, t: TeamRow) => !!u && ctx.live.members.some((m) => m.team_id === t.id && m.user_id === u);
  if (!la || !lb || !inTeam(la, ta) || !inTeam(lb, tb)) throw new ApiFail("conflict", "Both teams need a lead to swap. Pick a lead first.");
  const keyA = plan.teams.find((t) => t.teamId === ta.id)?.key;
  const keyB = plan.teams.find((t) => t.teamId === tb.id)?.key;
  if (!keyA || !keyB) throw new ApiFail("conflict", "That team is not in this schedule.");
  // The plan must agree with the live teams before the swap (a lead set by hand is copied in first).
  const base: RoundPlan = { ...plan, teams: plan.teams.map((t) => (t.key === keyA ? { ...t, leadId: la } : t.key === keyB ? { ...t, leadId: lb } : t)) };
  const change = swapIn(base, ctx.input, (u) => ctx.names.get(u), keyA, keyB, ctx.window.from);
  const next = change.plan;
  if (next === base) throw new ApiFail("conflict", NOT_POSSIBLE.swapLead ?? "That change is not possible.");
  const rowByKey = new Map(plan.teams.filter((t) => t.teamId).map((t) => [t.key, t.teamId!]));
  let changed: string[] = [];
  try {
    changed = await swapWrites(db, r, ctx, next, rowByKey, { ta, tb, la, lb, change, keyA }, actor, now);
  } catch (e) {
    // Some writes may have landed: say so plainly, with what to check.
    console.error("clinic swap lead: stopped part way:", e instanceof Error ? e.message : e);
    throw new ApiFail("conflict", "The swap stopped part way. Check both teams: set each lead with Lead and move anyone back with Move.");
  }
  if (edit.notify !== false) {
    const name = (u: string) => ctx.names.get(u) ?? "A new lead";
    const others = (t: TeamRow, lead: string) => ctx.live.members.filter((m) => m.team_id === t.id && m.user_id !== lead).map((m) => m.user_id);
    await notifyClinic({ userIds: others(ta, la), title: "Your team has a new lead", text: `${name(lb)} is now the lead of ${ta.name}.`, sentBy: actor, link: "/opd" });
    await notifyClinic({ userIds: others(tb, lb), title: "Your team has a new lead", text: `${name(la)} is now the lead of ${tb.name}.`, sentBy: actor, link: "/opd" });
    await notifyClinic({ userIds: [la], title: "You lead a new team", text: `You are now the lead of ${tb.name}.`, sentBy: actor, link: "/opd" });
    await notifyClinic({ userIds: [lb], title: "You lead a new team", text: `You are now the lead of ${ta.name}.`, sentBy: actor, link: "/opd" });
    await tellChanged(db, r.cohort_id, [...new Set([...change.moved.keys(), ...changed])], timesOf(ctx.b.settings), actor, now);
  }
  return withTold(await previewOf(db, r.id, now), change.told);
}

/** PATCH /clinic/admin/opd/round/:id/live: a change to the published schedule; only the students whose team or days change are told. */
export async function liveEdit(db: Db, id: string, edit: ClinicRoundLiveEdit, actor: string, now: number): Promise<ClinicRoundPreview> {
  const { cohort_id } = await loadRound(db, id);
  return withDaysLock(db, cohort_id, () => liveEditIn(db, id, edit, actor, now));
}

async function liveEditIn(db: Db, id: string, edit: ClinicRoundLiveEdit, actor: string, now: number): Promise<ClinicRoundPreview> {
  const r = await loadRound(db, id);
  await assertSandbox([r.cohort_id]);
  await refuseInEngineMode(db, r.cohort_id);
  const rounds = unready(await loadRounds(db, r.cohort_id));
  if (r.status !== "published" || !r.plan || publishedRound(rounds)?.id !== r.id) throw new ApiFail("conflict", "Only the newest published schedule can be changed here.");
  const ctx = await ctxFor(db, r, now);
  const cohortId = r.cohort_id;
  const plan = r.plan;
  const keyOfTeam = (teamId: string) => plan.teams.find((t) => t.teamId === teamId)?.key ?? null;
  const rowByKey = new Map(plan.teams.filter((t) => t.teamId).map((t) => [t.key, t.teamId!]));
  const liveTeam = (teamId: string) => ctx.live.teams.find((t) => t.id === teamId);
  const times = timesOf(ctx.b.settings);
  if (edit.action === "chatLink") {
    const team = liveTeam(edit.teamId);
    if (!team) throw new ApiFail("not_found", "That team was not found.");
    must(await db.from("clinic_teams").update({ chat_link: checkLink(edit.link) }).eq("id", team.id), null);
    return previewOf(db, id, now);
  }
  const notify = edit.notify !== false;
  if (edit.action === "swapLead") return swapLeadLive(db, r, ctx, edit, actor, now);
  if (edit.action === "regive") return regiveLive(db, r, edit, actor, now);
  let next: RoundPlan = plan;
  let touched: string[] = [edit.userId];
  let days: string[] = [edit.userId];
  let told: string | null = null;
  const names = (u: string) => ctx.names.get(u);
  if (edit.action === "lead") {
    const team = liveTeam(edit.teamId);
    if (!team) throw new ApiFail("not_found", "That team was not found.");
    if (!ctx.live.members.some((m) => m.team_id === team.id && m.user_id === edit.userId)) throw new ApiFail("bad_request", "The lead must be in the team.", { fields: ["userId"] });
    must(await db.from("clinic_teams").update({ lead_id: edit.userId }).eq("id", team.id), null);
    const key = keyOfTeam(team.id);
    if (key) next = { ...plan, teams: plan.teams.map((t) => (t.key === key ? { ...t, leadId: edit.userId } : t)) };
    await savePlan(db, r, next, now);
    if (notify) {
      const members = ctx.live.members.filter((m) => m.team_id === team.id).map((m) => m.user_id);
      await notifyClinic({ userIds: members, title: "Your team has a new lead", text: `${ctx.names.get(edit.userId) ?? "A new lead"} is now the lead of ${team.name}.`, sentBy: actor, link: "/opd" });
    }
    return previewOf(db, id, now);
  }
  const person = ctx.people.find((p) => p.userId === edit.userId);
  if (!person) throw new ApiFail("not_found", "That student is not in this cohort.");
  const wasIn = ctx.live.members.find((m) => m.user_id === edit.userId);
  const oldTeam = wasIn ? liveTeam(wasIn.team_id) : undefined;
  if (edit.action === "move" || edit.action === "add") {
    let target: TeamRow | undefined;
    // Added to a schedule their travel partner is in: only that team.
    const mates = edit.action === "add" ? matesOf(ctx.input.together, edit.userId).filter((m) => plan.teams.some((t) => t.members.includes(m))) : [];
    const mateTeams = ctx.live.teams.filter((t) => plan.teams.some((x) => x.teamId === t.id && x.members.some((m) => mates.includes(m))));
    if (edit.toTeamId && mateTeams.length && !mateTeams.some((t) => t.id === edit.toTeamId)) throw new ApiFail("conflict", `${names(edit.userId) ?? "This student"} travels with ${namesOfAll(mates.map(names))}, who ${mates.length > 1 ? "are" : "is"} in ${mateTeams[0]!.name}. Travel partners stay together, so pick that team.`);
    if (!edit.toTeamId && mateTeams.length) target = mateTeams[0];
    else if (edit.toTeamId) target = liveTeam(edit.toTeamId);
    else {
      // The smallest team of the student's time of day (ties: the first).
      const want = ctx.input.students.find((s) => s.userId === edit.userId)?.timePref;
      const side: ClinicBatch = want === "evening" ? "evening" : "morning";
      const size = (t: TeamRow) => ctx.live.members.filter((m) => m.team_id === t.id).length;
      target = ctx.live.teams.filter((t) => t.batch === side).sort((a, b) => size(a) - size(b) || a.position - b.position)[0];
    }
    if (!target) throw new ApiFail("not_found", "That team was not found.");
    if (edit.action === "add" && wasIn) throw new ApiFail("conflict", "That student is already in a team. Use Move.");
    if (edit.action === "move" && !wasIn) throw new ApiFail("conflict", "That student is not in a team yet. Use Add to schedule.");
    if (oldTeam?.id === target.id) return previewOf(db, id, now);
    const key = keyOfTeam(target.id);
    if (!key) throw new ApiFail("conflict", "That team is not in this schedule.");
    if (edit.action === "move" && plan.people.some((p) => p.userId === edit.userId)) {
      // A lead who moves stops leading the old team (the scheduler moves only non-leads).
      const base = { ...plan, teams: plan.teams.map((t) => (t.leadId === edit.userId ? { ...t, leadId: null } : t)) };
      const change = moveIn(base, ctx.input, names, edit.userId, key, ctx.window.from, true);
      next = change.plan;
      days = change.users;
      touched = [...change.moved.keys()];
      told = change.told;
      if (next === base) throw new ApiFail("conflict", "That move is not possible right now. Reload and try again.");
    } else {
      next = addToPlan(plan, ctx.input, edit.userId, key, ctx.window.from);
      if (mates.length) {
        const r = moveStudents(next, ctx.input, new Map([[edit.userId, key]]), ctx.window.from, false);
        if (!r.ok) throw new ApiFail("conflict", partnersStop(r, names, target.name));
        next = r.plan;
        days = [edit.userId, ...r.redone];
        told = `${names(edit.userId) ?? "The student"} travels with ${namesOfAll(mates.map(names))}, so they come together.${redoneLine(names, r.redone)}`;
      }
    }
    if (oldTeam?.lead_id === edit.userId) {
      must(await db.from("clinic_teams").update({ lead_id: null }).eq("id", oldTeam.id), null);
      next = { ...next, teams: next.teams.map((t) => (t.leadId === edit.userId && t.key !== key ? { ...t, leadId: null } : t)) };
    }
    for (const u of touched) {
      must(await db.from("clinic_team_members").upsert({ cohort_id: cohortId, user_id: u, team_id: target.id, added_by: actor, added_at: iso(now) }, { onConflict: "cohort_id,user_id" }), null);
      must(await db.from("clinic_opd_prefs").upsert({ user_id: u, cohort_id: cohortId, batch: target.batch, set_by: actor, updated_at: iso(now) }, { onConflict: "user_id,cohort_id" }), null);
    }
  } else if (edit.action === "remove") {
    if (!wasIn) throw new ApiFail("conflict", "That student is not in a team.");
    if (oldTeam?.lead_id === edit.userId) must(await db.from("clinic_teams").update({ lead_id: null }).eq("id", oldTeam.id), null);
    must(await db.from("clinic_team_members").delete().eq("cohort_id", cohortId).eq("user_id", edit.userId), null);
    next = removeFromPlan(plan, edit.userId, ctx.window.from);
  } else {
    if (!plan.visits.some((v) => v.userId === edit.userId && v.date === edit.fromDate)) throw new ApiFail("bad_request", "That student has no visit on that date.", { fields: ["fromDate"] });
    if (edit.fromDate < ctx.window.from) throw new ApiFail("conflict", "Days from today back cannot be moved here.");
    const logged = (ctx.b.assignments as AssignmentPlus[]).some((a) => a.user_id === edit.userId && a.date === edit.fromDate && ctx.logged.has(a.id));
    if (logged) throw new ApiFail("conflict", "Cases are already logged for that day, so it stays.");
    if (!makeupOptions(plan, ctx.input, edit.userId, edit.fromDate).some((o) => o.date === edit.toDate)) throw new ApiFail("bad_request", "That date has no free seat. Pick another.", { fields: ["toDate"] });
    const change = visitIn(plan, ctx.input, names, edit, (u) => (ctx.b.assignments as AssignmentPlus[]).some((a) => a.user_id === u && a.date === edit.fromDate && ctx.logged.has(a.id)));
    next = change.plan;
    if (next === plan) throw new ApiFail("conflict", NOT_POSSIBLE.visit!);
    days = touched = change.users;
    told = change.told;
  }
  const users = new Set(days);
  const res = await writeDays(db, ctx, next, users, rowByKey, actor, now);
  await savePlan(db, r, next, now);
  touched = [...new Set([...touched, ...res.changed])];
  if (notify) {
    if (edit.action === "remove") await notifyClinic({ userIds: [edit.userId], title: "Your OPD days changed", text: "You are out of the OPD schedule for now. Ask the admin if this is a mistake.", sentBy: actor, link: "/opd" });
    else await tellChanged(db, cohortId, touched, times, actor, now);
  }
  return withTold(await previewOf(db, id, now), told);
}

/**
 * "Give days again, same teams" on the published schedule (owner, 21 and 23 Dec 2026). Teams,
 * leads and members stay exactly as they are. Days on or before `keepUntil` (default and earliest:
 * today) stay as they are live and count towards each student's visits; only later days are worked
 * out again on today's facts, one team per session (3 students, 4 at most) unless `oneTeam` is
 * false. Then the same writes as Publish step 6 and the OPD settings (no team, member or time of
 * day writes: those do not change). Logged days and extra days never change. Every student is told
 * once, their days still to come (notice and email); with notify false nobody is told.
 */
async function regiveLive(db: Db, r: RoundRow, edit: Extract<ClinicRoundLiveEdit, { action: "regive" }>, actor: string, now: number): Promise<ClinicRoundPreview> {
  const plan = r.plan!;
  const oneTeam = edit.oneTeam !== false;
  const seats = oneTeam ? Math.min(edit.seats ?? ONE_TEAM.most, ONE_TEAM.most) : edit.seats ?? DEFAULT_SEATS_PER_SESSION;
  const params: RoundParams = { ...(r.params ?? {}), seats: { morning: seats, evening: seats }, keepTeams: true, oneTeam };
  const ctx = await makeCtx(db, r, params, seedOf(r) ?? 0, now);
  const today = todayOf(now);
  const keepUntil = edit.keepUntil && edit.keepUntil > today ? edit.keepUntil : today;
  if (!ctx.input.days.some((d) => d.date > keepUntil)) throw new ApiFail("conflict", `There are no OPD days after ${fmtDay(keepUntil)}. Pick an earlier date.`);
  // The kept days are the live ones, so a day changed by hand stays exactly as the student sees it.
  const keyOfTeam = new Map(plan.teams.map((t) => [t.teamId ?? t.key, t.key]));
  const own = new Map(plan.teams.flatMap((t) => t.members.map((m) => [m, t.key] as const)));
  const known = new Set(ctx.input.students.map((s) => s.userId));
  const kept = (ctx.b.assignments as AssignmentPlus[])
    .filter((a) => a.kind !== "extra" && known.has(a.user_id) && a.date >= ctx.window.start && a.date <= keepUntil)
    .map((a) => {
      const teamKey = keyOfTeam.get(a.team_id ?? "") ?? own.get(a.user_id) ?? "";
      return { userId: a.user_id, date: a.date, batch: a.batch, teamKey, guest: teamKey !== own.get(a.user_id) };
    });
  const logged = new Set((ctx.b.assignments as AssignmentPlus[]).filter((a) => ctx.logged.has(a.id)).map((a) => `${a.user_id}|${a.date}`));
  const next = regiveDays({ ...plan, visits: [...kept, ...plan.visits.filter((v) => v.date > keepUntil)] }, ctx.input, keepUntil, { done: casesDone(ctx), logged, from: ctx.window.from });
  const aheadOf = (p: RoundPlan) => p.visits.filter((v) => known.has(v.userId) && v.date >= ctx.window.from && v.date <= ctx.window.end).map((v) => ({ user_id: v.userId, date: v.date, batch: v.batch }));
  const keysOf = (list: readonly { user_id: string; date: string; batch: ClinicBatch }[]) => list.map((a) => `${a.user_id}|${a.date}|${a.batch}`).sort().join();
  const fixedVisits = [...kept, ...(ctx.input.fixedVisits ?? []).filter((f) => f.date > keepUntil)];
  const hard = checkPlan(next, { ...ctx.input, fixedVisits }).filter((p) => p.hard);
  if (hard.length) throw new ApiFail("conflict", `Fix these first: ${hard.slice(0, 3).map(problemText).join(" ")}`, { problems: hard.map(problemText) });
  const times = timesOf(ctx.b.settings);
  const liveDays = (ctx.b.assignments as AssignmentPlus[]).filter((a) => a.kind !== "extra" && known.has(a.user_id) && a.date >= ctx.window.from && a.date <= ctx.window.end);
  // What the students were last told: the live days, unless an earlier change was never told (Tell was off, or it stopped half way).
  const waiting = r.params?.told;
  const toldDays = waiting
    ? Object.entries(waiting).flatMap(([user_id, days]) => days.map((k) => ({ user_id, date: k.split("|")[0]!, batch: k.split("|")[1] as ClinicBatch }))).filter((a) => known.has(a.user_id) && a.date >= ctx.window.from && a.date <= ctx.window.end)
    : liveDays;
  const newToThem = keysOf(toldDays) !== keysOf(aheadOf(next));
  if (edit.check) return { ...(await previewOf(db, r.id, now)), regive: { changed: keysOf(liveDays) !== keysOf(aheadOf(next)) || newToThem, notified: 0, soon: await soonOf(db, ctx, toldDays, next, keepUntil), short: next.short.map((s) => ({ userId: s.userId, name: ctx.names.get(s.userId) ?? null, missing: s.missing })) } };
  // Claimed first (edits counter): two presses never both write. A held publish Undo ends here (the days changed).
  const quiet = edit.notify === false;
  // Pressed again with the same result: nobody is told twice (unless they were never told at all).
  const changed = keysOf(liveDays) !== keysOf(aheadOf(next));
  const untold = Boolean(r.params?.untold) || !r.notified_at;
  const tell = !quiet && (changed || untold);
  if (quiet && (changed || untold)) params.untold = true;
  else delete params.untold;
  // Kept on the round before any day is written, and taken away only after the notices went out.
  if (tell || params.untold) params.told = waiting ?? Object.fromEntries([...new Set(liveDays.map((a) => a.user_id))].map((u) => [u, liveDays.filter((a) => a.user_id === u).map((a) => `${a.date}|${a.batch}`)]));
  const editsNow = (r.edits ?? 0) + 1;
  const rows = must(
    await db
      .from("clinic_opd_rounds")
      .update({ plan: next, params, edits: editsNow, updated_at: iso(now), notified_at: tell ? null : (r.notified_at ?? iso(now)), undo: null })
      .eq("id", r.id)
      .eq("edits", r.edits ?? 0)
      .select("*"),
    [] as RoundRow[],
  );
  if (!rows[0]) throw new ApiFail("conflict", "The schedule just changed. Reload and try again.");
  const rowByKey = new Map(next.teams.filter((t) => t.teamId).map((t) => [t.key, t.teamId!]));
  await writeDays(db, ctx, next, null, rowByKey, actor, now);
  // A session for each new day, so the admin can mark who came.
  await syncOpdSessions(db, r.cohort_id, next.visits.filter((v) => v.date > keepUntil), timesOf(ctx.b.settings), actor);
  must(await db.from("clinic_opd_settings").upsert({ cohort_id: r.cohort_id, start_date: ctx.window.start, end_date: ctx.window.end, seats: seatsFor(params, ctx.b.settings), updated_by: actor, updated_at: iso(now) }, { onConflict: "cohort_id" }), null);
  // Told right away (owner, 21 Dec 2026: no countdown here, so no wait): one notice and email each, claimed once.
  const notified = tell ? await sendPublishNotices(db, rows[0], next, ctx, actor, now, (u, t, lead) =>
        regiveText({ was: toldDays.filter((a) => a.user_id === u).map((a) => a.date), days: aheadOf(next).filter((a) => a.user_id === u).map((a) => a.date), keepUntil, team: t.name, batch: t.batch, lead, isLead: t.leadId === u, times }),
      ) : 0;
  if (tell) {
    // Told now. Only while nobody changed the round since; a failure here just repeats the comparison next time.
    const rest = { ...params };
    delete rest.told;
    await db.from("clinic_opd_rounds").update({ params: rest }).eq("id", r.id).eq("edits", editsNow);
  }
  return { ...(await previewOf(db, r.id, now)), regive: { changed, notified } };
}

/** How many of the first OPD days the admin sees before he confirms (24, 25 and 26 Dec when 23 Dec is kept). */
const SOON_DAYS = 3;

/** The first days after the kept ones: who comes (new or as before) and who does not come any more, with phones so they can be called. */
async function soonOf(db: Db, ctx: MakeCtx, was: readonly { user_id: string; date: string; batch: ClinicBatch }[], next: RoundPlan, keepUntil: string): Promise<NonNullable<NonNullable<ClinicRoundPreview["regive"]>["soon"]>> {
  const dates = [...new Set(ctx.input.days.map((d) => d.date).filter((d) => d > keepUntil))].sort().slice(0, SOON_DAYS);
  const key = (u: string, d: string, b: string) => `${d}|${b}|${u}`;
  const before = new Set(was.filter((a) => dates.includes(a.date)).map((a) => key(a.user_id, a.date, a.batch)));
  const after = new Set(next.visits.filter((v) => dates.includes(v.date)).map((v) => key(v.userId, v.date, v.batch)));
  const all = [...new Set([...before, ...after])].map((k) => k.split("|") as [string, ClinicBatch, string]);
  // Phones help the call; without them the names still show.
  const phones = new Map<string, string>();
  for (const part of chunk([...new Set(all.map(([, , u]) => u))])) {
    const r = await db.from("profiles").select("id, mobile_number").in("id", part);
    for (const p of (r.error ? [] : (r.data ?? [])) as { id: string; mobile_number?: string | number | null }[]) if (p.mobile_number) phones.set(p.id, String(p.mobile_number));
  }
  const order = { new: 0, same: 1, off: 2 } as const;
  return dates.flatMap((date) =>
    BATCHES.flatMap((batch) => {
      const people = all
        .filter(([d, b]) => d === date && b === batch)
        .map(([d, b, u]) => ({ userId: u, name: ctx.names.get(u) ?? null, phone: phones.get(u) ?? null, state: !after.has(key(u, d, b)) ? ("off" as const) : before.has(key(u, d, b)) ? ("same" as const) : ("new" as const) }))
        .sort((x, y) => order[x.state] - order[y.state] || (x.name ?? "").localeCompare(y.name ?? ""));
      return people.length ? [{ date, batch, people }] : [];
    }),
  );
}

/** Cases each student has done so far, offline ones too: the one count (./case-count.ts). */
function casesDone(ctx: MakeCtx): Map<string, number> {
  const ids = new Set([...ctx.b.logs, ...(ctx.b.offline ?? [])].map((r) => r.user_id));
  return new Map([...ids].map((id) => [id, casesSaved(ctx.b, id)]));
}

/** One line for the admin board per day that found no free later day. */
function needsDayText(n: { userId: string; date: string }, names: Map<string, string | null>): string {
  return `${names.get(n.userId) ?? "A student"} needs a day: their ${fmtDay(n.date)} OPD day was taken off and no later day is given yet. Give them one with Move day.`;
}

/**
 * After publish: the schedule repairs itself (owner, 21 Dec 2026). Run after an approved leave,
 * a new day away or stretch, a student taken off the OPD list or out of the cohort (all of them
 * mark the OPD inputs changed: ./engine/guard.ts markOpdDirty), and by the clinic cron as a safety
 * pass. Only for the newest published round in round mode (automatic planning off). Each moved
 * visit goes to the nearest later free day (round-plan.ts repairPlan), is written to the live days,
 * logged in the OPD history and told to the student by notice and email. Days with no free later
 * day show on the admin board as "needs a day". Never throws.
 */
export async function repairPublished(db: Db, cohortId: string, actor: string | null, now: number): Promise<{ moved: number; dropped: number; needsDay: number; trimmed: number }> {
  const none = { moved: 0, dropped: 0, needsDay: 0, trimmed: 0 };
  try {
    // An Approve or Take back of this batch finishes first, so it remembers its own change whole (./schedule-lock.ts).
    return await withDaysLock(db, cohortId, () => repairIn(db, cohortId, actor, now));
  } catch (e) {
    console.warn("opd repair stopped:", e instanceof Error ? e.message : e);
    return none;
  }
}

async function repairIn(db: Db, cohortId: string, actor: string | null, now: number): Promise<{ moved: number; dropped: number; needsDay: number; trimmed: number }> {
  const none = { moved: 0, dropped: 0, needsDay: 0, trimmed: 0 };
  try {
    const rounds = await loadRounds(db, cohortId);
    const r = rounds ? publishedRound(rounds) : null;
    if (!r?.plan) return none;
    if (await engineOn(db, cohortId)) return none;
    const ctx = await ctxFor(db, r, now);
    const kept = new Set((ctx.b.assignments as AssignmentPlus[]).filter((a) => ctx.logged.has(a.id)).map((a) => `${a.user_id}|${a.date}`));
    const res = repairPlan(r.plan, ctx.input, ctx.window.from, kept, casesDone(ctx));
    if (!res.changed) return { ...none, needsDay: r.plan.needsDay?.length ?? 0 };
    // The plan first (claimed by the edits counter: two repairs at once never both write), then the live days.
    await savePlan(db, r, res.plan, now);
    const rowByKey = new Map(res.plan.teams.filter((t) => t.teamId).map((t) => [t.key, t.teamId!]));
    if (res.dropped.length) {
      for (const part of chunk(res.dropped)) {
        must(await db.from("clinic_teams").update({ lead_id: null }).eq("cohort_id", cohortId).in("lead_id", part), null);
        must(await db.from("clinic_team_members").delete().eq("cohort_id", cohortId).in("user_id", part), null);
      }
    }
    const users = new Set([...res.moves.map((m) => m.userId), ...res.dropped, ...res.trimmed.map((t) => t.userId)]);
    if (users.size) await writeDays(db, ctx, res.plan, users, rowByKey, actor, now);
    await logMoves(db, cohortId, res.moves, res.dropped, res.trimmed, actor, now);
    // Before the schedule notice went out (held for Undo) nobody is told: that notice reads the repaired plan.
    if (r.notified_at) await tellMoves(r, res.moves, res.dropped, res.trimmed, timesOf(ctx.b.settings), actor, now);
    if (r.notified_at && ctx.input.askPartners) await askPartners(db, cohortId, res.moves, res.plan, ctx.input.together, now);
    return { moved: res.moves.filter((m) => m.to).length, dropped: res.dropped.length, needsDay: res.plan.needsDay?.length ?? 0, trimmed: res.trimmed.length };
  } catch (e) {
    console.warn("opd repair stopped:", e instanceof Error ? e.message : e);
    return none;
  }
}

/** History rows (the admin's OPD history): "Planned automatically: moved ... to ...". Already told here, so the other senders skip them. */
async function logMoves(db: Db, cohortId: string, moves: readonly RepairMove[], dropped: readonly string[], trimmed: readonly RepairTrim[], actor: string | null, now: number): Promise<void> {
  const stamp = iso(now);
  const rows = [
    ...moves.map((m) => ({
      cohort_id: cohortId,
      user_id: m.userId,
      entity: "assignment",
      action: m.to ? "moved" : "removed",
      auto: true,
      actor,
      from_date: m.from,
      from_batch: m.batch,
      to_date: m.to,
      to_batch: m.to ? m.batch : null,
      reason: m.to ? `Leave or a day away on ${fmtDay(m.from)}. Moved to the next free day${m.guest ? ", with another team" : ""}.` : `Leave or a day away on ${fmtDay(m.from)}. No free later day: needs a day.`,
      facts: {},
      notified_at: stamp,
      emailed_at: stamp,
      email_key: "none",
    })),
    ...trimmed.map((t) => ({ cohort_id: cohortId, user_id: t.userId, entity: "assignment", action: "removed", auto: true, actor, from_date: t.date, from_batch: t.batch, to_date: null, to_batch: null, reason: "Cases done: this day is no longer needed.", facts: {}, notified_at: stamp, emailed_at: stamp, email_key: "none" })),
    ...dropped.map((u) => ({ cohort_id: cohortId, user_id: u, entity: "student", action: "out_of_schedule", auto: true, actor, reason: "Off the OPD list: out of the schedule.", facts: {}, notified_at: stamp, emailed_at: stamp, email_key: "none" })),
  ];
  if (!rows.length) return;
  const res = await db.from("clinic_opd_events").insert(rows);
  if (res.error) console.warn("opd repair history not saved:", res.error.code, res.error.message);
}

async function tellMoves(r: RoundRow, moves: readonly RepairMove[], dropped: readonly string[], trimmed: readonly RepairTrim[], times: ClinicBatchTimes, actor: string | null, now: number): Promise<void> {
  const at = (b: ClinicBatch) => `${clockWords(times[b].start)} to ${clockWords(times[b].end)}`;
  for (const m of moves) {
    const text = m.to ? `Your OPD day moved from ${fmtDay(m.from)} to ${fmtDay(m.to)}, ${at(m.batch)}${m.guest ? ", with another team that day" : ""}.` : `Your OPD day on ${fmtDay(m.from)} is off. There is no free day left yet; the admin will give you a new one.`;
    await opdNotice({ userId: m.userId, title: "Your OPD day moved", text, sentBy: actor, key: `opd-move:${r.id}:${m.userId}:${m.from}:${m.to ?? "none"}` });
  }
  const cutBy = new Map<string, string[]>();
  for (const t of trimmed) cutBy.set(t.userId, [...(cutBy.get(t.userId) ?? []), t.date]);
  for (const [u, dates] of cutBy) {
    const list = dates.sort().map(fmtDay).join(", ");
    await opdNotice({ userId: u, title: "Fewer OPD days for you", text: `You have logged the cases you need, so ${dates.length === 1 ? "this OPD day is" : "these OPD days are"} off: ${list}.`, sentBy: actor, key: `opd-cut:${r.id}:${u}:${dates.join(",")}` });
  }
  for (const u of dropped) await opdNotice({ userId: u, title: "Your OPD days changed", text: "You are out of the OPD schedule for now. Ask the admin if this is a mistake.", sentBy: actor, key: `opd-out:${r.id}:${u}:${localDate(now)}` });
}

/** Replacement dates for one of a student's dates (the change request queue). Empty outside round mode. */
export async function makeupFor(db: Db, cohortId: string, userId: string, date: string, now: number): Promise<ClinicMakeupOption[]> {
  const rounds = await loadRounds(db, cohortId);
  const cur = rounds ? publishedRound(rounds) : null;
  if (!cur || !cur.plan) return [];
  const ctx = await ctxFor(db, cur, now);
  const names = new Map(cur.plan.teams.map((t) => [t.key, t.name]));
  return makeupOptions(cur.plan, ctx.input, userId, date).map((o) => ({ ...o, teamName: names.get(o.teamKey) ?? null }));
}

/**
 * One free day to offer each of these students in place of the day they lost (the same choice as
 * makeupFor). Nothing is saved. Each seat is offered once, and travel partners who lost the same day
 * get the same new one when it fits them all. Empty outside round mode.
 */
export async function suggestDays(db: Db, cohortId: string, lost: readonly { userId: string; date: string }[], now: number): Promise<Map<string, { date: string; batch: ClinicBatch }>> {
  const out = new Map<string, { date: string; batch: ClinicBatch }>();
  if (!lost.length || (await engineOn(db, cohortId))) return out;
  const cur = publishedRound((await loadRounds(db, cohortId)) ?? []);
  if (!cur?.plan) return out;
  const ctx = await ctxFor(db, cur, now);
  const plan: RoundPlan = { ...cur.plan, visits: [...cur.plan.visits] };
  const options = (u: string, date: string) => makeupOptions(plan, ctx.input, u, date);
  for (const l of lost) {
    if (out.has(l.userId)) continue;
    const group = (ctx.input.together ?? []).find((g) => g.includes(l.userId)) ?? [];
    const mates = lost.filter((x) => x.userId !== l.userId && x.date === l.date && group.includes(x.userId) && !out.has(x.userId)).map((x) => x.userId);
    const mine = options(l.userId, l.date);
    const theirs = mates.map((u) => new Set(options(u, l.date).map((o) => `${o.date}|${o.batch}`)));
    const shared = mates.length ? mine.find((o) => o.freeSeats > mates.length && theirs.every((s) => s.has(`${o.date}|${o.batch}`))) : undefined;
    const pick = shared ?? mine[0];
    if (!pick) continue;
    for (const u of shared ? [l.userId, ...mates] : [l.userId]) {
      out.set(u, { date: pick.date, batch: pick.batch });
      plan.visits.push({ userId: u, date: pick.date, batch: pick.batch, teamKey: pick.teamKey, guest: false });
    }
  }
  return out;
}

/** For ./change-requests.ts and ./place-by-hand.ts: the round, its context and the live-edit path, without a second load. */
export const internals = { loadRound, ctxFor, writeDays, savePlan, tellChanged, syncOpdSessions, casesDone, liveEdit };
export type { AssignmentPlus, MakeCtx };
