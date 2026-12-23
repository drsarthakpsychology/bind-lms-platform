import type { ClinicBatch } from "@/lib/app-api/contract";
import { giveDays, planStats, type RoundInput, type RoundPlan } from "./round-plan";

/**
 * Travel partners are always together (owner): whoever changes team by hand takes them along, and
 * they come on the same days. Pure: the callers (rounds.ts, change-requests.ts) write and tell.
 *
 *   - days before `from` and logged days stay and count towards the visits each student needs,
 *   - a partner who stays where they are keeps their days, and the one who moves gets those days;
 *     when one of them has no free seat (or does not suit), all of them get new days together,
 *   - a student who needs more days than the partner gets the rest alone (both reach their number).
 */

/** The travel partners of a student, themselves left out. */
export const matesOf = (together: RoundInput["together"], userId: string): string[] => (together ?? []).find((g) => g.includes(userId))?.filter((u) => u !== userId) ?? [];

/** `redone`: partners who stay in their team but whose days had to change too. */
export type MovedTogether = { ok: true; plan: RoundPlan; redone: string[] } | { ok: false; why: "logged" | "room"; users: string[] };

/**
 * Moves students to teams (`to`: student -> team key; the same team only gives the days again).
 * `whole`: also refuse when somebody who moves would get fewer visits than they had.
 */
export function moveStudents(plan: RoundPlan, input: RoundInput, to: ReadonlyMap<string, string>, from: string, whole: boolean): MovedTogether {
  const users = [...to.keys()];
  const teams = plan.teams.map((t) => {
    const stay = t.members.filter((m) => !to.has(m) || to.get(m) === t.key);
    return { ...t, members: [...stay, ...users.filter((u) => to.get(u) === t.key && !stay.includes(u))], leadId: t.leadId && to.has(t.leadId) && to.get(t.leadId) !== t.key ? null : t.leadId };
  });
  const sideOf = new Map<string, ClinicBatch>(teams.flatMap((t) => t.members.map((m) => [m, t.batch] as const)));
  const fixed = new Set((input.fixedVisits ?? []).map((f) => `${f.userId}|${f.date}`));
  const stays = (v: { userId: string; date: string }) => v.date < from || fixed.has(`${v.userId}|${v.date}`);
  const total = (p: RoundPlan, u: string) => p.visits.filter((v) => v.userId === u).length;
  const strip = (p: RoundPlan, who: readonly string[]): RoundPlan => ({ ...p, visits: p.visits.filter((v) => !who.includes(v.userId) || stays(v)) });
  const ahead = (p: RoundPlan, u: string) => p.visits.filter((v) => v.userId === u && !stays(v)).map((v) => v.date);

  // Who shares days: travel partners on the same time of day. Everyone else is on their own.
  const units: string[][] = [];
  for (const u of users) {
    if (units.some((x) => x.includes(u))) continue;
    units.push([u, ...matesOf(input.together, u).filter((m) => sideOf.get(m) === sideOf.get(u))]);
  }
  units.sort((a, b) => b.length - a.length);
  for (const unit of units) {
    if (unit.length < 2) continue;
    const logged = unit.filter((u) => to.has(u) && (input.fixedVisits ?? []).some((f) => f.userId === u && f.date >= from && f.batch !== sideOf.get(u)));
    if (logged.length) return { ok: false, why: "logged", users: logged };
  }

  /** Days for `who`, only from `shared` first (null: the first of them picks). Null when somebody cannot have the shared days. */
  const share = (p: RoundPlan, unit: readonly string[], who: readonly string[], each: (u: string) => number, given: ReadonlySet<string> | null): RoundPlan | null => {
    const mine = input.students.filter((s) => unit.includes(s.userId));
    const away = [...new Set(mine.flatMap((s) => s.unavailable))].sort();
    const joined = mine.map((s) => s.joinedOn).filter((d): d is string => Boolean(d)).sort().at(-1) ?? null;
    const weekdays = [...new Set(mine.flatMap((s) => s.weekdays))].sort((a, b) => a - b);
    const all: RoundInput = { ...input, students: input.students.map((s) => (unit.includes(s.userId) ? { ...s, unavailable: away, joinedOn: joined, weekdays } : s)) };
    const batch = sideOf.get(unit[0]!)!;
    const need = (u: string) => Math.max(0, each(u) - total(p, u));
    // The one with the most days still to come first: the others only take days from theirs.
    const order = [...who].sort((a, b) => need(b) - need(a));
    let shared = given;
    let next = p;
    for (const [i, u] of order.entries()) {
      const later = order.length - 1 - i;
      const theirs = shared;
      const only: RoundInput = { ...all, days: all.days.map((d) => ({ ...d, seats: theirs && d.batch === batch && !theirs.has(d.date) ? 0 : d.seats - later })) };
      const want = need(u);
      next = giveDays(next, only, u, each(u), to.has(u));
      const got = ahead(next, u);
      if (theirs) {
        if (got.length < Math.min(want, theirs.size)) return null;
        if (got.length < want) next = giveDays(next, all, u, each(u), to.has(u));
      }
      shared ??= new Set(got);
    }
    return next;
  };

  const before = new Map(plan.people.map((p) => [p.userId, total(plan, p.userId)]));
  const redone: string[] = [];
  let next = strip({ ...plan, teams }, users);
  for (const unit of units) {
    const movers = unit.filter((u) => to.has(u));
    const anchors = unit.filter((u) => !to.has(u));
    const each = (u: string) => (to.has(u) ? plan.visitsEach : (before.get(u) ?? 0));
    const enough = (p: RoundPlan) => unit.every((u) => total(p, u) >= Math.min(each(u), whole || !to.has(u) ? (before.get(u) ?? 0) : 0));
    let done: RoundPlan | null = null;
    if (anchors.length) {
      // Partners who stay already share their days; the one with the most has them all.
      const most = [...anchors].sort((a, b) => ahead(next, b).length - ahead(next, a).length)[0]!;
      done = share(next, unit, movers, each, new Set(ahead(next, most)));
      if (done && !enough(done)) done = null;
    }
    if (!done) {
      done = share(strip(next, anchors), unit, unit, each, null);
      if (!done || (unit.length > 1 && !enough(done))) return { ok: false, why: "room", users: unit };
      const was = next;
      const now = done;
      redone.push(...anchors.filter((u) => ahead(was, u).sort().join() !== ahead(now, u).sort().join()));
    }
    next = done;
  }
  return { ok: true, plan: { ...next, stats: planStats(next, input) }, redone };
}
