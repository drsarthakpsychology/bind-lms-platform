/**
 * SAMPLE OPD preference rounds for the browser build (EXPO_PUBLIC_API_MODE=mock):
 * the student's form, the published schedule with team, chat link and change
 * requests; the admin's round, leads, make (a simple seeded dealer, not the
 * real scheduler), preview edits, publish, live edits and the change request
 * queue. Answers in the server's shapes (the `Clinic*` round types in
 * src/api/contract.ts). Called only from ./mock.ts, which the app's mock server
 * loads in mock builds, so a release build carries none of it.
 *
 * The default: one round taking answers, and the signed-in student has not
 * answered. Tests move it to another state with `setRoundsMock`.
 *
 * Invite list and save once (round 13b): a round in list mode shows the form
 * only to invited students (an empty list then means nobody; "inviteAll" goes
 * back to everyone); a student's saved answer locks until the
 * admin presses "Let them change it". `setRoundsMock(state, { lock: false })`
 * answers like a server from before this (no `invited`, `locked` or `invite`).
 * The today answer carries `prefDue` only when the round has a list or
 * `{ today: true }` is set, so other Home tests see no popup.
 */
import type { RawResponse } from "@/api/client";
import type * as W from "@/api/contract";
import type { TeamsCtx } from "./mock-teams";
import { addDays, dateLabel } from "./logic";
import { placeStop, placeWarnings } from "./place";

type B = W.ClinicBatch;
type Pref = { timePref: W.ClinicTimePref; weekdays: number[]; unavailable: string[]; submittedAt: string; updatedAt: string; byAdmin: boolean };
type PTeam = { key: string; teamId: string | null; name: string; batch: B; leadId: string | null; members: string[]; days: string[]; chatLink: string | null };
type Change = { id: string; userId: string; kind: W.ClinicChangeKind; fromDate: string | null; toBatch: B | null; reason: string; status: W.ClinicDayRequestStatus; decisionNote: string | null; createdAt: string; decidedAt: string | null };
type Round = {
  id: string;
  status: W.ClinicRoundAdminStatus;
  closesAt: string;
  startDate: string;
  endDate: string;
  maxUnavailable: number;
  leadIds: string[];
  prefs: Record<string, Pref>;
  teams: PTeam[] | null;
  seed: number;
  edits: number;
  madeAt: string | null;
  publishedAt: string | null;
  /** The invite list (user ids). Empty: everyone in the cohort. */
  invites: string[];
  /** list: only the invited see the form (an empty list means nobody); everyone: the whole cohort. */
  mode: "list" | "everyone";
  /** Saved answers the admin opened for one more save. */
  unlocked: string[];
  /** Put there by hand: extra visits, and days that took the place of another. */
  extra?: { userId: string; date: string; batch: B }[];
  swap?: { userId: string; from: string; date: string; batch: B }[];
};
type S = { rounds: Round[]; changes: Change[]; seq: number; ready: boolean; weekdays: number[]; caseTarget: number; casesPerVisit: number; seats: number; seatChanges?: W.ClinicSeatChange[] };

const TIMES: W.ClinicBatchTimes = { morning: { start: "11:00", end: "14:00" }, evening: { start: "17:00", end: "20:00" } };
const NAMES = ["Team Cortex", "Team Synapse", "Team Axon", "Team Thalamus", "Team Pons", "Team Insula", "Team Amygdala", "Team Hippocampus"];

let s: S | null = null;
/** Set by tests before the first answer (the state is made lazily from the cohort's people). */
let wanted: "none" | "open" | "answered" | "closed" | "published" | "next" = "open";
type Opts = {
  /** False: answer like a server from before save once and the invite list. */
  lock?: boolean;
  /** Start with an invite list: with the signed-in student on it, or only others on it. */
  invite?: "me" | "others";
  /** Send `prefDue` on the today answer even without a list. */
  today?: boolean;
  /** False: the invite database step is not run (invite actions answer 503). */
  inviteReady?: boolean;
};
let opts: Opts = {};

export function resetRoundsMock() {
  s = null;
  wanted = "open";
  opts = {};
}
/** Tests and screenshots: which state the sample round starts in, or the database step not run (`ready: false`). */
export function setRoundsMock(state: typeof wanted | "off", o: Opts = {}) {
  s = null;
  opts = o;
  if (state === "off") {
    wanted = "open";
    s = { rounds: [], changes: [], seq: 1, ready: false, weekdays: [1, 3, 5], caseTarget: 7, casesPerVisit: 2, seats: 7 };
  } else wanted = state;
}
const lockOn = () => opts.lock !== false;
const inviteOn = () => lockOn() && opts.inviteReady !== false;

const ok = <X,>(data: X): RawResponse => ({ status: 200, json: { ok: true, data } });
const fail = (status: number, code: string, message: string): RawResponse => ({ status, json: { ok: false, error: { code, message } } });
const bad = (m: string) => fail(400, "bad_request", m);
const nowIso = () => new Date().toISOString();
const wd = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();

/** A small seeded shuffle, so "Shuffle teams again" gives other teams. */
function shuffle<X>(xs: X[], seed: number): X[] {
  const out = [...xs];
  let t = seed >>> 0 || 1;
  for (let i = out.length - 1; i > 0; i--) {
    t = (t * 1664525 + 1013904223) >>> 0;
    const j = t % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

function openDates(st: S, r: Pick<Round, "startDate" | "endDate">): string[] {
  const out: string[] = [];
  for (let d = r.startDate; d <= r.endDate; d = addDays(d, 1)) if (st.weekdays.includes(wd(d))) out.push(d);
  return out;
}

function fresh(c: TeamsCtx): S {
  const st: S = { rounds: [], changes: [], seq: 10, ready: true, weekdays: [1, 3, 5], caseTarget: 7, casesPerVisit: 2, seats: 7 };
  if (wanted === "none") return st;
  const r: Round = { id: "rd1", status: "collecting", closesAt: new Date(Date.now() + 5 * 86400_000).toISOString(), startDate: addDays(c.today, 7), endDate: addDays(c.today, 48), maxUnavailable: 8, leadIds: [], prefs: {}, teams: null, seed: 7, edits: 0, madeAt: null, publishedAt: null, invites: [], unlocked: [], mode: opts.invite ? "list" : "everyone" };
  if (opts.invite) r.invites = c.people.map((p) => p.id).filter((id) => (opts.invite === "me" ? true : id !== c.me)).slice(0, Math.max(2, c.people.length - 1));
  if (opts.invite === "me" && !r.invites.includes(c.me)) r.invites.push(c.me);
  // Everyone but the signed-in student has answered, from their earlier pick.
  for (const [i, p] of c.people.entries()) {
    if (p.id === c.me && (wanted === "open" || wanted === "closed")) continue;
    r.prefs[p.id] = { timePref: p.batch ?? "either", weekdays: i % 2 ? [1, 3] : [3, 5], unavailable: [], submittedAt: nowIso(), updatedAt: nowIso(), byAdmin: false };
  }
  r.leadIds = c.people.slice(0, 2).map((p) => p.id);
  st.rounds.push(r);
  if (wanted === "closed") r.status = "closed";
  if (wanted === "published" || wanted === "next") {
    r.status = "published";
    r.publishedAt = nowIso();
    r.closesAt = new Date(Date.now() - 86400_000).toISOString();
    r.startDate = c.today;
    r.teams = deal(st, r, c);
    for (const t of r.teams) t.teamId = `tm-${t.key}`;
  }
  if (wanted === "next") {
    st.rounds.push({ id: "rd2", status: "collecting", closesAt: new Date(Date.now() + 5 * 86400_000).toISOString(), startDate: addDays(r.endDate, 1), endDate: addDays(r.endDate, 42), maxUnavailable: 8, leadIds: [...r.leadIds], prefs: {}, teams: null, seed: 9, edits: 0, madeAt: null, publishedAt: null, invites: [...r.invites], unlocked: [], mode: r.mode });
  }
  return st;
}

/** On this round's list (everyone when the list is empty). */
const listed = (r: Round, id: string) => r.mode === "everyone" || r.invites.includes(id);
/** The sample people's emails: their first name at example.com (Ananya is ananya@example.com, the signed-in student). */
const emailOf = (p: { name: string | null }) => `${(p.name ?? "").split(" ")[0]!.toLowerCase()}@example.com`;
const isLocked = (r: Round, id: string) => lockOn() && !!r.prefs[id] && !r.unlocked.includes(id);
const splitEmails = (v: unknown): string[] => [...new Set((Array.isArray(v) ? v : []).flatMap((x) => String(x).split(/[\s,;]+/)).map((x) => x.trim().toLowerCase()).filter(Boolean))];

/** The simple dealer: each time of day gets ceil(n / 7) teams, students dealt in a seeded order, team days spread over the OPD dates. */
function deal(st: S, r: Round, c: TeamsCtx): PTeam[] {
  const side = (id: string): B => {
    const t = r.prefs[id]?.timePref;
    return t === "morning" || t === "evening" ? t : (c.people.find((p) => p.id === id)?.batch ?? "morning");
  };
  const dates = openDates(st, r);
  const visits = Math.ceil(st.caseTarget / st.casesPerVisit);
  const teams: PTeam[] = [];
  for (const b of ["morning", "evening"] as const) {
    const people = shuffle(c.people.map((p) => p.id).filter((id) => listed(r, id) && side(id) === b), r.seed);
    if (!people.length) continue;
    const n = Math.max(1, Math.ceil(people.length / 7));
    const leads = r.leadIds.filter((id) => side(id) === b);
    const mine: PTeam[] = Array.from({ length: n }, (_, i) => ({ key: `${b[0]}${i + 1}`, teamId: null, name: NAMES[teams.length + i] ?? `Team ${teams.length + i + 1}`, batch: b, leadId: leads[i] ?? null, members: leads[i] ? [leads[i]!] : [], days: [], chatLink: null }));
    let k = 0;
    for (const id of people) {
      if (mine.some((t) => t.leadId === id)) continue;
      mine[k % n]!.members.push(id);
      k++;
    }
    mine.forEach((t, i) => (t.days = dates.filter((_, j) => j % n === i).slice(0, visits)));
    teams.push(...mine);
  }
  return teams;
}

const nameOf = (c: TeamsCtx, id: string) => c.people.find((p) => p.id === id)?.name ?? null;
const current = (st: S) => [...st.rounds].reverse().find((r) => r.status !== "cancelled") ?? null;
const lastPublished = (st: S) => [...st.rounds].reverse().find((r) => r.status === "published") ?? null;
const isOpen = (r: Round) => r.status === "collecting" && Date.parse(r.closesAt) > Date.now();
const teamOf = (r: Round | null, id: string) => r?.teams?.find((t) => t.members.includes(id)) ?? null;

function myRound(st: S, c: TeamsCtx): W.ClinicMyRound {
  const r = current(st);
  const pub = lastPublished(st);
  if (!st.ready) return { v: 1, ready: false, cohortId: c.cohortId, round: null, pref: null, canEdit: false, schedule: null, change: null, canAskChange: false };
  // Not on this round's list: no form, but the published schedule still shows.
  const out = !!r && r.status !== "published" && !listed(r, c.me);
  const locked = !!r && !out && isLocked(r, c.me);
  const p = out ? undefined : r?.prefs[c.me];
  const t = teamOf(pub, c.me);
  const ch = [...st.changes].reverse().find((x) => x.userId === c.me && x.status !== "withdrawn") ?? null;
  const asked = pub?.prefs[c.me]?.timePref;
  return {
    v: 1,
    ready: true,
    cohortId: c.cohortId,
    ...(lockOn() ? { invited: !out, locked } : {}),
    round: r && !out ? { id: r.id, status: r.status === "published" ? "published" : isOpen(r) ? "open" : "closed", closesAt: r.closesAt, startDate: r.startDate, endDate: r.endDate, weekdays: st.weekdays, openDates: openDates(st, r), maxUnavailable: r.maxUnavailable, minWeekdays: st.weekdays.length >= 3 ? 2 : 1, times: TIMES } : null,
    pref: p ? { timePref: p.timePref, weekdays: p.weekdays, unavailable: p.unavailable, submittedAt: p.submittedAt, updatedAt: p.updatedAt } : null,
    canEdit: !!r && !out && !locked && isOpen(r),
    schedule:
      pub && t
        ? {
            team: { id: t.teamId ?? t.key, name: t.name, batch: t.batch, lead: t.leadId ? { userId: t.leadId, name: nameOf(c, t.leadId) } : null, members: t.members.map((id) => ({ userId: id, name: nameOf(c, id), lead: id === t.leadId })), chatLink: t.chatLink, iAmLead: t.leadId === c.me },
            days: t.days.map((d) => ({ assignmentId: `${d}:${t.batch}:${c.me}`, date: d, batch: t.batch, start: TIMES[t.batch].start, end: TIMES[t.batch].end, withTeam: null })),
            gotTimePref: asked === "either" || !asked ? null : asked === t.batch,
            note: asked && asked !== "either" && asked !== t.batch ? `${asked === "morning" ? "Morning" : "Evening"} was full, so you are in the ${t.batch} this time.` : null,
          }
        : null,
    change: ch ? { id: ch.id, weekday: 0, reason: ch.reason, status: ch.status, decisionNote: ch.decisionNote, createdAt: ch.createdAt, decidedAt: ch.decidedAt, kind: ch.kind, fromDate: ch.fromDate, toBatch: ch.toBatch } : null,
    canAskChange: !!(pub && t) && !(ch && ch.status === "pending"),
  };
}

function admin(st: S, c: TeamsCtx, extra: Partial<W.ClinicRoundAdmin> = {}): W.ClinicRoundAdmin {
  const r = current(st);
  const prefs = r?.prefs ?? {};
  const counts = { morning: 0, evening: 0, either: 0, none: 0 };
  // With an invite list, only invited students count.
  const taking = c.people.filter((p) => !r || listed(r, p.id));
  for (const p of taking) counts[prefs[p.id]?.timePref ?? "none"]++;
  const answered = taking.filter((p) => prefs[p.id]).length;
  const n = counts.morning + counts.evening + counts.either + counts.none;
  const m = Math.round(counts.morning + ((counts.either + counts.none) * (counts.morning || 1)) / Math.max(1, counts.morning + counts.evening || 2));
  const sug = (x: number) => (x ? Math.max(Math.ceil(x / 7), Math.round(x / 6)) : 0);
  const pub = lastPublished(st);
  return {
    v: 1,
    ready: st.ready,
    cohortId: c.cohortId,
    canWrite: c.who === "admin",
    mode: st.rounds.some((x) => x.status !== "cancelled") ? "round" : "rotation",
    times: TIMES,
    round: st.ready && r ? { id: r.id, status: r.status, closesAt: r.closesAt, startDate: r.startDate, endDate: r.endDate, maxUnavailable: r.maxUnavailable, leadIds: r.leadIds, edits: r.edits, madeAt: r.madeAt, publishedAt: r.publishedAt, open: isOpen(r) } : null,
    answered: { count: answered, total: taking.length },
    counts,
    people: c.people.map((p) => {
      const x = prefs[p.id];
      const person: W.ClinicRoundPerson = { userId: p.id, name: p.name, roll: p.roll, answered: !!x, timePref: x?.timePref ?? null, weekdays: x?.weekdays ?? [], away: x?.unavailable.length ?? 0, awayDates: x?.unavailable ?? [], submittedAt: x?.submittedAt ?? null, filledByAdmin: !!x?.byAdmin, lead: !!r?.leadIds.includes(p.id), source: x ? "form" : p.batch ? "old" : "none", inSchedule: !!teamOf(pub, p.id) };
      return lockOn() ? { ...person, invited: !r || listed(r, p.id), locked: !!r && isLocked(r, p.id), email: emailOf(p) } : person;
    }),
    leads: { suggested: { morning: sug(m), evening: sug(n - m), total: sug(m) + sug(n - m) }, needed: Math.ceil(m / 7) + Math.ceil((n - m) / 7), picked: { morning: 0, evening: 0, either: 0 } },
    defaults: { startDate: r?.startDate ?? null, endDate: r?.endDate ?? null, weekdays: st.weekdays, seatsPerSession: st.seats, caseTarget: st.caseTarget, casesPerVisit: st.casesPerVisit, seatChanges: st.seatChanges ?? [] },
    liveTeams: pub?.teams?.length ?? 0,
    history: st.rounds.filter((x) => x.status === "published").map((x) => ({ id: x.id, startDate: x.startDate, endDate: x.endDate, publishedAt: x.publishedAt })),
    ...(inviteOn() && st.ready ? { invite: { on: r?.mode === "list", count: r?.mode === "list" ? r.invites.length : 0, mode: r?.mode ?? "everyone", ...(r?.mode === "everyone" && r.invites.length ? { kept: r.invites.length } : {}) } } : {}),
    ...extra,
  };
}

/**
 * The OPD round fields of the today answer (`prefDue`): only while answers are
 * open and the signed-in student is on the list, and only when the round has a
 * list (or `{ today: true }`), so the other Home tests see no popup.
 */
export function roundToday(c: TeamsCtx): W.ClinicTodayRoundFields {
  const st = (s ??= fresh(c));
  if (!st.ready || !lockOn()) return {};
  const r = current(st);
  if (!opts.today && r?.mode !== "list") return {};
  return { prefDue: r && isOpen(r) && listed(r, c.me) ? { closesAt: r.closesAt, filled: !!r.prefs[c.me] } : null };
}

function preview(st: S, r: Round, c: TeamsCtx): W.ClinicRoundPreview {
  const teams = r.teams ?? [];
  const visits = Math.ceil(st.caseTarget / st.casesPerVisit);
  const byDay = new Map<string, { date: string; batch: B; teams: string[] }>();
  for (const t of teams) for (const d of t.days) byDay.set(`${d}|${t.batch}`, { date: d, batch: t.batch, teams: [...(byDay.get(`${d}|${t.batch}`)?.teams ?? []), t.key] });
  const asked = teams.flatMap((t) => t.members.filter((id) => { const p = r.prefs[id]?.timePref; return p === "morning" || p === "evening"; }).map((id) => ({ id, got: r.prefs[id]!.timePref === t.batch })));
  const sizes = (b: B) => {
    const ts = teams.filter((t) => t.batch === b);
    return { teams: ts.length, min: ts.length ? Math.min(...ts.map((t) => t.members.length)) : 0, max: ts.length ? Math.max(...ts.map((t) => t.members.length)) : 0 };
  };
  const allVisits = teams.reduce((k, t) => k + t.members.length * t.days.length, 0);
  const minV = teams.length ? Math.min(...teams.map((t) => t.days.length)) : 0;
  const maxV = teams.length ? Math.max(...teams.map((t) => t.days.length)) : 0;
  return {
    v: 1,
    roundId: r.id,
    status: r.status,
    made: !!r.teams,
    seed: r.teams ? r.seed : null,
    edits: r.edits,
    visitsEach: visits,
    teams: teams.map((t) => ({
      key: t.key,
      teamId: t.teamId,
      name: t.name,
      batch: t.batch,
      leadId: t.leadId,
      leadName: t.leadId ? nameOf(c, t.leadId) : null,
      members: t.members.map((id) => {
        const p = r.prefs[id]?.timePref;
        const reasons: W.ClinicPlanReason[] = [];
        if (!r.prefs[id]) reasons.push("no_answer");
        if ((p === "morning" || p === "evening") && p !== t.batch) reasons.push("time_full");
        return { userId: id, name: nameOf(c, id), lead: id === t.leadId, locked: false, gotTime: p === "morning" || p === "evening" ? p === t.batch : null, onTickedDay: t.days.filter((d) => r.prefs[id]?.weekdays.includes(wd(d))).length, visits: t.days.length, reasons };
      }),
      days: t.days,
    })),
    days: [...byDay.values()].sort((a, b) => (a.date < b.date ? -1 : 1)).map((d) => ({ ...d, weekday: wd(d.date), seats: st.seats, used: d.teams.reduce((k, key) => k + (teams.find((t) => t.key === key)?.members.length ?? 0), 0), guests: [] })),
    stats: r.teams
      ? {
          time: { asked: asked.length, got: asked.filter((x) => x.got).length },
          days: { visits: allVisits, onTicked: teams.reduce((k, t) => k + t.members.reduce((q, id) => q + t.days.filter((d) => r.prefs[id]?.weekdays.includes(wd(d))).length, 0), 0), all: 0, most: 0, none: 0 },
          awayClashes: 0,
          cases: { visits: allVisits, min: minV, max: maxV, below: teams.filter((t) => t.days.length < maxV).flatMap((t) => t.members) },
          sizes: { morning: sizes("morning"), evening: sizes("evening") },
          noAnswer: c.people.filter((p) => !r.prefs[p.id]).length,
          guests: 0,
        }
      : null,
    room: r.teams ? { morning: { need: sizes("morning").teams * visits, have: openDates(st, r).length }, evening: { need: sizes("evening").teams * visits, have: openDates(st, r).length } } : null,
    problems: teams.filter((t) => !t.leadId).map((t) => ({ code: "no_lead", hard: false, text: `${t.name} has no lead.` })),
    stale: [],
    noSession: [],
    handLeads: 0,
    notInSchedule: r.status === "published" ? c.people.filter((p) => !teamOf(r, p.id)).map((p) => ({ userId: p.id, name: p.name })) : [],
  };
}

/** Every open session of the published schedule, and every student (the sample of GET round/:id/place). */
function placeBoard(st: S, r: Round, c: TeamsCtx): W.ClinicPlaceBoard {
  const daysOf = (id: string): { date: string; batch: B; off?: true }[] => {
    const t = teamOf(r, id);
    const swaps = (r.swap ?? []).filter((x) => x.userId === id);
    return [...(t?.days ?? []).filter((d) => !swaps.some((x) => x.from === d)).map((date) => ({ date, batch: t!.batch })), ...swaps.filter((x) => x.date !== x.from).map((x) => ({ date: x.date, batch: x.batch })), ...(r.extra ?? []).filter((x) => x.userId === id).map((x) => ({ date: x.date, batch: x.batch, off: true as const }))].sort((a, b) => (a.date < b.date ? -1 : 1));
  };
  const from = openDates(st, r)[0] ?? r.startDate;
  return {
    v: 1,
    roundId: r.id,
    from,
    sessions: openDates(st, r).flatMap((date) => (["morning", "evening"] as const).map((batch) => ({ date, batch, seats: st.seats, people: c.people.flatMap((p) => daysOf(p.id).filter((d) => d.date === date && d.batch === batch).map((d) => ({ userId: p.id, name: p.name, ...(d.off ? { off: true as const } : {}) }))) }))),
    people: c.people.map((p) => {
      const days = daysOf(p.id);
      return { userId: p.id, name: p.name, roll: null, timePref: r.prefs[p.id]?.timePref ?? null, joinedOn: null, onList: listed(r, p.id), days: days.map(({ date, batch }) => ({ date, batch })), movable: days.filter((d) => !d.off).map((d) => d.date), away: r.prefs[p.id]?.unavailable ?? [], partners: [], behind: days.length * st.casesPerVisit < st.caseTarget };
    }),
  };
}

const changeRow = (c: TeamsCtx, pub: Round | null, x: Change) => {
  const t = teamOf(pub, x.userId);
  return { id: x.id, weekday: 0, reason: x.reason, status: x.status, decisionNote: x.decisionNote, createdAt: x.createdAt, decidedAt: x.decidedAt, userId: x.userId, name: nameOf(c, x.userId), roll: c.people.find((p) => p.id === x.userId)?.roll ?? null, batch: t?.batch ?? null, teamName: t?.name ?? null, warning: null, kind: x.kind, fromDate: x.fromDate, toBatch: x.toBatch, replacements: x.kind === "date" && t ? pub!.teams!.filter((o) => o.batch === t.batch && o.key !== t.key).flatMap((o) => o.days.filter((d) => !t.days.includes(d)).slice(0, 2).map((d) => ({ date: d, batch: o.batch, teamKey: o.key, teamName: o.name, freeSeats: 1, ticked: false }))) : [] };
};

/** Adds students by email: only the round's cohort matches; the rest are listed back. */
function invite(r: Round, emails: string[], c: TeamsCtx): NonNullable<W.ClinicRoundAdmin["inviteResult"]> {
  const out = { added: 0, already: 0, notFound: [] as string[], notInCohort: [] as string[] };
  for (const e of emails) {
    const p = c.people.find((x) => emailOf(x) === e);
    if (p) {
      if (r.invites.includes(p.id)) out.already++;
      else {
        r.invites.push(p.id);
        r.mode = "list";
        out.added++;
      }
    } else if ((c.others ?? []).some((x) => emailOf(x) === e)) out.notInCohort.push(e);
    else out.notFound.push(e);
  }
  return out;
}

/** Answers an OPD round route, or null when the path is not one. The caller has checked the admin's rights. */
export function roundsRoute(c: TeamsCtx): RawResponse | null {
  const { method, seg, body: b } = c;
  const adminSide = seg[1] === "admin";
  const rest = adminSide ? seg.slice(2) : seg.slice(1);
  if (rest[0] !== "opd") return null;
  const route = rest.slice(1);
  const st = (s ??= fresh(c));

  if (!adminSide) {
    const known = (route[0] === "round" && route.length <= 2) || route[0] === "change-request" || (route[0] === "team" && route[1] === "chat-link");
    if (!known) return null;
    if (!st.ready) return method === "GET" ? ok(myRound(st, c)) : fail(503, "unavailable", "This isn't set up yet.");
    if (method === "GET" && route[0] === "round" && route.length === 1) return ok(myRound(st, c));
    if (method === "PUT" && route[0] === "round" && route[1] === "pref") {
      const r = current(st);
      if (r && r.status !== "published" && !listed(r, c.me)) return fail(403, "forbidden", "This OPD round is not open for you.");
      if (!r || r.id !== b.roundId || !isOpen(r)) return fail(409, "conflict", "Preferences are closed now. Your last saved answer is kept.");
      if (isLocked(r, c.me)) return fail(409, "conflict", "Your preference is saved. Only the admin can change it now.");
      const tp = b.timePref;
      if (tp !== "morning" && tp !== "evening" && tp !== "either") return bad("Pick morning, evening or either.");
      const days = Array.isArray(b.weekdays) ? (b.weekdays as unknown[]).map(Number).filter((x) => st.weekdays.includes(x)) : [];
      if (days.length < (st.weekdays.length >= 3 ? 2 : 1)) return bad("Tick at least two days.");
      const away = Array.isArray(b.unavailable) ? (b.unavailable as unknown[]).map(String) : [];
      if (away.some((d) => !openDates(st, r).includes(d))) return bad("Pick only OPD dates from the calendar.");
      if (away.length > r.maxUnavailable) return bad("That is the most dates you can mark. Ask the admin if you need more.");
      const was = r.prefs[c.me];
      r.prefs[c.me] = { timePref: tp, weekdays: [...new Set(days)].sort(), unavailable: [...new Set(away)].sort(), submittedAt: was?.submittedAt ?? nowIso(), updatedAt: nowIso(), byAdmin: false };
      // An unlocked answer locks again after this one save.
      r.unlocked = r.unlocked.filter((id) => id !== c.me);
      return ok(myRound(st, c));
    }
    if (method === "POST" && route[0] === "change-request" && route.length === 1) {
      const kind = b.kind;
      const reason = typeof b.reason === "string" ? b.reason.trim() : "";
      if (kind !== "date" && kind !== "batch" && kind !== "other") return bad("Pick what you need.");
      if (reason.length < 2) return bad("Say why in a few words.");
      if (!myRound(st, c).canAskChange) return fail(409, "conflict", "You already have a request waiting.");
      st.changes.push({ id: `ch${st.seq++}`, userId: c.me, kind, fromDate: kind === "date" && typeof b.fromDate === "string" ? b.fromDate : null, toBatch: kind === "batch" && (b.toBatch === "morning" || b.toBatch === "evening") ? b.toBatch : null, reason: reason.slice(0, 300), status: "pending", decisionNote: null, createdAt: nowIso(), decidedAt: null });
      return ok(myRound(st, c));
    }
    if (method === "DELETE" && route[0] === "change-request" && route.length === 2) {
      const x = st.changes.find((y) => y.id === route[1] && y.userId === c.me);
      if (!x) return fail(404, "not_found", "That could not be found.");
      if (x.status !== "pending") return fail(409, "conflict", "Already decided. Reload to see it.");
      x.status = "withdrawn";
      return ok(myRound(st, c));
    }
    if (method === "PUT" && route[0] === "team") {
      const t = teamOf(lastPublished(st), c.me);
      if (!t) return fail(404, "not_found", "You are not in a team yet.");
      if (t.leadId !== c.me) return fail(403, "forbidden", "Only your team lead can add the chat link.");
      const link = typeof b.link === "string" ? b.link.trim() : null;
      if (link && (!link.startsWith("https://") || link.length > 300)) return bad("Paste a link that starts with https://");
      t.chatLink = link || null;
      return ok(myRound(st, c));
    }
    return null;
  }

  // Admin. Change requests share the day request routes: only `?kinds=all` reads and change ids ("ch...") are answered here.
  if (route[0] === "day-requests") {
    if (method === "GET" && route.length === 1 && c.query.kinds === "all") {
      if (!st.ready) return ok({ v: 1, ready: false, requests: [] });
      const all = c.query.status === "all";
      return ok({ v: 1, ready: true, requests: st.changes.filter((x) => all || x.status === "pending").map((x) => changeRow(c, lastPublished(st), x)) });
    }
    const x = route.length === 2 ? st.changes.find((y) => y.id === route[1]) : null;
    if (method === "POST" && x) {
      // Round 15: a decided request can be turned the other way with `change` and a note.
      const changing = x.status !== "pending" && b.change === true && (x.status === "approved" || x.status === "rejected");
      if (x.status !== "pending" && !changing) return fail(409, "conflict", "Already decided. Reload to see it.");
      if (changing && (x.status === "approved") === (b.decision === "approve")) return fail(409, "conflict", "This request is already decided that way.");
      if (changing && !(typeof b.note === "string" && b.note.trim())) return bad("Write a short note for the student: why it changed.");
      x.status = b.decision === "approve" ? "approved" : "rejected";
      x.decisionNote = typeof b.note === "string" && b.note ? b.note : null;
      x.decidedAt = nowIso();
      const pub = lastPublished(st);
      const apply = (b.apply ?? {}) as { toDate?: string | null; toTeamId?: string };
      const t = teamOf(pub, x.userId);
      if (x.status === "approved" && pub?.teams && t && x.kind === "batch" && apply.toTeamId) {
        const to = pub.teams.find((o) => o.teamId === apply.toTeamId);
        if (to) {
          t.members = t.members.filter((id) => id !== x.userId);
          to.members.push(x.userId);
        }
      }
      return ok({ ok: true });
    }
    return null;
  }
  if (route[0] !== "round") return null;
  if (method === "GET" && route.length === 1) return ok(admin(st, c));
  if (!st.ready) return fail(503, "unavailable", "This isn't set up yet.");
  if (method === "POST" && route.length === 1) {
    if (current(st) && current(st)!.status !== "published") return fail(409, "conflict", "An OPD round is already going for this cohort. Publish or cancel it first.");
    const start = String(b.startDate ?? "");
    const end = String(b.endDate ?? "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || end < start) return bad("The end date must be on or after the start date.");
    const closesAt = typeof b.closesOn === "string" ? new Date(Date.parse(`${b.closesOn}T${typeof b.closesTime === "string" ? b.closesTime : "21:00"}:00+05:30`)).toISOString() : new Date(Date.now() + 5 * 86400_000).toISOString();
    const from = typeof b.copyFromRoundId === "string" ? st.rounds.find((r) => r.id === b.copyFromRoundId) : undefined;
    const prev = current(st);
    const emails = splitEmails(b.emails);
    if (emails.length && !inviteOn()) return fail(503, "unavailable", "This isn't set up yet.");
    const round: Round = { id: `rd${st.seq++}`, status: from ? "closed" : "collecting", closesAt: from ? nowIso() : closesAt, startDate: start, endDate: end, maxUnavailable: 8, leadIds: lastPublished(st)?.leadIds ?? [], prefs: from ? JSON.parse(JSON.stringify(from.prefs)) : {}, teams: null, seed: 11, edits: 0, madeAt: null, publishedAt: null, invites: [], unlocked: [], mode: "everyone" };
    st.rounds.push(round);
    if (emails.length) return ok(admin(st, c, { inviteResult: invite(round, emails, c) }));
    // No emails: the previous round's list is copied (list mode stays, even with an empty list).
    const copied = inviteOn() && prev?.mode === "list" ? prev.invites.filter((id) => c.people.some((p) => p.id === id)) : [];
    round.invites = copied;
    if (inviteOn() && prev?.mode === "list") round.mode = "list";
    return ok(admin(st, c, inviteOn() ? { inviteCopied: copied.length } : {}));
  }
  const r = st.rounds.find((x) => x.id === route[1]);
  if (!r) return fail(404, "not_found", "That OPD round was not found.");
  const tail = route[2];
  if (method === "PATCH" && !tail) {
    const a = b.action;
    if (a === "close") r.status = "closed";
    else if (a === "extend" || a === "reopen") {
      r.status = "collecting";
      r.closesAt = new Date(Date.parse(`${String(b.closesOn)}T${String(b.closesTime ?? "21:00")}:00+05:30`)).toISOString();
    } else if (a === "cancel") {
      if (r.status === "published") return fail(409, "conflict", "A published schedule cannot be cancelled. Change it in the Published tab.");
      r.status = "cancelled";
    } else if (a === "leads") r.leadIds = Array.isArray(b.leadIds) ? (b.leadIds as unknown[]).map(String) : [];
    else if (a === "pref" && typeof b.userId === "string") {
      const p = (b.pref ?? {}) as { timePref?: W.ClinicTimePref; weekdays?: number[]; unavailable?: string[] };
      r.prefs[b.userId] = { timePref: p.timePref ?? "either", weekdays: p.weekdays ?? [], unavailable: p.unavailable ?? [], submittedAt: r.prefs[b.userId]?.submittedAt ?? nowIso(), updatedAt: nowIso(), byAdmin: true };
    } else if (a === "invite" || a === "uninvite" || a === "clearInvites" || a === "unlock" || a === "inviteAll") {
      if (!inviteOn()) return fail(503, "unavailable", "This isn't set up yet.");
      if (r.status === "published" || r.status === "cancelled") return fail(409, "conflict", "This round is over. Open the next period to change the list.");
      if (a === "invite") {
        const emails = splitEmails(b.emails);
        if (!emails.length) return bad("Paste at least one email.");
        return ok(admin(st, c, { inviteResult: invite(r, emails, c) }));
      }
      if (a === "uninvite") {
        const ids = Array.isArray(b.userIds) ? (b.userIds as unknown[]).map(String) : [];
        r.invites = r.invites.filter((id) => !ids.includes(id));
        // Their answer is kept, but they leave the draft schedule.
        for (const t of r.teams ?? []) t.members = t.members.filter((id) => !ids.includes(id));
      } else if (a === "clearInvites") r.invites = [];
      // Like the server: the list rows stay ("kept"); adding students later switches back to invite only with them.
      else if (a === "inviteAll") r.mode = "everyone";
      else {
        const uid = String(b.userId ?? "");
        if (!r.prefs[uid]) return fail(409, "conflict", "This student has not saved a preference yet.");
        if (!r.unlocked.includes(uid)) r.unlocked.push(uid);
      }
    } else return bad("That change is not known.");
    return ok(admin(st, c));
  }
  if (method === "POST" && tail === "remind") return ok({ notified: c.people.filter((p) => listed(r, p.id) && !r.prefs[p.id]).length });
  if (method === "POST" && tail === "make") {
    if (isOpen(r)) return fail(409, "conflict", "Preferences are still open. Close them first.");
    if (r.status === "published") return fail(409, "conflict", "This schedule is published. Start the next period to make a new one.");
    if (typeof b.startDate === "string") r.startDate = b.startDate;
    if (typeof b.endDate === "string") r.endDate = b.endDate;
    if (Array.isArray(b.weekdays) && b.weekdays.length) st.weekdays = (b.weekdays as unknown[]).map(Number);
    if (typeof b.seatsPerSession === "number") st.seats = b.seatsPerSession;
    if (b.seats && typeof b.seats === "object") st.seats = Math.max(Number((b.seats as { morning?: number }).morning ?? 0), Number((b.seats as { evening?: number }).evening ?? 0)) || st.seats;
    if (Array.isArray(b.seatChanges)) st.seatChanges = b.seatChanges as W.ClinicSeatChange[];
    if (b.reroll) r.seed = (r.seed * 31 + 7) >>> 0;
    if (!b.keepHandMoves) r.edits = 0;
    r.teams = deal(st, r, c);
    r.status = "draft";
    r.madeAt = nowIso();
    return ok(preview(st, r, c));
  }
  if (tail === "place") {
    if (r.status !== "published" || !r.teams) return fail(409, "conflict", "Only the newest published schedule can be changed here.");
    const b0 = placeBoard(st, r, c);
    if (method === "GET") return ok(b0);
    const x = b as unknown as W.ClinicPlaceBody;
    if (x.action === "off") {
      const was = (r.extra ?? []).find((e) => e.date === x.date && x.userIds.includes(e.userId));
      r.extra = (r.extra ?? []).filter((e) => !(e.date === x.date && x.userIds.includes(e.userId)));
      return ok({ board: placeBoard(st, r, c), told: `Taken off ${dateLabel(x.date)}.`, undo: was ? [{ action: "add", userIds: x.userIds, date: x.date, batch: was.batch }] : [] } satisfies W.ClinicPlaceResult);
    }
    const stop = placeStop(b0, x.userIds, x.date, x.batch);
    if (stop) return fail(409, "conflict", stop);
    const warn = placeWarnings(b0, x.userIds, x.date, x.batch).filter((w) => !x.ok?.includes(w.code));
    if (warn.length) return fail(409, "conflict", warn.map((w) => w.text).join(" "));
    for (const u of x.userIds) {
      const from = x.instead?.[u];
      if (!from) r.extra = [...(r.extra ?? []), { userId: u, date: x.date, batch: x.batch }];
      else r.swap = [...(r.swap ?? []).filter((w) => !(w.userId === u && w.date === from)), { userId: u, from: (r.swap ?? []).find((w) => w.userId === u && w.date === from)?.from ?? from, date: x.date, batch: x.batch }];
    }
    const extra = x.userIds.filter((u) => !x.instead?.[u]);
    return ok({ board: placeBoard(st, r, c), told: `${x.userIds.map((u) => nameOf(c, u)).join(" and ")} ${x.userIds.length === 1 ? "comes" : "come"} on ${dateLabel(x.date)}, ${x.batch}.`, undo: extra.length ? [{ action: "off", userIds: extra, date: x.date }] : [] } satisfies W.ClinicPlaceResult);
  }
  if (tail === "preview" && method === "GET") return ok(preview(st, r, c));
  if (tail === "preview" && method === "PATCH") {
    if (r.status !== "draft" || !r.teams) return fail(409, "conflict", "There is no schedule to change. Make the schedule first.");
    const a = b.action;
    if (a === "discard") {
      r.teams = null;
      r.status = "closed";
      r.edits = 0;
      return ok(preview(st, r, c));
    }
    if (a === "move") {
      const to = r.teams.find((t) => t.key === b.toTeamKey);
      const from = teamOf(r, String(b.userId));
      if (!to || !from) return fail(404, "not_found", "That team was not found.");
      from.members = from.members.filter((id) => id !== b.userId);
      if (from.leadId === b.userId) from.leadId = null;
      to.members.push(String(b.userId));
    } else if (a === "lead") {
      const t = r.teams.find((x) => x.key === b.teamKey);
      if (!t?.members.includes(String(b.userId))) return bad("The lead must be in the team.");
      t.leadId = String(b.userId);
    } else if (a === "swapLead") {
      const x = r.teams.find((t) => t.key === b.a);
      const y = r.teams.find((t) => t.key === b.b);
      if (!x || !y || !x.leadId || !y.leadId) return fail(409, "conflict", "That change is not possible.");
      const [lx, ly] = [x.leadId, y.leadId];
      x.members = [...x.members.filter((id) => id !== lx), ly];
      y.members = [...y.members.filter((id) => id !== ly), lx];
      x.leadId = ly;
      y.leadId = lx;
    } else if (a === "visit") return fail(409, "conflict", "That date has no free seat. Pick another.");
    else return bad("That change is not known.");
    r.edits++;
    return ok(preview(st, r, c));
  }
  if (tail === "publish" && method === "POST") {
    if (r.status === "published") return ok({ published: 0, removed: 0, notified: 0, teams: r.teams?.length ?? 0, archived: 0, already: true });
    if (!r.teams) return fail(409, "conflict", "Make the schedule first.");
    for (const t of r.teams) t.teamId = `tm-${t.key}`;
    r.status = "published";
    r.publishedAt = nowIso();
    const people = r.teams.reduce((k, t) => k + t.members.length, 0);
    return ok({ published: r.teams.reduce((k, t) => k + t.members.length * t.days.length, 0), removed: 0, notified: b.notify === false ? 0 : people, teams: r.teams.length, archived: 0, already: false });
  }
  if (tail === "live" && method === "PATCH") {
    if (r.status !== "published" || !r.teams) return fail(409, "conflict", "Only the newest published schedule can be changed here.");
    const a = b.action;
    const uid = String(b.userId ?? "");
    if (a === "move") {
      const to = r.teams.find((t) => t.teamId === b.toTeamId);
      const from = teamOf(r, uid);
      if (!to || !from) return fail(404, "not_found", "That team was not found.");
      from.members = from.members.filter((id) => id !== uid);
      if (from.leadId === uid) from.leadId = null;
      to.members.push(uid);
    } else if (a === "lead") {
      const t = r.teams.find((x) => x.teamId === b.teamId);
      if (!t?.members.includes(uid)) return bad("The lead must be in the team.");
      t.leadId = uid;
    } else if (a === "swapLead") {
      // Round 15: the two leads trade teams (team ids here, not keys).
      const x = r.teams.find((t) => t.teamId === b.a);
      const y = r.teams.find((t) => t.teamId === b.b);
      if (!x || !y) return fail(404, "not_found", "That team was not found.");
      if (!x.leadId || !y.leadId) return fail(409, "conflict", "Both teams need a lead to swap. Pick a lead first.");
      const [lx, ly] = [x.leadId, y.leadId];
      x.members = [...x.members.filter((id) => id !== lx), ly];
      y.members = [...y.members.filter((id) => id !== ly), lx];
      x.leadId = ly;
      y.leadId = lx;
    } else if (a === "remove") {
      const t = teamOf(r, uid);
      if (t) t.members = t.members.filter((id) => id !== uid);
    } else if (a === "add") {
      const t = (typeof b.toTeamId === "string" ? r.teams.find((x) => x.teamId === b.toTeamId) : null) ?? [...r.teams].sort((x, y) => x.members.length - y.members.length)[0];
      if (!t) return fail(404, "not_found", "That team was not found.");
      t.members.push(uid);
    } else if (a === "chatLink") {
      const t = r.teams.find((x) => x.teamId === b.teamId);
      if (t) t.chatLink = typeof b.link === "string" && b.link ? b.link : null;
    } else if (a === "regive") {
      // "Give days again, same teams": the teams stay; the mock keeps its days.
      if (typeof b.keepUntil === "string" && b.keepUntil >= r.endDate) return fail(409, "conflict", "There are no OPD days after that date. Pick an earlier date.");
      const first = r.teams[0]?.members[0];
      if (b.check) return ok({ ...preview(st, r, c), regive: { changed: true, notified: 0, short: [], soon: first ? [{ date: r.startDate, batch: "morning", people: [{ userId: first, name: c.people.find((p) => p.id === first)?.name ?? null, phone: "9825012345", state: "new" }] }] : [] } });
    } else if (a === "visit") return fail(409, "conflict", "That date has passed, so it cannot be changed.");
    else return bad("That change is not known.");
    r.edits++;
    return ok(preview(st, r, c));
  }
  return null;
}
