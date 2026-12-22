import { useQuery } from "@tanstack/react-query";

import type * as W from "@/api/contract";
import { api } from "@/auth";
import { arr, bool, num, obj, str, strOr } from "@/admin/safe";
import { clinicKeys, cohortStore } from "./api";

/**
 * OPD by teams (docs/app/API_CONTRACT_CLINIC.md, "OPD teams"): my team and my
 * fixed day request for students; teams, day requests and the team schedule
 * for the admin. Every answer goes through the readers below, so a missing
 * field never breaks a screen. A server without these routes (older server)
 * or before the database step answers `ready: false`: nothing new shows.
 */

type Raw = Record<string, unknown>;
const enc = encodeURIComponent;
const BATCHES = ["morning", "evening"] as const;
const batchOr = (v: unknown): W.ClinicBatch | null => (BATCHES.includes(v as W.ClinicBatch) ? (v as W.ClinicBatch) : null);
const REQ = ["pending", "approved", "rejected", "withdrawn"] as const;
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

export const DEFAULT_TIMES: W.ClinicBatchTimes = { morning: { start: "11:00", end: "14:00" }, evening: { start: "17:00", end: "20:00" } };
export const WEEKDAY_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

/* ------------------------------------------------------------ readers */

export function readTimes(v: unknown): W.ClinicBatchTimes {
  const t = obj(v);
  const one = (b: W.ClinicBatch) => {
    const x = obj(t[b]);
    return { start: HHMM.test(str(x.start)) ? str(x.start) : DEFAULT_TIMES[b].start, end: HHMM.test(str(x.end)) ? str(x.end) : DEFAULT_TIMES[b].end };
  };
  return { morning: one("morning"), evening: one("evening") };
}

export function readRequest(v: unknown): W.ClinicDayRequest | null {
  const r = obj(v);
  if (!str(r.id)) return null;
  return {
    id: str(r.id),
    weekday: Math.min(6, Math.max(0, Math.floor(num(r.weekday)))),
    reason: strOr(r.reason),
    status: REQ.includes(r.status as W.ClinicDayRequestStatus) ? (r.status as W.ClinicDayRequestStatus) : "pending",
    decisionNote: strOr(r.decisionNote),
    createdAt: str(r.createdAt),
    decidedAt: strOr(r.decidedAt),
  };
}

export function readMyTeam(v: unknown): W.ClinicMyTeam & W.ClinicMyTeamRoundFields {
  const d = obj(v);
  const t = d.team ? obj(d.team) : null;
  const lead = t?.lead ? obj(t.lead) : null;
  return {
    v: 1,
    ready: bool(d.ready),
    cohortId: strOr(d.cohortId),
    batch: batchOr(d.batch),
    times: readTimes(d.times),
    team: t && str(t.id)
      ? {
          id: str(t.id),
          name: str(t.name, "Team"),
          batch: batchOr(t.batch) ?? "morning",
          lead: lead && str(lead.userId) ? { userId: str(lead.userId), name: strOr(lead.name) } : null,
          members: arr<Raw>(t.members).map((m) => ({ userId: str(obj(m).userId), name: strOr(obj(m).name), lead: bool(obj(m).lead) })),
        }
      : null,
    request: readRequest(d.request),
    canRequest: bool(d.canRequest),
    // OPD rounds (absent on older servers): "round" when the schedule is made from preferences.
    ...(d.mode === "round" || d.mode === "rotation" ? { mode: d.mode } : {}),
  };
}

const readSync = (v: unknown): W.ClinicScheduleSync | null => {
  if (!v || typeof v !== "object") return null;
  const s = obj(v);
  return { added: num(s.added), removed: num(s.removed), moved: num(s.moved), notified: num(s.notified), newTeams: arr<string>(s.newTeams).map((x) => str(x)) };
};

export function readTeams(v: unknown): W.ClinicTeamsView & W.ClinicTeamsModeFields {
  const d = obj(v);
  const rule = obj(d.rule);
  return {
    v: 1,
    ready: bool(d.ready),
    cohortId: str(d.cohortId),
    times: readTimes(d.times),
    rule: { min: num(rule.min, 5), target: num(rule.target, 6), max: num(rule.max, 7) },
    teams: arr<Raw>(d.teams).map((t) => ({
      id: str(t.id),
      name: str(t.name, "Team"),
      batch: batchOr(t.batch) ?? "morning",
      position: num(t.position),
      leadId: strOr(t.leadId),
      members: arr<Raw>(t.members).map((m) => ({ userId: str(m.userId), name: strOr(m.name), roll: strOr(m.roll), lead: bool(m.lead), fixedWeekday: m.fixedWeekday === null || m.fixedWeekday === undefined ? null : num(m.fixedWeekday), batchMismatch: bool(m.batchMismatch) })),
      days: num(t.days),
      small: bool(t.small),
      big: bool(t.big),
    })),
    students: arr<Raw>(d.students).map((s) => ({ userId: str(s.userId), name: strOr(s.name), roll: strOr(s.roll), batch: batchOr(s.batch), teamId: strOr(s.teamId) })),
    waiting: arr<Raw>(d.waiting).flatMap((w) => {
      const batch = batchOr(w.batch);
      return batch ? [{ batch, count: num(w.count), suggestedLeads: num(w.suggestedLeads), leadsNeeded: num(w.leadsNeeded), hasTeams: bool(w.hasTeams) }] : [];
    }),
    ...(Array.isArray(d.notDoing) ? { notDoing: arr<Raw>(d.notDoing).filter((s) => str(s.userId)).map((s) => ({ userId: str(s.userId), name: strOr(s.name), roll: strOr(s.roll) })) } : {}),
    ...(d.mode === "round" || d.mode === "rotation" ? { mode: d.mode } : {}),
  };
}

export function readTeamsResult(v: unknown): W.ClinicTeamsResult {
  const d = obj(v);
  return { view: readTeams(d.view), sync: readSync(d.sync) };
}

export function readQueue(v: unknown): { v: 1; ready: boolean; requests: (W.ClinicDayRequestQueue["requests"][number] & { kind?: W.ClinicDayRequestRoundFields["kind"] })[] } {
  const d = obj(v);
  return {
    v: 1,
    ready: bool(d.ready),
    requests: arr<Raw>(d.requests).flatMap((r) => {
      const base = readRequest(r);
      const kind = r.kind === "date" || r.kind === "batch" || r.kind === "other" || r.kind === "weekday" ? r.kind : undefined;
      return base ? [{ ...base, userId: str(r.userId), name: strOr(r.name), roll: strOr(r.roll), batch: batchOr(r.batch), teamName: strOr(r.teamName), warning: strOr(r.warning), ...(kind ? { kind } : {}) }] : [];
    }),
  };
}

export function readSchedule(v: unknown): W.ClinicTeamSchedule {
  const d = obj(v);
  const key = (x: Raw) => ({ date: str(x.date), batch: batchOr(x.batch) ?? "morning" });
  return {
    v: 1,
    ready: bool(d.ready),
    cohortId: str(d.cohortId),
    teamsOn: bool(d.teamsOn),
    today: str(d.today),
    freezeUntil: str(d.freezeUntil),
    days: arr<Raw>(d.days).map((x) => {
      const team = x.team ? obj(x.team) : null;
      return {
        ...key(x),
        weekday: num(x.weekday),
        seats: num(x.seats),
        team: team && str(team.id) ? { id: str(team.id), name: str(team.name, "Team") } : null,
        frozen: bool(x.frozen),
        people: arr<Raw>(x.people).map((p) => ({ userId: str(p.userId), name: strOr(p.name), teamName: strOr(p.teamName), extra: bool(p.extra) })),
      };
    }),
    pending: arr<Raw>(d.pending).map((c) => ({ userId: str(c.userId), name: strOr(c.name), added: arr<string>(c.added).map((x) => str(x)), removed: arr<string>(c.removed).map((x) => str(x)) })),
    overflow: arr<Raw>(d.overflow).map((o) => ({ ...key(o), seats: num(o.seats), people: num(o.people) })),
    short: arr<Raw>(d.short).map((s) => ({ userId: str(s.userId), name: strOr(s.name), missing: num(s.missing) })),
    unplaced: num(d.unplaced),
  };
}

/* -------------------------------------------------------------- words */

/** "11:00" as "11 am", "14:00" as "2 pm", "17:30" as "5:30 pm". */
export function clock12(t: string): string {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
}
export const timesLine = (times: W.ClinicBatchTimes, b: W.ClinicBatch) => `${clock12(times[b].start)} to ${clock12(times[b].end)}`;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-12-08|morning" as "Tue 8 Dec, morning". */
export function dayKeyLabel(k: string): string {
  const [date = "", batch = ""] = k.split("|");
  const [y = 2000, mo = 1, d = 1] = date.split("-").map(Number);
  const wd = new Date(Date.UTC(y, mo - 1, d)).getUTCDay();
  return `${WEEKDAY_SHORT[wd]} ${d} ${MONTHS[mo - 1]}${batch ? `, ${batch}` : ""}`;
}

/**
 * What a move does, said before the tap: a team of the other time of day also
 * changes the student's time of day, and their OPD days change (from the end of
 * the freeze window, when known).
 */
export function moveLine(name: string, to: Pick<W.ClinicTeam, "name" | "batch">, from: W.ClinicBatch | null, times: W.ClinicBatchTimes, freezeUntil: string | null): string {
  const when = freezeUntil ? ` from ${dayKeyLabel(freezeUntil)} on` : "";
  const head = from && from !== to.batch ? `${name}'s time of day changes to ${to.batch} (${timesLine(times, to.batch)}). ` : "";
  return `${head}Their OPD days change to ${to.name}'s days${when}. Days before that stay. They get a notice.`;
}

/** What taking a student out of a team does. */
export function removeLine(name: string, team: string): string {
  return `${name} leaves ${team} and waits under Not in a team. Their OPD days stay as they are until they join a team.`;
}

export function syncLine(s: W.ClinicScheduleSync | null): string {
  if (!s) return "Saved";
  const parts: string[] = [];
  if (s.newTeams.length) parts.push(`New ${s.newTeams.length === 1 ? "team" : "teams"}: ${s.newTeams.join(", ")}`);
  if (s.added + s.removed + s.moved) parts.push(`${s.added} OPD days added, ${s.removed} removed`);
  if (s.notified) parts.push(`${s.notified} told`);
  return parts.length ? parts.join(". ") : "Saved. No days changed";
}

/* ---------------------------------------------------------- queries */

/** Never fails: an older server (404) or a missing database step reads as "not ready". */
async function softGet(path: string, query?: Record<string, string | undefined>): Promise<unknown> {
  try {
    return await api.get<unknown>(path, query ? { query } : undefined);
  } catch {
    return { ready: false };
  }
}

export const teamKeys = { mine: [...clinicKeys.all, "team"] as const };
const ak = (part: string, arg = "") => ["admin", "clinic", part, cohortStore.get().id ?? "", arg] as const;
const cq = (extra?: Record<string, string | undefined>) => ({ cohort: cohortStore.get().id ?? undefined, ...extra });

export const teamQo = {
  mine: () => ({ queryKey: teamKeys.mine, queryFn: async () => readMyTeam(await softGet("/clinic/opd/team", { mode: "round" })) }),
  teams: () => ({ queryKey: ak("teams"), queryFn: async () => readTeams(await api.get<unknown>("/clinic/admin/opd/teams", { query: cq() })) }),
  requests: (status: "pending" | "all") => ({ queryKey: ak("day-requests", status), queryFn: async () => readQueue(await api.get<unknown>("/clinic/admin/opd/day-requests", { query: cq({ status }) })) }),
  schedule: () => ({ queryKey: ak("team-schedule"), queryFn: async () => readSchedule(await api.get<unknown>("/clinic/admin/opd/schedule", { query: cq() })) }),
};

export const useMyTeam = () => useQuery(teamQo.mine());
export function useTeamsAdmin() {
  cohortStore.use((s) => s.id);
  return useQuery(teamQo.teams());
}
export function useDayRequests(status: "pending" | "all") {
  cohortStore.use((s) => s.id);
  return useQuery(teamQo.requests(status));
}
export function useTeamSchedule() {
  cohortStore.use((s) => s.id);
  return useQuery(teamQo.schedule());
}

/* ------------------------------------------------------------ calls */

export const teamCalls = {
  ask: async (body: W.ClinicDayRequestBody) => readMyTeam(await api.post<unknown>("/clinic/opd/day-request", body)),
  withdraw: async (id: string) => readMyTeam(await api.del<unknown>(`/clinic/opd/day-request/${enc(id)}`)),
};

export const adminTeamCalls = {
  make: async (body: W.ClinicBuildTeamsBody) => readTeamsResult(await api.post<unknown>("/clinic/admin/opd/teams", body)),
  change: async (body: W.ClinicTeamEditBody) => readTeamsResult(await api.patch<unknown>("/clinic/admin/opd/teams", body)),
  decide: (id: string, body: W.ClinicDayDecisionBody) => api.post<unknown>(`/clinic/admin/opd/day-requests/${enc(id)}`, body),
  saveTimes: async (body: W.ClinicTimesBody) => readTimes(await api.put<unknown>("/clinic/admin/opd/times", body)),
  update: async (cohortId: string) => readSync(obj(await api.post<unknown>("/clinic/admin/opd/schedule", { cohortId })).sync),
};
