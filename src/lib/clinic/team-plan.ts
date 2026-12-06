import type { ClinicBatch } from "@/lib/app-api/contract";
import type { GenDay } from "./opd";
import { daysBetween, weekday } from "./time";

/**
 * OPD by teams: the pure parts (no database, no clock). Teams are made from
 * the students of one time of day; teams then take turns, one team per OPD
 * day and time of day. Students with an approved fixed weekday come on that
 * weekday instead, as many times as their team comes.
 *
 * Team size rule (owner: "5 to 6, can be 7, not too much"): each team aims
 * for 6, never more than 7. With L leads and N students the sizes differ by
 * at most one. When N is more than 7 x L, nothing is made and the owner is
 * told how many more leads to pick.
 */

export const TEAM_RULE = { min: 5, target: 6, max: 7 } as const;

/** Brain parts, in the order they are used. A name is never used twice in a cohort. */
export const TEAM_NAMES: readonly string[] = [
  "Cortex", "Amygdala", "Hippocampus", "Thalamus", "Cerebellum", "Insula", "Striatum", "Pons",
  "Medulla", "Septum", "Fornix", "Tectum", "Cingulate", "Hypothalamus", "Pituitary", "Pineal",
  "Putamen", "Caudate", "Claustrum", "Uncus", "Precuneus", "Cuneus", "Tegmentum", "Habenula",
  "Mammillary", "Vermis", "Operculum", "Entorhinal", "Subiculum", "Dentate", "Nigra", "Raphe",
  "Locus", "Callosum", "Pallidum", "Accumbens",
].map((n) => `Team ${n}`);

/** The next `count` names not in `used`. After the list runs out: "Team Cortex 2", and so on. */
export function nextTeamNames(used: Iterable<string>, count: number): string[] {
  const taken = new Set([...used].map((n) => n.trim().toLowerCase()));
  const out: string[] = [];
  for (let round = 1; out.length < count && round < 100; round++) {
    for (const base of TEAM_NAMES) {
      if (out.length >= count) break;
      const name = round === 1 ? base : `${base} ${round}`;
      if (taken.has(name.toLowerCase())) continue;
      taken.add(name.toLowerCase());
      out.push(name);
    }
  }
  return out;
}

/** The fewest teams (leads) that keep every team at 7 or under. */
export function leadsNeeded(students: number): number {
  return students > 0 ? Math.ceil(students / TEAM_RULE.max) : 0;
}

/** The number of leads that gives teams closest to 6 (never over 7). */
export function suggestedLeads(students: number): number {
  if (students <= 0) return 0;
  return Math.max(leadsNeeded(students), Math.round(students / TEAM_RULE.target), 1);
}

export type BuildPerson = { userId: string; name: string | null };
export type BuiltTeam = { name: string; leadId: string | null; members: string[] };
export type BuildResult =
  | { ok: true; teams: BuiltTeam[]; sizes: number[]; small: boolean }
  | { ok: false; reason: "no_students" }
  | { ok: false; reason: "too_many"; students: number; leads: number; leadsNeeded: number; more: number }
  | { ok: false; reason: "bad_lead"; userId: string };

/**
 * Makes new teams from students not in a team yet (all of one time of day).
 * One team per lead; with no leads (students who joined later) as few teams as
 * keep each at 7 or under, with no lead yet. Deterministic: the same input
 * always gives the same teams (people sorted by name, then id, dealt in turn).
 */
export function buildTeams(input: { people: readonly BuildPerson[]; leadIds: readonly string[]; usedNames: Iterable<string> }): BuildResult {
  const people = [...new Map(input.people.map((p) => [p.userId, p])).values()].sort((a, b) => (a.name ?? "").localeCompare(b.name ?? "") || a.userId.localeCompare(b.userId));
  if (!people.length) return { ok: false, reason: "no_students" };
  const ids = new Set(people.map((p) => p.userId));
  const leads = [...new Set(input.leadIds)];
  for (const l of leads) if (!ids.has(l)) return { ok: false, reason: "bad_lead", userId: l };
  const n = people.length;
  const count = leads.length || leadsNeeded(n);
  if (n > count * TEAM_RULE.max) return { ok: false, reason: "too_many", students: n, leads: count, leadsNeeded: leadsNeeded(n), more: leadsNeeded(n) - count };
  // Leads in the order of the sorted people, so the result does not depend on tick order.
  const leadOrder = people.filter((p) => leads.includes(p.userId)).map((p) => p.userId);
  const sizes = Array.from({ length: count }, (_, i) => Math.floor(n / count) + (i < n % count ? 1 : 0));
  const names = nextTeamNames(input.usedNames, count);
  const teams: BuiltTeam[] = names.map((name, i) => ({ name, leadId: leadOrder[i] ?? null, members: leadOrder[i] ? [leadOrder[i]!] : [] }));
  const rest = people.filter((p) => !leads.includes(p.userId));
  let t = 0;
  for (const p of rest) {
    while (teams[t % count]!.members.length >= sizes[t % count]!) t++;
    teams[t % count]!.members.push(p.userId);
    t++;
  }
  return { ok: true, teams, sizes, small: n >= TEAM_RULE.min && Math.min(...sizes) < TEAM_RULE.min };
}

/* ----------------------------------------------------------- rotation */

export type RotMember = { userId: string; joinedOn?: string | null; blockedDates?: readonly string[]; fixedWeekday?: number | null };
export type RotTeam = { id: string; batch: ClinicBatch; position: number; members: readonly RotMember[] };
export type RotPublished = { userId: string; date: string; batch: ClinicBatch };

export type RotInput = {
  today: string;
  /** Days before this stay as published (the freeze window). */
  syncFrom: string;
  /** Open OPD days from today on (opdDays). */
  days: readonly GenDay[];
  teams: readonly RotTeam[];
  /** Published visits, past ones too (the rotation carries on from the last team that came). */
  published: readonly RotPublished[];
  /** Also plan days inside the freeze window that nobody has yet (the owner tapped Update). */
  fillEmpty?: boolean;
};

export type RotWant = { userId: string; date: string; batch: ClinicBatch; teamId: string; extra: boolean };
export type RotResult = {
  /** Which team comes on each open day (null: nobody planned, inside the freeze window). */
  turns: { date: string; batch: ClinicBatch; teamId: string | null; planned: boolean }[];
  /** Visits wanted on the planned days. */
  want: RotWant[];
  /** "date|batch" keys the plan may change. */
  planned: string[];
  /** The planned keys inside the freeze window, planned only because nobody had them yet (fill only, never remove). */
  filled: string[];
  /** Planned days with more people than seats. */
  overflow: { date: string; batch: ClinicBatch; seats: number; people: number }[];
  /** Fixed weekday students who could not get as many days as their team. */
  short: { userId: string; missing: number }[];
};

const dk = (date: string, batch: ClinicBatch) => `${date}|${batch}`;

/** The team most of a day's people belong to (ties: the earlier team). */
function dayTeam(people: readonly string[], teamOf: Map<string, RotTeam>): RotTeam | null {
  const count = new Map<RotTeam, number>();
  for (const u of people) {
    const t = teamOf.get(u);
    if (t) count.set(t, (count.get(t) ?? 0) + 1);
  }
  let best: RotTeam | null = null;
  for (const [t, c] of count) if (!best || c > count.get(best)! || (c === count.get(best)! && t.position < best.position)) best = t;
  return best;
}

export function planTeams(input: RotInput): RotResult {
  const teamOf = new Map<string, RotTeam>();
  for (const t of input.teams) for (const m of t.members) teamOf.set(m.userId, t);
  const byDay = new Map<string, string[]>();
  for (const p of input.published) byDay.set(dk(p.date, p.batch), [...(byDay.get(dk(p.date, p.batch)) ?? []), p.userId]);

  const turns: RotResult["turns"] = [];
  const want: RotWant[] = [];
  const planned: string[] = [];
  const filled: string[] = [];
  const overflow: RotResult["overflow"] = [];
  const short: RotResult["short"] = [];

  for (const batch of ["morning", "evening"] as const) {
    const order = input.teams.filter((t) => t.batch === batch && t.members.length > 0).sort((a, b) => a.position - b.position || a.id.localeCompare(b.id));
    if (!order.length) continue;
    const days = input.days.filter((d) => d.batch === batch && d.date >= input.today).sort((a, b) => a.date.localeCompare(b.date));
    // Carry on from the last team that came before the first open day.
    let next = 0;
    const history = [...byDay.keys()].filter((k) => k.endsWith(`|${batch}`) && k.slice(0, 10) < (days[0]?.date ?? input.today)).sort();
    for (let i = history.length - 1; i >= 0; i--) {
      const t = dayTeam(byDay.get(history[i]!)!, teamOf);
      if (t && order.includes(t)) {
        next = (order.indexOf(t) + 1) % order.length;
        break;
      }
    }
    const teamDays = new Map<string, GenDay[]>();
    const plannedDays: GenDay[] = [];
    for (const d of days) {
      const people = byDay.get(dk(d.date, batch)) ?? [];
      const plan = d.date >= input.syncFrom || (Boolean(input.fillEmpty) && people.length === 0);
      if (!plan) {
        const t = dayTeam(people, teamOf);
        if (t && order.includes(t)) next = (order.indexOf(t) + 1) % order.length;
        turns.push({ date: d.date, batch, teamId: t?.id ?? null, planned: false });
        continue;
      }
      const t = order[next]!;
      next = (next + 1) % order.length;
      turns.push({ date: d.date, batch, teamId: t.id, planned: true });
      planned.push(dk(d.date, batch));
      if (d.date < input.syncFrom) filled.push(dk(d.date, batch));
      plannedDays.push(d);
      teamDays.set(t.id, [...(teamDays.get(t.id) ?? []), d]);
    }

    const ok = (m: RotMember, date: string) => !(m.blockedDates ?? []).includes(date) && !(m.joinedOn && date < m.joinedOn);
    for (const t of order) {
      const mine = teamDays.get(t.id) ?? [];
      for (const m of t.members) {
        if (m.fixedWeekday === null || m.fixedWeekday === undefined) {
          for (const d of mine) if (ok(m, d.date)) want.push({ userId: m.userId, date: d.date, batch, teamId: t.id, extra: false });
          continue;
        }
        // Fixed weekday: the nearest free day on that weekday for each turn of the team.
        const cands = plannedDays.filter((d) => weekday(d.date) === m.fixedWeekday && ok(m, d.date));
        const used = new Set<string>();
        let missing = 0;
        for (const turn of mine) {
          let best: GenDay | null = null;
          for (const c of cands) {
            if (used.has(c.date)) continue;
            const dist = Math.abs(daysBetween(turn.date, c.date));
            if (!best || dist < Math.abs(daysBetween(turn.date, best.date))) best = c;
          }
          if (!best) {
            missing++;
            continue;
          }
          used.add(best.date);
        }
        for (const d of cands.filter((c) => used.has(c.date))) want.push({ userId: m.userId, date: d.date, batch, teamId: t.id, extra: true });
        if (missing) short.push({ userId: m.userId, missing });
      }
    }
    for (const d of plannedDays) {
      const n = want.filter((w) => w.batch === batch && w.date === d.date).length;
      if (n > d.seats) overflow.push({ date: d.date, batch, seats: d.seats, people: n });
    }
  }
  want.sort((a, b) => a.date.localeCompare(b.date) || a.batch.localeCompare(b.batch) || a.userId.localeCompare(b.userId));
  return { turns: turns.sort((a, b) => a.date.localeCompare(b.date) || a.batch.localeCompare(b.batch)), want, planned, filled, overflow, short };
}

/* --------------------------------------------------------------- diff */

export type LiveRow = { id: string; userId: string; date: string; batch: ClinicBatch; logged?: boolean };
export type PlanDiff = {
  insert: { userId: string; date: string; batch: ClinicBatch }[];
  remove: LiveRow[];
  rebatch: (LiveRow & { to: ClinicBatch })[];
};

/**
 * What to change in the published days so the planned days match `want`.
 * Only rows on planned days (and of students in a team, or of a time of day
 * that has teams) are touched; logged days are never touched. `onlyUsers`
 * limits the change to some students (one student's request or move).
 * `filled` days (empty days inside the freeze window) only get new rows:
 * the other time of day on that date is never looked at, so nothing
 * published inside the freeze window is removed or moved by filling it.
 */
export function diffPlan(input: { want: readonly RotWant[]; live: readonly LiveRow[]; planned: readonly string[]; filled?: readonly string[]; teamUsers: ReadonlySet<string>; teamBatches: ReadonlySet<ClinicBatch>; onlyUsers?: readonly string[] | null }): PlanDiff {
  const planned = new Set(input.planned);
  const filled = new Set(input.filled ?? []);
  const only = input.onlyUsers ? new Set(input.onlyUsers) : null;
  const inScope = (u: string) => !only || only.has(u);
  // A row on a planned date in the other time of day may move (the student switched), but not on a filled date.
  const plannedDate = new Set(input.planned.filter((k) => !filled.has(k)).map((k) => k.slice(0, 10)));
  const considered = input.live.filter((r) => !r.logged && inScope(r.userId) && (planned.has(dk(r.date, r.batch)) || plannedDate.has(r.date)) && (input.teamUsers.has(r.userId) || input.teamBatches.has(r.batch)));
  const consideredIds = new Set(considered.map((r) => r.id));
  const blockedDay = new Set(input.live.filter((r) => !consideredIds.has(r.id)).map((r) => `${r.userId}|${r.date}`));
  const wantBy = new Map(input.want.filter((w) => inScope(w.userId)).map((w) => [`${w.userId}|${w.date}`, w]));
  const out: PlanDiff = { insert: [], remove: [], rebatch: [] };
  const matched = new Set<string>();
  for (const r of considered) {
    const k = `${r.userId}|${r.date}`;
    const w = wantBy.get(k);
    if (!w || matched.has(k)) out.remove.push(r);
    else {
      matched.add(k);
      if (w.batch !== r.batch) out.rebatch.push({ ...r, to: w.batch });
    }
  }
  for (const [k, w] of wantBy) if (!matched.has(k) && !blockedDay.has(k)) out.insert.push({ userId: w.userId, date: w.date, batch: w.batch });
  return out;
}

/** Students whose days change in a diff. */
export function changedUsers(d: PlanDiff): string[] {
  return [...new Set([...d.insert.map((x) => x.userId), ...d.remove.map((x) => x.userId), ...d.rebatch.map((x) => x.userId)])].sort();
}
