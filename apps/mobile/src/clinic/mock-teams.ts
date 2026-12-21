/**
 * SAMPLE OPD teams for the browser build (EXPO_PUBLIC_API_MODE=mock): my team
 * and my same-day-every-week request, the admin's teams, the request queue,
 * the OPD times and the team schedule. Answers in the server's shapes
 * (the `Clinic*` types in src/api/contract.ts, OPD teams). Called only from
 * ./mock.ts, which the app's mock server loads in mock builds, so a release
 * build carries none of it. People and teams are the made-up students of
 * ./mock.ts.
 */
import type { RawResponse } from "@/api/client";
import type * as W from "@/api/contract";
import { addDays } from "./logic";

type B = W.ClinicBatch;
type Person = { id: string; name: string; roll: string; batch: B | null };
type Team = { id: string; name: string; batch: B; leadId: string | null; members: string[] };
type Req = { id: string; userId: string; weekday: number; reason: string; status: W.ClinicDayRequestStatus; decisionNote: string | null; createdAt: string; decidedAt: string | null };
type T = { teams: Team[]; reqs: Req[]; times: W.ClinicBatchTimes; seq: number; /** Names the schedule has not caught up with (shown as "what Update schedule would change"). */ dirty: Set<string>; applied: boolean };

const RULE = { min: 1, target: 6, max: 999 };
const DEFAULT_TIMES: W.ClinicBatchTimes = { morning: { start: "11:00", end: "14:00" }, evening: { start: "17:00", end: "20:00" } };
const FREEZE_DAYS = 2;
/** OPD runs Monday, Wednesday and Friday (the mock timetable's days). */
const OPD_WEEKDAYS = [1, 3, 5];

let t: T | null = null;
export function resetTeamsMock() {
  t = null;
}

const ok = <X,>(data: X): RawResponse => ({ status: 200, json: { ok: true, data } });
const fail = (status: number, code: string, message: string): RawResponse => ({ status, json: { ok: false, error: { code, message } } });
const bad = (m: string) => fail(400, "bad_request", m);
const missing = () => fail(404, "not_found", "That could not be found.");
const wd = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();

function fresh(people: Person[], now: string): T {
  const of = (b: B) => people.filter((p) => p.batch === b).map((p) => p.id);
  const morning = of("morning");
  const evening = of("evening");
  const teams: Team[] = [];
  if (morning.length) teams.push({ id: "tm1", name: "Team Cortex", batch: "morning", leadId: morning[0]!, members: morning });
  if (evening.length) teams.push({ id: "tm2", name: "Team Synapse", batch: "evening", leadId: evening[0]!, members: evening });
  const other = people.find((p) => p.batch === "morning" && p.id !== morning[0]);
  const reqs: Req[] = other ? [{ id: "rq1", userId: other.id, weekday: 3, reason: "A part time job on the other days", status: "pending", decisionNote: null, createdAt: `${now}T09:00:00.000Z`, decidedAt: null }] : [];
  return { teams, reqs, times: DEFAULT_TIMES, seq: 3, dirty: new Set(), applied: true };
}

export type TeamsCtx = {
  method: string;
  seg: string[];
  query: Record<string, string>;
  body: Record<string, unknown>;
  who: string;
  /** The cohort the admin is looking at, and its students. */
  cohortId: string;
  people: Person[];
  /** Students of the other cohorts (the OPD invite list tells "not in this cohort" apart). */
  others?: Person[];
  /** The signed-in student. */
  me: string;
  today: string;
};

const nameOf = (people: Person[], id: string) => people.find((p) => p.id === id)?.name ?? null;
const reqOut = (r: Req): W.ClinicDayRequest => ({ id: r.id, weekday: r.weekday, reason: r.reason, status: r.status, decisionNote: r.decisionNote, createdAt: r.createdAt, decidedAt: r.decidedAt });
const teamOf = (s: T, userId: string) => s.teams.find((x) => x.members.includes(userId)) ?? null;
const fixedDay = (s: T, userId: string) => s.reqs.find((r) => r.userId === userId && r.status === "approved")?.weekday ?? null;

function myTeam(s: T, c: TeamsCtx): W.ClinicMyTeam {
  const p = c.people.find((x) => x.id === c.me);
  const team = teamOf(s, c.me);
  const mine = [...s.reqs].filter((r) => r.userId === c.me && r.status !== "withdrawn").sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0] ?? null;
  return {
    v: 1,
    ready: true,
    cohortId: c.cohortId,
    batch: p?.batch ?? null,
    times: s.times,
    team: team
      ? { id: team.id, name: team.name, batch: team.batch, lead: team.leadId ? { userId: team.leadId, name: nameOf(c.people, team.leadId) } : null, members: team.members.map((id) => ({ userId: id, name: nameOf(c.people, id), lead: id === team.leadId })) }
      : null,
    request: mine ? reqOut(mine) : null,
    canRequest: !mine || mine.status === "rejected",
  };
}

function view(s: T, c: TeamsCtx): W.ClinicTeamsView {
  const inTeam = new Set(s.teams.flatMap((x) => x.members));
  const waiting = (["morning", "evening"] as const).map((batch) => {
    const n = c.people.filter((p) => p.batch === batch && !inTeam.has(p.id)).length;
    return { batch, count: n, suggestedLeads: n > 0 ? Math.max(1, Math.round(n / RULE.target)) : 0, leadsNeeded: n > 0 ? 1 : 0, hasTeams: s.teams.some((x) => x.batch === batch) };
  });
  return {
    v: 1,
    ready: true,
    cohortId: c.cohortId,
    times: s.times,
    rule: RULE,
    teams: s.teams.map((x, i) => ({
      id: x.id,
      name: x.name,
      batch: x.batch,
      position: i,
      leadId: x.leadId,
      members: x.members.map((id) => {
        const p = c.people.find((q) => q.id === id);
        return { userId: id, name: p?.name ?? null, roll: p?.roll ?? null, lead: id === x.leadId, fixedWeekday: fixedDay(s, id), batchMismatch: !!p?.batch && p.batch !== x.batch };
      }),
      days: OPD_WEEKDAYS.length,
      small: x.members.length < RULE.min,
      big: x.members.length > RULE.max,
    })),
    students: c.people.map((p) => ({ userId: p.id, name: p.name, roll: p.roll, batch: p.batch, teamId: teamOf(s, p.id)?.id ?? null })),
    waiting: waiting.filter((w) => w.count > 0 || w.hasTeams),
  };
}

function sync(s: T, apply: boolean): W.ClinicScheduleSync {
  const n = s.dirty.size;
  if (apply) {
    s.dirty.clear();
    s.applied = true;
  }
  return { added: n, removed: n ? 1 : 0, moved: 0, notified: n, newTeams: [] };
}

function schedule(s: T, c: TeamsCtx): W.ClinicTeamSchedule {
  const freezeUntil = addDays(c.today, FREEZE_DAYS);
  const days: W.ClinicScheduleDay[] = [];
  const seen: Record<string, number> = { morning: 0, evening: 0 };
  for (let i = -3; i < 18; i++) {
    const date = addDays(c.today, i);
    if (!OPD_WEEKDAYS.includes(wd(date))) continue;
    for (const batch of ["morning", "evening"] as const) {
      const ts = s.teams.filter((x) => x.batch === batch);
      const team = ts.length ? ts[seen[batch]!++ % ts.length]! : null;
      days.push({
        date,
        weekday: wd(date),
        batch,
        seats: 3,
        team: team ? { id: team.id, name: team.name } : null,
        frozen: date <= freezeUntil,
        people: (team?.members ?? []).map((id) => ({ userId: id, name: nameOf(c.people, id), teamName: team!.name, extra: false })),
      });
    }
  }
  const dirty = [...s.dirty];
  return {
    v: 1,
    ready: true,
    cohortId: c.cohortId,
    teamsOn: s.teams.length > 0,
    today: c.today,
    freezeUntil,
    days,
    pending: dirty.map((id) => ({ userId: id, name: nameOf(c.people, id), added: [`${addDays(c.today, 5)}|${teamOf(s, id)?.batch ?? "morning"}`], removed: [] })),
    overflow: [],
    short: [],
    unplaced: c.people.filter((p) => p.batch && !teamOf(s, p.id)).length,
  };
}

/** Answers an OPD teams route, or null when the path is not one. Writes by the admin were already checked for rights by the caller. */
export function teamsRoute(c: TeamsCtx): RawResponse | null {
  const { method, seg } = c;
  const adminSide = seg[1] === "admin";
  const rest = adminSide ? seg.slice(2) : seg.slice(1);
  if (rest[0] !== "opd") return null;
  const route = rest.slice(1);
  const known = adminSide ? ["teams", "times", "day-requests", "schedule"] : ["team", "day-request"];
  if (!known.includes(route[0] ?? "")) return null;
  const s = (t ??= fresh(c.people, c.today));
  const b = c.body;

  if (!adminSide) {
    if (c.who !== "student") return fail(403, "forbidden", "This is for students.");
    if (method === "GET" && route[0] === "team" && route.length === 1) return ok(myTeam(s, c));
    if (method === "POST" && route[0] === "day-request" && route.length === 1) {
      const weekday = Number(b.weekday);
      const reason = typeof b.reason === "string" ? b.reason.trim() : "";
      if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) return bad("Pick a day of the week.");
      if (reason.length < 3) return bad("Say why in a few words.");
      if (!myTeam(s, c).canRequest) return fail(409, "conflict", "You already have a request.");
      s.reqs.push({ id: `rq${s.seq++}`, userId: c.me, weekday, reason: reason.slice(0, 200), status: "pending", decisionNote: null, createdAt: new Date().toISOString(), decidedAt: null });
      return ok(myTeam(s, c));
    }
    if (method === "DELETE" && route[0] === "day-request" && route.length === 2) {
      const r = s.reqs.find((x) => x.id === route[1] && x.userId === c.me);
      if (!r) return missing();
      if (r.status !== "pending" && r.status !== "approved") return fail(409, "conflict", "That request is already closed.");
      r.status = "withdrawn";
      s.dirty.add(c.me);
      return ok(myTeam(s, c));
    }
    return null;
  }

  if (method === "GET" && route[0] === "teams") return ok(view(s, c));
  if (method === "GET" && route[0] === "day-requests") {
    const all = c.query.status === "all";
    const rows = s.reqs.filter((r) => all || r.status === "pending").filter((r) => c.people.some((p) => p.id === r.userId));
    return ok<W.ClinicDayRequestQueue>({
      v: 1,
      ready: true,
      requests: rows.map((r) => {
        const p = c.people.find((x) => x.id === r.userId)!;
        const team = teamOf(s, r.userId);
        return { ...reqOut(r), userId: r.userId, name: p.name, roll: p.roll, batch: p.batch, teamName: team?.name ?? null, warning: team && r.weekday === 2 ? "Their team does not meet on this day." : null };
      }),
    });
  }
  if (method === "GET" && route[0] === "schedule") return ok(schedule(s, c));

  if (method === "POST" && route[0] === "schedule") {
    return ok({ sync: sync(s, true) });
  }
  if (method === "PUT" && route[0] === "times") {
    const times = b.times as W.ClinicBatchTimes | undefined;
    const hhmm = /^([01]\d|2[0-3]):[0-5]\d$/;
    const good = (x?: { start: string; end: string }) => !!x && hhmm.test(x.start) && hhmm.test(x.end) && x.start < x.end;
    if (!times || !good(times.morning) || !good(times.evening)) return bad("Give a start and an end for each time of day, start before end.");
    s.times = { morning: { ...times.morning }, evening: { ...times.evening } };
    return ok({ v: 1, times: s.times });
  }
  if (method === "POST" && route[0] === "day-requests" && route.length === 2) {
    const r = s.reqs.find((x) => x.id === route[1]);
    if (!r) return missing();
    if (r.status !== "pending") return fail(409, "conflict", "That request is already decided.");
    const decision = b.decision;
    if (decision !== "approve" && decision !== "reject") return bad("Approve or reject.");
    r.status = decision === "approve" ? "approved" : "rejected";
    r.decisionNote = typeof b.note === "string" && b.note.trim() ? b.note.trim().slice(0, 200) : null;
    r.decidedAt = new Date().toISOString();
    if (decision === "approve") s.dirty.add(r.userId);
    return ok({ id: r.id, status: r.status });
  }
  if (method === "POST" && route[0] === "teams") {
    const batch = b.batch;
    const leadIds = Array.isArray(b.leadIds) ? b.leadIds.map(String) : [];
    if (batch !== "morning" && batch !== "evening") return bad("Pick morning or evening.");
    if (!leadIds.length) return bad("Pick at least one lead.");
    const inTeam = new Set(s.teams.flatMap((x) => x.members));
    const pool = c.people.filter((p) => p.batch === batch && !inTeam.has(p.id));
    if (!pool.length) return fail(409, "conflict", "Nobody is waiting for a team in this time of day.");
    const leads = leadIds.filter((id) => pool.some((p) => p.id === id));
    if (!leads.length) return bad("Leads must be from the students waiting.");
    const made: Team[] = leads.map((id) => ({ id: `tm${s.seq++}`, name: `Team ${s.teams.length + 1 + leads.indexOf(id)}`, batch, leadId: id, members: [id] }));
    pool.filter((p) => !leads.includes(p.id)).forEach((p, i) => made[i % made.length]!.members.push(p.id));
    s.teams.push(...made);
    made.forEach((x) => x.members.forEach((id) => s.dirty.add(id)));
    return ok<W.ClinicTeamsResult>({ view: view(s, c), sync: { ...sync(s, false), newTeams: made.map((x) => x.name) } });
  }
  if (method === "PATCH" && route[0] === "teams") {
    const team = s.teams.find((x) => x.id === b.teamId);
    if (!team) return missing();
    if (b.action === "rename") {
      const name = typeof b.name === "string" ? b.name.trim() : "";
      if (!name) return bad("Give the team a name.");
      team.name = name.slice(0, 40);
    } else if (b.action === "lead") {
      if (!team.members.includes(String(b.userId))) return bad("The lead must be in the team.");
      team.leadId = String(b.userId);
    } else if (b.action === "move") {
      const id = String(b.userId);
      const from = teamOf(s, id);
      if (!c.people.some((p) => p.id === id)) return missing();
      if (from) {
        from.members = from.members.filter((m) => m !== id);
        if (from.leadId === id) from.leadId = from.members[0] ?? null;
      }
      team.members.push(id);
      s.dirty.add(id);
    } else return bad("That change is not known.");
    return ok<W.ClinicTeamsResult>({ view: view(s, c), sync: sync(s, false) });
  }
  return null;
}
