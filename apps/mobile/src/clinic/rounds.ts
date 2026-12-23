import { useQuery } from "@tanstack/react-query";

import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { api } from "@/auth";
import { arr, bool, num, obj, str, strOr } from "@/admin/safe";
import { clinicKeys, cohortStore } from "./api";
import { dateLabel, inIndia, phoneAbroad } from "./logic";
import { clock12, DEFAULT_TIMES, readRequest, readTimes, timesLine, WEEKDAY_SHORT } from "./teams";

/**
 * OPD preference rounds (docs/app/API_CONTRACT_CLINIC.md, "OPD preference
 * rounds"): students say morning or evening, the days that suit them and the
 * dates they cannot come; the admin opens the round, picks leads, makes the
 * schedule, previews, publishes and answers change requests. Every answer goes
 * through the readers below. An older server (404) or a missing database step
 * reads as `ready: false`, and then nothing new shows anywhere.
 */

type Raw = Record<string, unknown>;
const enc = encodeURIComponent;
const BATCHES = ["morning", "evening"] as const;
const PREFS = ["morning", "evening", "either"] as const;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const batchOr = (v: unknown): W.ClinicBatch | null => (BATCHES.includes(v as W.ClinicBatch) ? (v as W.ClinicBatch) : null);
const prefOr = (v: unknown): W.ClinicTimePref | null => (PREFS.includes(v as W.ClinicTimePref) ? (v as W.ClinicTimePref) : null);
const dates = (v: unknown): string[] => arr<unknown>(v).filter((x): x is string => typeof x === "string" && DATE.test(x));
const weekdays = (v: unknown): number[] => [...new Set(arr<unknown>(v).map((x) => num(x, -1)).filter((x) => Number.isInteger(x) && x >= 0 && x <= 6))].sort((a, b) => a - b);
const strs = (v: unknown): string[] => arr<unknown>(v).map((x) => str(x)).filter(Boolean);

/* ------------------------------------------------------------ readers */

const STUDENT_STATUS = ["open", "closed", "published"] as const;
const CHANGE_KINDS = ["date", "batch", "other"] as const;

function readPerson(v: unknown): W.ClinicTeamPerson {
  const m = obj(v);
  return { userId: str(m.userId), name: strOr(m.name), lead: bool(m.lead) };
}

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const sideOf = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : null);
/** Different numbers for some dates, as the server sent them (bad rows dropped). */
export function seatChangesOf(raw: unknown[]): W.ClinicSeatChange[] {
  return raw
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
    .filter((x) => typeof x.from === "string" && DAY_RE.test(x.from) && typeof x.to === "string" && DAY_RE.test(x.to))
    .map((x) => ({ from: x.from as string, to: x.to as string, morning: sideOf(x.morning), evening: sideOf(x.evening) }));
}

export function readChange(v: unknown): W.ClinicChangeRequest | null {
  const base = readRequest(v);
  if (!base) return null;
  const r = obj(v);
  return { ...base, kind: CHANGE_KINDS.includes(r.kind as W.ClinicChangeKind) ? (r.kind as W.ClinicChangeKind) : "other", fromDate: DATE.test(str(r.fromDate)) ? str(r.fromDate) : null, toBatch: batchOr(r.toBatch) };
}

export function readMyRound(v: unknown): W.ClinicMyRound {
  const d = obj(v);
  const r = d.round && typeof d.round === "object" ? obj(d.round) : null;
  const status = r && STUDENT_STATUS.includes(r.status as W.ClinicRoundStatus) ? (r.status as W.ClinicRoundStatus) : null;
  const p = d.pref && typeof d.pref === "object" ? obj(d.pref) : null;
  const pref = p ? prefOr(p.timePref) : null;
  const s = d.schedule && typeof d.schedule === "object" ? obj(d.schedule) : null;
  const t = s?.team && typeof s.team === "object" ? obj(s.team) : null;
  const lead = t?.lead && typeof t.lead === "object" ? obj(t.lead) : null;
  const ready = bool(d.ready);
  // Invite list and save once (absent on older servers: everyone is invited and nothing locks).
  const invited = "invited" in d ? bool(d.invited, true) : undefined;
  const locked = "locked" in d ? bool(d.locked) : undefined;
  const out = invited === false;
  return {
    v: 1,
    ready,
    cohortId: strOr(d.cohortId),
    ...(invited !== undefined ? { invited } : {}),
    ...(locked !== undefined ? { locked } : {}),
    round:
      ready && !out && r && status && str(r.id)
        ? {
            id: str(r.id),
            status,
            closesAt: str(r.closesAt),
            startDate: str(r.startDate),
            endDate: str(r.endDate),
            weekdays: weekdays(r.weekdays),
            openDates: dates(r.openDates),
            maxUnavailable: Math.max(0, num(r.maxUnavailable, 8)),
            minWeekdays: Math.max(0, num(r.minWeekdays, 0)),
            times: readTimes(r.times),
          }
        : null,
    pref: !out && p && pref ? { timePref: pref, weekdays: weekdays(p.weekdays), unavailable: dates(p.unavailable), submittedAt: str(p.submittedAt), updatedAt: str(p.updatedAt) } : null,
    canEdit: bool(d.canEdit) && !out && locked !== true,
    schedule: s
      ? {
          team:
            t && str(t.id)
              ? {
                  id: str(t.id),
                  name: str(t.name, "Team"),
                  batch: batchOr(t.batch) ?? "morning",
                  lead: lead && str(lead.userId) ? { userId: str(lead.userId), name: strOr(lead.name) } : null,
                  members: arr<Raw>(t.members).map(readPerson).filter((m) => m.userId),
                  chatLink: strOr(t.chatLink)?.startsWith("https://") ? str(t.chatLink) : null,
                  iAmLead: bool(t.iAmLead),
                  ...(bool(t.iAmLead)
                    ? {
                        memberDays: arr<Raw>(t.memberDays)
                          .map((m) => ({ userId: str(m.userId), name: strOr(m.name), days: arr<Raw>(m.days).filter((x) => DATE.test(str(x.date))).map((x) => ({ date: str(x.date), batch: batchOr(x.batch) ?? "morning" })).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)) }))
                          .filter((m) => m.userId),
                      }
                    : {}),
                }
              : null,
          days: arr<Raw>(s.days)
            .filter((x) => DATE.test(str(x.date)))
            .map((x) => ({ assignmentId: str(x.assignmentId), date: str(x.date), batch: batchOr(x.batch) ?? "morning", start: str(x.start), end: str(x.end), withTeam: strOr(x.withTeam), teamMateNames: arr<unknown>(x.teamMateNames).map((n) => str(n)).filter(Boolean) }))
            .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)),
          gotTimePref: typeof s.gotTimePref === "boolean" ? s.gotTimePref : null,
          note: strOr(s.note),
        }
      : null,
    change: readChange(d.change),
    canAskChange: bool(d.canAskChange),
  };
}

const ADMIN_STATUS = ["collecting", "closed", "draft", "publishing", "published", "cancelled"] as const;
const adminStatus = (v: unknown): W.ClinicRoundAdminStatus => (ADMIN_STATUS.includes(v as W.ClinicRoundAdminStatus) ? (v as W.ClinicRoundAdminStatus) : "closed");
const SOURCES = ["form", "old", "none"] as const;

export function readRoundAdmin(v: unknown): W.ClinicRoundAdmin {
  const d = obj(v);
  const r = d.round && typeof d.round === "object" ? obj(d.round) : null;
  const a = obj(d.answered);
  const c = obj(d.counts);
  const l = obj(d.leads);
  const sug = obj(l.suggested);
  const picked = obj(l.picked);
  const def = obj(d.defaults);
  const ready = bool(d.ready);
  return {
    v: 1,
    ready,
    cohortId: strOr(d.cohortId),
    canWrite: bool(d.canWrite),
    mode: d.mode === "round" ? "round" : "rotation",
    times: readTimes(d.times),
    round:
      ready && r && str(r.id)
        ? {
            id: str(r.id),
            status: adminStatus(r.status),
            closesAt: str(r.closesAt),
            startDate: str(r.startDate),
            endDate: str(r.endDate),
            maxUnavailable: num(r.maxUnavailable, 8),
            leadIds: strs(r.leadIds),
            edits: num(r.edits),
            madeAt: strOr(r.madeAt),
            publishedAt: strOr(r.publishedAt),
            open: bool(r.open),
          }
        : null,
    answered: { count: num(a.count), total: num(a.total) },
    counts: { morning: num(c.morning), evening: num(c.evening), either: num(c.either), none: num(c.none) },
    people: arr<Raw>(d.people)
      .filter((p) => str(p.userId))
      .map((p) => ({
        userId: str(p.userId),
        name: strOr(p.name),
        roll: strOr(p.roll),
        answered: bool(p.answered),
        timePref: prefOr(p.timePref),
        weekdays: weekdays(p.weekdays),
        away: num(p.away),
        awayDates: dates(p.awayDates),
        submittedAt: strOr(p.submittedAt),
        filledByAdmin: bool(p.filledByAdmin),
        lead: bool(p.lead),
        source: SOURCES.includes(p.source as "form") ? (p.source as "form" | "old" | "none") : "none",
        inSchedule: bool(p.inSchedule),
        ...("taking" in p ? { taking: bool(p.taking, true) } : {}),
        ...("invited" in p ? { invited: bool(p.invited, true) } : {}),
        ...("locked" in p ? { locked: bool(p.locked) } : {}),
        ...("email" in p ? { email: strOr(p.email) } : {}),
      })),
    leads: { suggested: { morning: num(sug.morning), evening: num(sug.evening), total: num(sug.total) }, needed: num(l.needed), picked: { morning: num(picked.morning), evening: num(picked.evening), either: num(picked.either) } },
    defaults: { startDate: strOr(def.startDate), endDate: strOr(def.endDate), weekdays: weekdays(def.weekdays), seatsPerSession: num(def.seatsPerSession, 7), caseTarget: num(def.caseTarget, 7), casesPerVisit: num(def.casesPerVisit, 2), ...(Array.isArray(def.seatChanges) ? { seatChanges: seatChangesOf(def.seatChanges) } : {}), ...(typeof def.oneTeam === "boolean" ? { oneTeam: def.oneTeam } : {}) },
    liveTeams: num(d.liveTeams),
    history: arr<Raw>(d.history)
      .filter((h) => str(h.id))
      .map((h) => ({ id: str(h.id), startDate: str(h.startDate), endDate: str(h.endDate), publishedAt: strOr(h.publishedAt) })),
    ...(d.invite && typeof d.invite === "object" ? { invite: readInvite(obj(d.invite)) } : {}),
    ...(d.inviteResult && typeof d.inviteResult === "object" ? { inviteResult: readInviteResult(d.inviteResult) } : {}),
    ...("inviteCopied" in d ? { inviteCopied: Math.max(0, num(d.inviteCopied)) } : {}),
  };
}

function readInvite(x: Raw): NonNullable<W.ClinicRoundAdmin["invite"]> {
  const mode = x.mode === "list" || x.mode === "everyone" ? x.mode : undefined;
  // `kept` (round 15 app): everyone mode, invite rows kept from the earlier list.
  const kept = mode === "everyone" ? Math.max(0, Math.floor(num(x.kept))) : 0;
  return { on: bool(x.on), count: Math.max(0, num(x.count)), ...(mode ? { mode } : {}), ...(kept ? { kept } : {}) };
}

/**
 * Only invited students see the form: "list" mode (an empty list then means
 * nobody). A server without `mode` reads a list with anyone as list mode and
 * an empty one as everyone.
 */
export function inviteListMode(invite: W.ClinicRoundAdmin["invite"]): boolean {
  if (!invite) return false;
  return invite.mode ? invite.mode === "list" : invite.on;
}
/** Every student in the cohort sees the form (and the admin is warned while answers are open). */
export function inviteEveryone(invite: W.ClinicRoundAdmin["invite"]): boolean {
  return !!invite && !inviteListMode(invite);
}

function readInviteResult(v: unknown): NonNullable<W.ClinicRoundAdmin["inviteResult"]> {
  const x = obj(v);
  return { added: Math.max(0, num(x.added)), already: Math.max(0, num(x.already)), notFound: strs(x.notFound), notInCohort: strs(x.notInCohort) };
}

const REASONS: W.ClinicPlanReason[] = ["time_full", "no_answer", "guest_day", "short", "joined_late", "moved_by_hand"];
const sizesOf = (v: unknown): { teams: number; min: number; max: number } => {
  const x = obj(v);
  return { teams: num(x.teams), min: num(x.min), max: num(x.max) };
};

export function readStats(v: unknown): W.ClinicPlanStats | null {
  if (!v || typeof v !== "object") return null;
  const s = obj(v);
  const t = obj(s.time);
  const dd = obj(s.days);
  const cs = obj(s.cases);
  const sz = obj(s.sizes);
  return {
    time: { asked: num(t.asked), got: num(t.got) },
    days: { visits: num(dd.visits), onTicked: num(dd.onTicked), all: num(dd.all), most: num(dd.most), none: num(dd.none) },
    awayClashes: num(s.awayClashes),
    cases: { visits: num(cs.visits), min: num(cs.min), max: num(cs.max), below: strs(cs.below) },
    sizes: { morning: sizesOf(sz.morning), evening: sizesOf(sz.evening) },
    noAnswer: num(s.noAnswer),
    guests: num(s.guests),
  };
}

function readRegive(r: Raw): NonNullable<W.ClinicRoundPreview["regive"]> {
  const state = (v: unknown) => (v === "new" || v === "off" ? v : "same");
  return {
    changed: bool(r.changed),
    notified: num(r.notified),
    ...(Array.isArray(r.soon) ? { soon: arr<Raw>(r.soon).map((d) => ({ date: str(d.date), batch: batchOr(d.batch) ?? "morning", people: arr<Raw>(d.people).map((p) => ({ userId: str(p.userId), name: strOr(p.name), phone: strOr(p.phone), state: state(p.state) })) })) } : {}),
    ...(Array.isArray(r.short) ? { short: arr<Raw>(r.short).map((p) => ({ userId: str(p.userId), name: strOr(p.name), missing: num(p.missing) })) } : {}),
  };
}
const readSizes = (v: unknown): Record<number, number> => Object.fromEntries(Object.entries(obj(v)).filter(([k]) => /^\d+$/.test(k)).map(([k, n]) => [Number(k), num(n)]));
const readRule = (r: Raw): NonNullable<W.ClinicRoundPreview["rule"]> => ({ oneTeam: bool(r.oneTeam), sessions: num(r.sessions), mixed: num(r.mixed), sizes: { morning: readSizes(obj(r.sizes).morning), evening: readSizes(obj(r.sizes).evening) } });

/** What "Give days again" did, from the server's answer (the website's words). */
export function regiveLine(r: W.ClinicRoundPreview["regive"], tell: boolean): string {
  if (r && !r.changed && !r.notified) return "The days came out the same, so nobody was told.";
  return (r ? r.notified > 0 : tell) ? "Days given again. Each student is told once." : "Days given again. Nobody was told.";
}

/** Students who usually come to a session, and the most that ever may (the server's src/lib/clinic/one-team.ts). */
export const ONE_TEAM = { usual: 3, most: 4 } as const;
export const ONE_TEAM_LINE = `Travel partners always come together. 2 or ${ONE_TEAM.usual} students of one team come each time, a 4th only when the dates need it.`;
/** What "Start next period" does (the website's words). */
export const NEXT_PERIOD = { label: "Start next period", what: "This schedule stays live. Next, choose the new dates and whether to ask students again or use their last answers." } as const;

/** How the sessions came out: one team in each, and the sessions by size. Null on an older server or with no days. */
export function ruleLine(rule: W.ClinicRoundPreview["rule"]): { text: string; sub: string } | null {
  if (!rule?.sessions) return null;
  const count = new Map<number, number>();
  for (const b of ["morning", "evening"] as const) for (const [n, k] of Object.entries(rule.sizes[b])) count.set(Number(n), (count.get(Number(n)) ?? 0) + k);
  const sub = `${[...count].sort((a, b) => b[1] - a[1]).map(([n, k]) => `${plural(n, "student", "students")} on ${plural(k, "session", "sessions")}`).join(", ")}.`;
  return { text: rule.mixed ? `Teams: ${plural(rule.mixed, "session has", "sessions have")} more than one team, ${rule.sessions - rule.mixed} have one.` : "Teams: one team in every session.", sub };
}

export function readPreview(v: unknown): W.ClinicRoundPreview {
  const d = obj(v);
  const room = d.room && typeof d.room === "object" ? obj(d.room) : null;
  const one = (x: unknown) => ({ need: num(obj(x).need), have: num(obj(x).have) });
  return {
    v: 1,
    roundId: str(d.roundId),
    status: adminStatus(d.status),
    made: bool(d.made, Array.isArray(d.teams) && d.teams.length > 0),
    seed: d.seed === null || d.seed === undefined ? null : num(d.seed),
    edits: num(d.edits),
    visitsEach: num(d.visitsEach),
    teams: arr<Raw>(d.teams)
      .filter((t) => str(t.key))
      .map((t) => ({
        key: str(t.key),
        teamId: strOr(t.teamId),
        name: str(t.name, "Team"),
        batch: batchOr(t.batch) ?? "morning",
        leadId: strOr(t.leadId),
        leadName: strOr(t.leadName),
        members: arr<Raw>(t.members)
          .filter((m) => str(m.userId))
          .map((m) => ({ userId: str(m.userId), name: strOr(m.name), lead: bool(m.lead), locked: bool(m.locked), gotTime: typeof m.gotTime === "boolean" ? m.gotTime : null, onTickedDay: num(m.onTickedDay), visits: num(m.visits), reasons: arr<unknown>(m.reasons).filter((x): x is W.ClinicPlanReason => REASONS.includes(x as W.ClinicPlanReason)) })),
        days: dates(t.days),
      })),
    days: arr<Raw>(d.days)
      .filter((x) => DATE.test(str(x.date)))
      .map((x) => ({ date: str(x.date), weekday: num(x.weekday), batch: batchOr(x.batch) ?? "morning", seats: num(x.seats), used: num(x.used), teams: strs(x.teams), guests: strs(x.guests) })),
    stats: readStats(d.stats),
    room: room ? { morning: one(room.morning), evening: one(room.evening) } : null,
    problems: arr<Raw>(d.problems)
      .filter((p) => str(p.text))
      .map((p) => ({ code: str(p.code), hard: bool(p.hard), userId: strOr(p.userId) ?? undefined, date: strOr(p.date) ?? undefined, text: str(p.text) })),
    stale: strs(d.stale),
    noSession: dates(d.noSession),
    handLeads: num(d.handLeads),
    ...(d.regive && typeof d.regive === "object" ? { regive: readRegive(obj(d.regive)) } : {}),
    ...(d.rule && typeof d.rule === "object" ? { rule: readRule(obj(d.rule)) } : {}),
    ...(str(d.told) ? { told: str(d.told) } : {}),
    notInSchedule: arr<Raw>(d.notInSchedule)
      .filter((p) => str(p.userId))
      .map((p) => ({ userId: str(p.userId), name: strOr(p.name) })),
  };
}

export function readPublish(v: unknown): W.ClinicRoundPublishResult {
  const d = obj(v);
  return { published: num(d.published), removed: num(d.removed), notified: num(d.notified), teams: num(d.teams), archived: num(d.archived), already: bool(d.already), ...(typeof d.undoUntil === "string" ? { undoUntil: d.undoUntil } : {}) };
}

export type ChangeRow = W.ClinicDayRequestQueue["requests"][number] & { kind: "weekday" | W.ClinicChangeKind; fromDate: string | null; toBatch: W.ClinicBatch | null; replacements: W.ClinicMakeupOption[] };
export type ChangeQueue = { ready: boolean; requests: ChangeRow[] };

export function readChangeQueue(v: unknown): ChangeQueue {
  const d = obj(v);
  return {
    ready: bool(d.ready),
    requests: arr<Raw>(d.requests).flatMap((r) => {
      const base = readRequest(r);
      if (!base) return [];
      const kind = r.kind === "date" || r.kind === "batch" || r.kind === "other" ? r.kind : "weekday";
      return [
        {
          ...base,
          userId: str(r.userId),
          name: strOr(r.name),
          roll: strOr(r.roll),
          batch: batchOr(r.batch),
          teamName: strOr(r.teamName),
          warning: strOr(r.warning),
          kind,
          fromDate: DATE.test(str(r.fromDate)) ? str(r.fromDate) : null,
          toBatch: batchOr(r.toBatch),
          replacements: arr<Raw>(r.replacements)
            .filter((o) => DATE.test(str(o.date)))
            .map((o) => ({ date: str(o.date), batch: batchOr(o.batch) ?? "morning", teamKey: str(o.teamKey), teamName: strOr(o.teamName), freeSeats: num(o.freeSeats), ticked: bool(o.ticked) })),
        },
      ];
    }),
  };
}

/* -------------------------------------------------------------- words */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const IST_MS = 330 * 60_000;

/** An ISO instant as India's "Sun 20 Dec, 9 pm" ("India time" added on a phone abroad). */
export function closeLine(iso: string, at = Date.now()): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "";
  const d = new Date(t + IST_MS);
  const hm = `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
  const line = `${WEEKDAY_SHORT[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}, ${clock12(hm)}`;
  return phoneAbroad(at) ? inIndia(line, at) : line;
}

/** "4 Jan" for a date. */
export function dayMonth(date: string): string {
  const [, m = 1, d = 1] = date.split("-").map(Number);
  return `${d} ${MONTHS[m - 1] ?? ""}`;
}

/** "Morning, 11 am to 2 pm" / "Either is fine". */
export function timePrefLabel(p: W.ClinicTimePref, times: W.ClinicBatchTimes = DEFAULT_TIMES): string {
  return p === "either" ? "Either is fine" : `${p === "morning" ? "Morning" : "Evening"}, ${timesLine(times, p)}`;
}

/** "Morning. Mon, Wed, Fri. Away on 3 Jan, 9 Jan." */
export function prefSummary(p: Pick<NonNullable<W.ClinicMyRound["pref"]>, "timePref" | "weekdays" | "unavailable">): string {
  const parts = [p.timePref === "either" ? "Morning or evening" : p.timePref === "morning" ? "Morning" : "Evening"];
  if (p.weekdays.length) parts.push(p.weekdays.map((w) => WEEKDAY_SHORT[w]).join(", "));
  if (p.unavailable.length) parts.push(`Away on ${[...p.unavailable].sort().map(dayMonth).join(", ")}`);
  return `${parts.join(". ")}.`;
}

/** "Tue 5 Jan, 11 am to 2 pm" (with "India time" on a phone abroad). */
export function roundDayLine(d: { date: string; start: string | null; end: string | null; batch: W.ClinicBatch }, times: W.ClinicBatchTimes = DEFAULT_TIMES): string {
  const start = d.start || times[d.batch].start;
  const end = d.end || times[d.batch].end;
  return `${dateLabel(d.date)}, ${inIndia(`${clock12(start)} to ${clock12(end)}`)}`;
}

/** "Team Cortex. Morning, 11 am to 2 pm." */
export function myOpdLine(team: { name: string; batch: W.ClinicBatch }, times: W.ClinicBatchTimes): string {
  return `${team.name}. ${team.batch === "morning" ? "Morning" : "Evening"}, ${inIndia(timesLine(times, team.batch))}.`;
}

/** Plain student lines, from the plan (section A). */
export const PREF_WORDS = {
  heading: "My OPD preference",
  intro: "Tell us what suits you. We try to give everyone what they ask for. This is a preference, not a confirmed slot.",
  time: "Morning or evening",
  days: "Days that suit you",
  daysHelp: "Tick every day that works for you. The more you tick, the easier it is to give you one of them.",
  away: "Dates you cannot come",
  awayHelp: "You will not be given OPD on these dates.",
  atLimit: "That is the most dates you can mark. Remove some to add others, or ask the admin.",
  save: "Save my preference",
  saving: "Saving",
  tooFew: (min: number) => (min >= 2 ? "Tick at least two days." : "Tick at least one day."),
  closedWhileEditing: "Preferences are closed now. Your last saved answer is kept.",
  closedFilled: "Preferences are closed. Your OPD days show here once the schedule is ready.",
  closedEmpty: "You did not send a preference. You will be placed where there is room.",
  // Students never see a closing date for answers (owner, 20 Dec 2026).
  saved: () => "Saved. You can change it for now.",
  /** Save once: the confirm before the one save. */
  confirmTitle: "Save your preference?",
  confirmLine: "You cannot change it later. Only the admin can.",
  confirmYes: "Save",
  confirmNo: "Go back",
  /** Saved and locked. */
  locked: "Your preference is saved. Only the admin can change it now.",
  /** The admin let this student change it once more. */
  onceMore: () => "You can change it once more.",
} as const;

/** The popup on opening the app (plan 13b, item 3). */
export const POPUP_WORDS = {
  title: "Fill your OPD preference",
  line: "Tell us what suits you for OPD. Save it once; only the admin can change it after.",
  until: () => "Morning or evening, and days you cannot come",
  fill: "Fill now",
  later: "Later",
} as const;

/**
 * Whether the popup may show: the today answer says a preference is due and
 * not filled (sent only to invited students while open), the closing time is
 * still ahead, and the round answer (when there is one in hand) does not say
 * otherwise (not invited, locked, saved, or no open round). An older server
 * sends no `prefDue`, so nothing shows.
 */
export function popupDue(due: { closesAt: string; filled: boolean } | null | undefined, round: W.ClinicMyRound | undefined, at = Date.now()): boolean {
  if (!due || due.filled || !due.closesAt) return false;
  const t = Date.parse(due.closesAt);
  if (!Number.isFinite(t) || t <= at) return false;
  if (round) {
    if (!round.ready || round.invited === false || round.locked === true || round.pref) return false;
    if (round.round && (round.round.status !== "open" || !round.canEdit)) return false;
  }
  return true;
}

/** The Home or Clinic card for the round, or null (nothing new to show). */
export function prefCard(due: { closesAt: string; filled: boolean } | null | undefined): { title: string; meta: string } | null {
  if (!due || !due.closesAt) return null;
  return due.filled ? { title: "Your OPD preference is saved", meta: "Only the admin can change it now" } : { title: "Fill your OPD preference", meta: "Morning or evening, and days you cannot come" };
}

/** "Next OPD: Tue 5 Jan, 11 am to 2 pm" with the team as the second line. */
export function nextOpdCard(n: { date: string; batch: W.ClinicBatch; start: string | null; end: string | null; teamName: string | null } | null | undefined): { title: string; meta: string | undefined } | null {
  if (!n || !DATE.test(n.date)) return null;
  return { title: `Next OPD: ${roundDayLine(n)}`, meta: n.teamName ?? undefined };
}

/* ---------------------------------------------------- admin words */

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "So far 24 morning, 13 evening, 4 either is fine and 25 not answered. Pick about 11 leads: 6 morning and 5 evening. Teams are kept balanced." */
export function suggestLine(a: Pick<W.ClinicRoundAdmin, "counts" | "leads">): string {
  const c = a.counts;
  const bits = [`${c.morning} morning`, `${c.evening} evening`];
  if (c.either) bits.push(`${c.either} either is fine`);
  if (c.none) bits.push(`${c.none} not answered`);
  const sofar = bits.length > 2 ? `${bits.slice(0, -1).join(", ")} and ${bits[bits.length - 1]}` : bits.join(" and ");
  const s = a.leads.suggested;
  return `So far ${sofar}. Pick about ${plural(s.total, "lead", "leads")}: ${s.morning} morning and ${s.evening} evening. Teams are kept balanced.`;
}

/* Lead check: the same steps as the server's scheduler (src/lib/clinic/round-plan.ts leadEstimate, leadCheckLines). Keep the two in step. */

const cmpStr = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const otherSide = (b: W.ClinicBatch): W.ClinicBatch => (b === "morning" ? "evening" : "morning");

/** The lead check before Make, per time of day. */
export type LeadEstimate = {
  sides: Record<W.ClinicBatch, { students: number; leads: number }>;
  /** Students with no answer yet (placed where there is room, so the numbers will change). */
  unanswered: number;
  /** Students who asked for this time of day but go to the other because it is full. */
  moved: Record<W.ClinicBatch, number>;
  /** Times of day with teams over `max`: how many more leads, and the biggest team if made anyway. */
  over: { batch: W.ClinicBatch; students: number; leads: number; more: number; biggest: number }[];
};

/**
 * What Make will do with these leads, in numbers: the same steps as
 * `makeSchedule` step 1 (leads who said either go where there are more
 * students per lead, students who said either or nothing are spread by lead,
 * a full time of day sends students to the other one). Only students on the
 * OPD list should be passed in.
 */
export function leadEstimate(people: readonly { userId: string; timePref: "morning" | "evening" | "either" | null; answered?: boolean }[], leadIds: readonly string[], max: number): LeadEstimate {
  const limit = Math.max(1, Math.floor(max));
  const byId = new Map(people.map((p) => [p.userId, p]));
  const leads = [...new Set(leadIds)].filter((u) => byId.has(u)).sort(cmpStr);
  const leadSet = new Set(leads);
  const fixed = (u: string): W.ClinicBatch | null => {
    const t = byId.get(u)?.timePref;
    return t === "morning" || t === "evening" ? t : null;
  };
  const L = { morning: 0, evening: 0 };
  const N = { morning: 0, evening: 0 };
  const asked = { morning: 0, evening: 0 };
  const flexLeads: string[] = [];
  for (const l of leads) {
    const b = fixed(l);
    if (!b) flexLeads.push(l);
    else {
      L[b]++;
      N[b]++;
    }
  }
  const demand = { morning: 0, evening: 0 };
  let flexStudents = 0;
  for (const p of byId.values()) {
    if (leadSet.has(p.userId)) continue;
    const b = fixed(p.userId);
    if (b) {
      demand[b]++;
      asked[b]++;
    } else flexStudents++;
  }
  const load = (b: W.ClinicBatch) => (L[b] === 0 ? (demand[b] + N[b] > 0 ? Infinity : -1) : (demand[b] + N[b]) / L[b]);
  for (let i = 0; i < flexLeads.length; i++) {
    const b: W.ClinicBatch = load("evening") > load("morning") || (load("evening") === load("morning") && L.evening < L.morning) ? "evening" : "morning";
    L[b]++;
    N[b]++;
  }
  N.morning += demand.morning;
  N.evening += demand.evening;
  const flexOn = { morning: 0, evening: 0 };
  for (let i = 0; i < flexStudents; i++) {
    const ratio = (b: W.ClinicBatch) => (L[b] > 0 ? (N[b] + 1) / L[b] : Infinity);
    const b: W.ClinicBatch = ratio("evening") < ratio("morning") || (ratio("evening") === ratio("morning") && N.evening < N.morning) ? "evening" : "morning";
    N[b]++;
    flexOn[b]++;
  }
  const moved = { morning: 0, evening: 0 };
  for (const b of BATCHES) {
    const o = otherSide(b);
    // Only a side that has a lead can be "full"; a side with no lead keeps its students.
    while (L[b] > 0 && N[b] > limit * L[b] && N[o] < limit * L[o]) {
      if (flexOn[b] > 0) flexOn[b]--;
      else if (asked[b] > 0) {
        asked[b]--;
        moved[b]++;
      } else break;
      N[b]--;
      N[o]++;
      flexOn[o]++;
    }
  }
  // Made anyway: a time of day with no lead joins the other one, then teams even out across both (as makeSchedule does).
  const big = { ...N };
  for (const b of BATCHES) if (L[b] === 0 && L[otherSide(b)] > 0) {
    big[otherSide(b)] += big[b];
    big[b] = 0;
  }
  for (let guard = 0; guard < 10000 && L.morning && L.evening; guard++) {
    const per = (b: W.ClinicBatch, add = 0) => Math.ceil((big[b] + add) / L[b]);
    const b: W.ClinicBatch = per("morning") >= per("evening") ? "morning" : "evening";
    if (per(b) <= limit || per(otherSide(b), 1) >= per(b)) break;
    big[b]--;
    big[otherSide(b)]++;
  }
  const biggest = Math.max(...BATCHES.map((b) => (L[b] ? Math.ceil(big[b] / L[b]) : 0)));
  const over: LeadEstimate["over"] = [];
  for (const b of BATCHES) if (L[b] > 0 && N[b] > limit * L[b]) over.push({ batch: b, students: N[b], leads: L[b], more: Math.ceil(N[b] / limit) - L[b], biggest });
  const unanswered = people.filter((p) => p.answered === false || (p.answered === undefined && !p.timePref)).length;
  return { sides: { morning: { students: N.morning, leads: L.morning }, evening: { students: N.evening, leads: L.evening } }, unanswered, moved, over };
}

const sideCap = (b: W.ClinicBatch) => (b === "morning" ? "Morning" : "Evening");

/** "Morning: 43 students, 6 leads. Teams of 7 at most need 7 morning leads. Pick 1 more morning lead, or make anyway and some teams get 8." */
export function moreLeadsText(o: { batch: W.ClinicBatch; students: number; leads: number; more: number; biggest: number }, max: number): string {
  const b = o.batch;
  const head = `${sideCap(b)}: ${plural(o.students, "student", "students")}, ${o.leads ? plural(o.leads, "lead", "leads") : "no lead"}. Teams of ${max} at most need ${plural(o.leads + o.more, `${b} lead`, `${b} leads`)}.`;
  const anyway = !o.leads ? `make anyway and they join the ${otherSide(b)} teams` : o.biggest > max ? `make anyway and some teams get ${o.biggest}` : "make anyway and some teams get bigger";
  const more = o.leads ? "more " : "";
  return `${head} Pick ${plural(o.more, `${more}${b} lead`, `${more}${b} leads`)}, or ${anyway}.`;
}

/**
 * The lines under the lead ticks, from `leadEstimate`: students and leads per
 * time of day, what is short (with the numbers), who moves to the other time
 * of day, and how many have not answered.
 */
export function leadCheckLines(e: LeadEstimate, max: number): { text: string; alert: boolean }[] {
  const out: { text: string; alert: boolean }[] = [];
  const s = e.sides;
  const total = s.morning.leads + s.evening.leads;
  const students = s.morning.students + s.evening.students;
  if (!total) out.push({ text: `No leads picked yet. ${plural(students, "student is", "students are")} on the OPD list. Each team is built around one lead.`, alert: false });
  else {
    const part = (b: W.ClinicBatch) => `${sideCap(b)} ${plural(s[b].leads, "lead", "leads")} for ${plural(s[b].students, "student", "students")}`;
    const shown = BATCHES.filter((b) => s[b].leads || s[b].students);
    out.push({ text: `${shown.map(part).join(", ")}.`, alert: false });
    if (e.over.length) for (const o of e.over) out.push({ text: moreLeadsText(o, max), alert: true });
    else out.push({ text: `${plural(total, "team", "teams")} of about ${Math.round(students / total)}.`, alert: false });
    for (const b of BATCHES) {
      const n = e.moved[b];
      if (n) out.push({ text: `${plural(n, "student", "students")} who asked for ${b} will get ${otherSide(b)}, because ${b} teams are full. Pick another ${b} lead to keep them in the ${b}.`, alert: false });
    }
  }
  if (e.unanswered) out.push({ text: `${e.unanswered} ${e.unanswered === 1 ? "has" : "have"} not answered yet, so these numbers will change.`, alert: false });
  return out;
}

/** The lines under the lead ticks, over students on the OPD list only (older servers send no `taking`: everyone counts). */
export function leadsLiveLines(a: Pick<W.ClinicRoundAdmin, "people">, leadIds: readonly string[], max = 999): { text: string; alert: boolean }[] {
  return leadCheckLines(leadEstimate(a.people.filter((p) => p.taking !== false), leadIds, max), max);
}

/** What Make will do with these leads, over students on the OPD list only. */
export function leadEstimateOf(a: Pick<W.ClinicRoundAdmin, "people">, leadIds: readonly string[], max = 999): LeadEstimate {
  return leadEstimate(a.people.filter((p) => p.taking !== false), leadIds, max);
}

/** Each time of day: enough OPD days for its teams, or how short it is and the three ways to fix it. */
export function roomLines(room: W.ClinicRoundPreview["room"], stats: W.ClinicPlanStats | null, visitsEach: number): { text: string; alert: boolean }[] {
  if (!room) return [];
  const out: { text: string; alert: boolean }[] = [];
  if (visitsEach > 0) out.push({ text: `Each team needs ${plural(visitsEach, "OPD day", "OPD days")}.`, alert: false });
  for (const b of BATCHES) {
    const r = room[b];
    const teams = stats?.sizes[b].teams ?? 0;
    if (!teams && !r.need) continue;
    if (r.need > r.have) out.push({ text: `${cap(b)} is short by ${plural(r.need - r.have, "OPD day", "OPD days")}. Add ${b === "evening" ? "an" : "a"} ${b} day of the week, a later end date, or more students in one session.`, alert: true });
    else out.push({ text: `${cap(b)}: ${plural(teams, "team needs", "teams need")} ${r.need} days, your dates have ${r.have}.`, alert: false });
  }
  return out;
}

const sizeWords = (s: { teams: number; min: number; max: number }) => `${plural(s.teams, "team", "teams")} of ${s.min === s.max ? s.min : `${s.min} or ${s.max}`}`;

/** The fairness strip (plan B5), one line each. `casesPerVisit` turns visits into "about N cases". */
export function fairnessLines(p: Pick<W.ClinicRoundPreview, "stats" | "teams">, casesPerVisit: number): { id: string; text: string; sub?: string; alert?: boolean }[] {
  const s = p.stats;
  if (!s) return [];
  const out: { id: string; text: string; sub?: string; alert?: boolean }[] = [];
  out.push({ id: "time", text: `Morning or evening: ${s.time.got} of ${s.time.asked} got what they asked for.` });
  const per100 = s.days.visits ? Math.round((s.days.onTicked / s.days.visits) * 100) : 0;
  out.push({ id: "days", text: `Days: ${per100} of every 100 OPD visits fall on a day the student ticked.`, sub: `${plural(s.days.all, "student has", "students have")} every visit on a ticked day, ${s.days.most} have most, ${s.days.none} have none.` });
  out.push(s.awayClashes ? { id: "away", text: `Dates away: ${plural(s.awayClashes, "visit falls", "visits fall")} on a date the student cannot come. Fix these before you publish.`, alert: true } : { id: "away", text: "Dates away: no student is placed on a date they cannot come." });
  if (s.cases.min === s.cases.max) out.push({ id: "cases", text: `Cases: every student has ${plural(s.cases.max, "visit", "visits")}, about ${s.cases.max * casesPerVisit} cases.` });
  else {
    const members = p.teams.flatMap((t) => t.members);
    const atMax = members.filter((m) => m.visits === s.cases.max).length;
    const below = members.filter((m) => s.cases.below.includes(m.userId)).map((m) => m.name ?? "Student");
    out.push({ id: "cases", text: `${plural(atMax, "student has", "students have")} ${s.cases.max} visits. ${s.cases.below.length} have ${s.cases.min} visits, about ${s.cases.min * casesPerVisit} cases.`, sub: below.length ? below.join(", ") : undefined, alert: true });
  }
  const sz = BATCHES.filter((b) => s.sizes[b].teams).map((b) => `${b} ${sizeWords(s.sizes[b])}`);
  if (sz.length) out.push({ id: "teams", text: `Teams: ${sz.map((x, i) => (i ? cap(x) : x)).join(". ")}.` });
  if (s.noAnswer) out.push({ id: "none", text: `Not answered: ${plural(s.noAnswer, "student", "students")}, placed where there was room.` });
  return out;
}

/** Admin words for the invite list. */
export const INVITE_WORDS = {
  /** Everyone mode with a kept list: what adding students does (same words as the website). */
  kept: (n: number) => `Adding students switches this round back to invite only, together with the ${n} ${n === 1 ? "student" : "students"} on the earlier list.`,
  open: "Invite students by email",
  field: "Emails",
  hint: "One per line, or separated by commas.",
  openField: "Invite students by email (optional)",
  openHint: "Only these students will see the form. Leave it empty to use the last round's list.",
  add: "Add these students",
  count: (n: number) => `Invited ${n}`,
  everyone: "Everyone in the cohort can see this form.",
  noListTitle: "Open for everyone?",
  noList: "No invite list. Every student in this cohort, including online-only students, will see the form. Open anyway?",
  noListYes: "Open anyway",
  noListNo: "Add emails first",
  filterInvited: "Invited",
  filterAll: "Everyone in cohort",
  notInvited: "Not invited",
  remove: "Remove from list",
  removeTitle: (name: string) => `Remove ${name} from the list?`,
  removeLine: "They will not see the form. A saved answer is kept, but they are left out of this round and its schedule.",
  unlock: "Let them change it",
  unlockTitle: (name: string) => `Let ${name} change it?`,
  unlockLine: "They can save their preference once more. Then it locks again.",
  clear: "Clear the list",
  clearTitle: "Clear the list?",
  clearLine: "Everyone in the cohort will see the form again.",
  /** List mode: an empty list means nobody sees the form. */
  nobodyLine: "Nobody will see the form until you invite students.",
  all: "Let every student in the cohort answer",
  allTitle: "Let every student answer?",
  allLine: "Every student in this cohort, including online-only students, will see the form.",
  backToList: "Adding students switches this round back to invite only.",
  copied: (n: number) => `Invite list copied from the last round: ${plural(n, "student", "students")}.`,
} as const;

/** The answer to adding emails, one line each; the emails that did not match are listed under their line. */
export function inviteResultLines(r: NonNullable<W.ClinicRoundAdmin["inviteResult"]>): { id: string; text: string; emails?: string[] }[] {
  const out: { id: string; text: string; emails?: string[] }[] = [{ id: "added", text: `Added ${plural(r.added, "student", "students")}.` }];
  if (r.already) out.push({ id: "already", text: `Already on the list: ${r.already}.` });
  if (r.notFound.length) out.push({ id: "notFound", text: `Not found: ${r.notFound.length}. No account has these emails.`, emails: r.notFound });
  if (r.notInCohort.length) out.push({ id: "notInCohort", text: `Not in this cohort: ${r.notInCohort.length}.`, emails: r.notInCohort });
  return out;
}

export const REASON_WORD: Record<W.ClinicPlanReason, string> = {
  time_full: "Their time of day was full. Answered after the others.",
  no_answer: "Did not answer",
  guest_day: "One day with another team",
  short: "Fewer visits",
  joined_late: "Joined later",
  moved_by_hand: "Moved by hand",
};

export const ADMIN_STATUS_WORD: Record<W.ClinicRoundAdminStatus, string> = {
  collecting: "Taking answers",
  closed: "Answers closed",
  draft: "Schedule made, not published",
  publishing: "Publishing",
  published: "Published",
  cancelled: "Cancelled",
};

/** What a change request asks for, in a few words. */
export function changeAsk(r: { kind: "weekday" | W.ClinicChangeKind; fromDate: string | null; toBatch: W.ClinicBatch | null; weekday?: number }): string {
  if (r.kind === "date") return r.fromDate ? `Cannot come on ${dateLabel(r.fromDate)}` : "Cannot come on one date";
  if (r.kind === "batch") return r.toBatch ? `Move to the ${r.toBatch}` : "Change the time of day";
  if (r.kind === "weekday") return `Every ${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][r.weekday ?? 0]}`;
  return "Something else";
}

/** What swapping two leads on the published schedule does (round 15), said before it is sent. */
export function swapLeadLine(a: { name: string; batch: W.ClinicBatch; leadName: string | null }, b: { name: string; batch: W.ClinicBatch; leadName: string | null }, tell: boolean): string {
  const side = a.batch !== b.batch ? " Each changes time of day with the team." : "";
  return `${a.leadName ?? "The lead"} moves to ${b.name} and ${b.leadName ?? "the other lead"} to ${a.name}, each as lead. Their OPD days from tomorrow follow the new team; days already gone or with cases logged stay.${side}${tell ? " Both teams are told." : " Nobody is told."}`;
}

/* ---------------------------------------------------------- queries */

/** An older server (404), a missing database step (503) or no access (403): nothing new shows. Any other failure (no network) is not an answer. */
const notReady = (e: unknown) => e instanceof ApiFailure && (e.status === 403 || e.status === 404 || e.status === 503 || e.code === "forbidden" || e.code === "not_found" || e.code === "unavailable");

/**
 * Reads that turn only "not there" (404, 503) into `ready: false`. A network
 * failure throws, so the query keeps the last answer it had (and the screens
 * never fall back to the old flow just because the phone is offline).
 */
async function softGet(path: string, query?: Record<string, string | undefined>): Promise<unknown> {
  try {
    return await api.get<unknown>(path, query ? { query } : undefined);
  } catch (e) {
    if (notReady(e)) return { ready: false };
    throw e;
  }
}

export const roundKeys = { mine: [...clinicKeys.all, "round"] as const };
const ak = (part: string, arg = "") => ["admin", "clinic", part, cohortStore.get().id ?? "", arg] as const;
const cq = (extra?: Record<string, string | undefined>) => ({ cohort: cohortStore.get().id ?? undefined, ...extra });

export const roundQo = {
  mine: () => ({ queryKey: roundKeys.mine, queryFn: async () => readMyRound(await softGet("/clinic/opd/round")) }),
  admin: () => ({ queryKey: ak("round"), queryFn: async () => readRoundAdmin(await softGet("/clinic/admin/opd/round", cq())) }),
  preview: (id: string) => ({ queryKey: ak("round-preview", id), queryFn: async () => readPreview(await api.get<unknown>(`/clinic/admin/opd/round/${enc(id)}/preview`)) }),
};

export const useMyRound = () => useQuery(roundQo.mine());
export function useRoundAdmin() {
  cohortStore.use((s) => s.id);
  return useQuery(roundQo.admin());
}
export function useRoundPreview(id: string | null) {
  cohortStore.use((s) => s.id);
  return useQuery({ ...roundQo.preview(id ?? ""), enabled: !!id });
}
const batchIn = (v: unknown): v is W.ClinicBatch => v === "morning" || v === "evening";
/** The board for putting a student on a day by hand; odd rows are left out. */
export function readPlaceBoard(v: unknown): W.ClinicPlaceBoard {
  const d = obj(v);
  return {
    v: 1,
    roundId: str(d.roundId),
    from: str(d.from),
    sessions: arr<Raw>(d.sessions).flatMap((s) => (batchIn(s.batch) && DATE.test(str(s.date)) ? [{ date: str(s.date), batch: s.batch, seats: num(s.seats), people: arr<Raw>(s.people).filter((p) => str(p.userId)).map((p) => ({ userId: str(p.userId), name: strOr(p.name), ...(p.off === true ? { off: true as const } : {}) })) }] : [])),
    people: arr<Raw>(d.people)
      .filter((p) => str(p.userId))
      .map((p) => ({
        userId: str(p.userId),
        name: strOr(p.name),
        roll: strOr(p.roll),
        timePref: batchIn(p.timePref) || p.timePref === "either" ? (p.timePref as W.ClinicTimePref) : null,
        joinedOn: strOr(p.joinedOn),
        onList: bool(p.onList, true),
        days: arr<Raw>(p.days).flatMap((x) => (batchIn(x.batch) ? [{ date: str(x.date), batch: x.batch }] : [])),
        movable: dates(p.movable),
        away: dates(p.away),
        partners: strs(p.partners),
        behind: bool(p.behind),
      })),
  };
}
export function usePlaceBoard(id: string | null) {
  cohortStore.use((s) => s.id);
  return useQuery({ queryKey: ak("place", id ?? ""), queryFn: async () => readPlaceBoard(await api.get<unknown>(rp(id ?? "", "/place"))), enabled: !!id });
}
/* ------------------------------------------------------------ calls */

export const roundCalls = {
  savePref: async (body: W.ClinicRoundPrefBody) => readMyRound(await api.put<unknown>("/clinic/opd/round/pref", body)),
  askChange: async (body: W.ClinicChangeRequestBody) => readMyRound(await api.post<unknown>("/clinic/opd/change-request", body)),
  withdrawChange: async (id: string) => readMyRound(await api.del<unknown>(`/clinic/opd/change-request/${enc(id)}`)),
  chatLink: async (link: string | null) => readMyRound(await api.put<unknown>("/clinic/opd/team/chat-link", { link } satisfies W.ClinicChatLinkBody)),
};

const rp = (id: string, tail = "") => `/clinic/admin/opd/round/${enc(id)}${tail}`;
export const adminRoundCalls = {
  open: async (body: W.ClinicRoundOpenBody) => readRoundAdmin(await api.post<unknown>("/clinic/admin/opd/round", body)),
  patch: async (id: string, body: W.ClinicRoundPatchBody) => readRoundAdmin(await api.patch<unknown>(rp(id), body)),
  remind: async (id: string) => ({ notified: num(obj(await api.post<unknown>(rp(id, "/remind"), {})).notified) }),
  make: async (id: string, body: W.ClinicRoundMakeBody) => readPreview(await api.post<unknown>(rp(id, "/make"), body)),
  edit: async (id: string, body: W.ClinicRoundPreviewEdit) => readPreview(await api.patch<unknown>(rp(id, "/preview"), body)),
  publish: async (id: string, body: W.ClinicRoundPublishBody) => readPublish(await api.post<unknown>(rp(id, "/publish"), body)),
  place: async (id: string, body: W.ClinicPlaceBody): Promise<W.ClinicPlaceResult> => {
    const r = obj(await api.post<unknown>(rp(id, "/place"), body));
    return { board: readPlaceBoard(r.board), told: str(r.told, "Saved."), undo: arr<W.ClinicPlaceBody>(r.undo) };
  },
  live: async (id: string, body: W.ClinicRoundLiveEdit) => readPreview(await api.patch<unknown>(rp(id, "/live"), body)),
  decide: (id: string, body: W.ClinicDayDecisionBody & W.ClinicDayDecisionRoundFields) => api.post<unknown>(`/clinic/admin/opd/day-requests/${enc(id)}`, body),
};
