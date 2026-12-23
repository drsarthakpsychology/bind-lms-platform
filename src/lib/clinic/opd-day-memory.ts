import "server-only";
import type { ClinicBatch } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { must, todayOf, type Db } from "./data";
import { planStats, type PlanPerson, type PlanVisit, type RoundPlan } from "./round-plan";
import { internals, loadRounds, publishedRound } from "./rounds";
import type { AssignmentRow } from "./types";

/**
 * What a decision did to students' OPD days, kept so "Take back" can put them back exactly.
 *
 * An approved OPD leave (and an accepted case PDF) lets the published schedule repair itself
 * (rounds.ts repairPublished): days move or go. `rememberDays` looks at the student's published
 * days and their visits in the plan before and after, and answers the difference. It is stored on
 * a history row (clinic_opd_events, `facts`) or on the change request itself, and `giveBackDays`
 * undoes it: the same rows come back with the same ids, the days given in their place go.
 * Both run inside the batch's lock (./schedule-lock.ts), so another admin's change is never in it.
 *
 * A new day the student already came to stays, with its attendance, in place of the old one.
 * Anything else that changed since (a hand move, cases sent for the new day, no seat left)
 * refuses with plain words and changes nothing.
 */

type DayRow = AssignmentRow & Record<string, unknown>;
export type DayMemory = {
  /** Published days that went, as they were stored. */
  removed: DayRow[];
  /** Published days that came. */
  added: Pick<DayRow, "id" | "date" | "batch">[];
  /** The same change in the published plan. */
  lost: PlanVisit[];
  gained: PlanVisit[];
  /** When it was remembered: a day the schedule found later for one of `lost` is newer than this. */
  at?: string;
};
export type UserDays = { userId: string; mem: DayMemory };
/** Days given in place of an old one that the student already came to: they stay. */
export type KeptDay = { userId: string; date: string; instead: string | null };

export const fmtDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const NONE: DayMemory = { removed: [], added: [], lost: [], gained: [] };
export const isEmptyMemory = (m: DayMemory | null | undefined): boolean => !m || (!m.removed.length && !m.added.length && !m.lost.length && !m.gained.length);

/** One line for the days that stay: "They came on Tue 5 Jan, so that day and its attendance stay." */
export function keptLine(kept: readonly Pick<KeptDay, "date">[]): string {
  const days = [...new Set(kept.map((k) => k.date))].sort().map(fmtDay);
  return !days.length ? "" : days.length === 1 ? ` They came on ${days[0]}, so that day and its attendance stay.` : ` They came on ${days.join(", ")}, so those days and their attendance stay.`;
}

const daysOf = async (db: Db, cohortId: string, userId: string): Promise<DayRow[]> =>
  must(await db.from("clinic_opd_assignments").select("*").eq("cohort_id", cohortId).eq("user_id", userId).eq("state", "published"), [] as DayRow[]).map((r) => ({ ...r }));

async function visitsOf(db: Db, cohortId: string, userId: string): Promise<PlanVisit[]> {
  const rounds = await loadRounds(db, cohortId).catch(() => null);
  return (rounds ? publishedRound(rounds)?.plan?.visits ?? [] : []).filter((v) => v.userId === userId).map((v) => ({ ...v }));
}

type Picture = { rows: DayRow[]; visits: PlanVisit[] };
const picture = async (db: Db, cohortId: string, userId: string): Promise<Picture> => ({ rows: await daysOf(db, cohortId, userId), visits: await visitsOf(db, cohortId, userId) });

function between(a: Picture, b: Picture, at: string): DayMemory {
  const rowKey = (r: Pick<DayRow, "id" | "date" | "batch">) => `${r.id}|${r.date}|${r.batch}`;
  const visitKey = (v: PlanVisit) => `${v.date}|${v.batch}|${v.teamKey}`;
  const had = new Set(a.rows.map(rowKey));
  const has = new Set(b.rows.map(rowKey));
  const hadV = new Set(a.visits.map(visitKey));
  const hasV = new Set(b.visits.map(visitKey));
  return {
    removed: a.rows.filter((r) => !has.has(rowKey(r))),
    added: b.rows.filter((r) => !had.has(rowKey(r))).map((r) => ({ id: r.id, date: r.date, batch: r.batch })),
    lost: a.visits.filter((v) => !hasV.has(visitKey(v))),
    gained: b.visits.filter((v) => !hadV.has(visitKey(v))),
    at,
  };
}

/** Runs `change` and answers what it did to this student's OPD days. Call it inside the batch's lock. */
export async function rememberDays(db: Db, cohortId: string, userId: string, change: () => Promise<unknown>): Promise<DayMemory> {
  return (await rememberAll(db, cohortId, [userId], change))[0]!.mem;
}

/** The same for several students moved together. When `change` fails, what it already did to their days is undone. */
export async function rememberAll(db: Db, cohortId: string, userIds: readonly string[], change: () => Promise<unknown>, now?: number): Promise<UserDays[]> {
  const at = new Date().toISOString();
  const before = new Map<string, Picture>();
  for (const u of userIds) before.set(u, await picture(db, cohortId, u));
  const after = async () => {
    const out: UserDays[] = [];
    for (const u of userIds) out.push({ userId: u, mem: between(before.get(u)!, await picture(db, cohortId, u), at) });
    return out;
  };
  try {
    await change();
  } catch (e) {
    if (now !== undefined) await after().then((m) => giveBackAll(db, cohortId, m, now)).catch((x: unknown) => console.error("opd days not put back after a stop:", x instanceof Error ? x.message : x));
    throw e;
  }
  return after();
}

/** The plan with the change undone. */
export function planBack(plan: RoundPlan, userId: string, mem: DayMemory, casesPerVisit: number): RoundPlan {
  const gone = new Set(mem.gained.map((v) => v.date));
  const back = new Set(mem.lost.map((v) => v.date));
  const visits = [...plan.visits.filter((v) => v.userId !== userId || (!gone.has(v.date) && !back.has(v.date))), ...mem.lost].sort((a, b) => a.date.localeCompare(b.date) || a.batch.localeCompare(b.batch) || a.userId.localeCompare(b.userId));
  const mine = visits.filter((v) => v.userId === userId).length;
  const next: RoundPlan = {
    ...plan,
    visits,
    teams: plan.teams.map((t) => {
      const days = mem.lost.filter((v) => !v.guest && v.teamKey === t.key && !t.days.includes(v.date)).map((v) => v.date);
      return days.length ? { ...t, days: [...t.days, ...days].sort() } : t;
    }),
    people: plan.people.map((p) => (p.userId === userId ? { ...p, visits: mine, cases: mine * casesPerVisit } : p)),
  };
  const needs = (plan.needsDay ?? []).filter((n) => !(n.userId === userId && back.has(n.date)));
  if (needs.length) next.needsDay = needs;
  else delete next.needsDay;
  return next;
}

type Db1 = { data: unknown; error: { code?: string; message?: string } | null };

/** The added days the student is marked present on. */
async function cameOn(db: Db, cohortId: string, userId: string, added: DayMemory["added"]): Promise<Set<string>> {
  if (!added.length) return new Set();
  const sessions = must(await db.from("clinic_sessions").select("id, date, kind").in("date", added.map((a) => a.date)).contains("cohort_ids", [cohortId]), [] as { id: string; date: string; kind: string }[]);
  const of = new Map<string, string>();
  for (const s of sessions) for (const a of added) if (s.date === a.date && s.kind === `opd_${a.batch}`) of.set(s.id, a.id);
  if (!of.size) return new Set();
  const att = must(await db.from("clinic_attendance").select("session_id, in_at").eq("user_id", userId).in("session_id", [...of.keys()]), [] as { session_id: string; in_at: string | null }[]);
  return new Set(att.filter((x) => x.in_at).map((x) => of.get(x.session_id)!));
}

/**
 * A lost day with nothing in its place waited as "needs a day". When the schedule found one for it
 * later, that later day is part of this change too: it goes when the old day comes back.
 */
async function withLaterDays(db: Db, cohortId: string, userId: string, m: DayMemory, rows: readonly DayRow[], plan: RoundPlan | null): Promise<DayMemory> {
  if (!plan || !m.at || m.lost.length <= m.gained.length) return m;
  const waiting = new Set((plan.needsDay ?? []).filter((n) => n.userId === userId).map((n) => n.date));
  const gone = m.lost.map((v) => v.date).filter((d) => !waiting.has(d));
  if (!gone.length) return m;
  const r = (await db.from("clinic_opd_events").select("from_date, to_date, created_at").eq("cohort_id", cohortId).eq("user_id", userId).eq("entity", "assignment").eq("action", "moved").in("from_date", gone).gte("created_at", m.at)) as Db1;
  if (r.error) return m;
  const out: DayMemory = { ...m, added: [...m.added], gained: [...m.gained] };
  for (const e of (r.data as { from_date: string; to_date: string | null }[] | null) ?? []) {
    const row = rows.find((x) => x.date === e.to_date);
    if (!row || out.added.some((a) => a.id === row.id) || out.gained.some((g) => g.date === row.date)) continue;
    out.added.push({ id: row.id, date: row.date, batch: row.batch });
    out.gained.push(...plan.visits.filter((v) => v.userId === userId && v.date === row.date));
  }
  return out;
}

/** Puts one student's OPD days back as they were. Throws (and changes nothing) when it cannot. Answers the new days that stay because they came. */
export async function giveBackDays(db: Db, cohortId: string, userId: string, mem: DayMemory | null, now: number): Promise<KeptDay[]> {
  return isEmptyMemory(mem) ? [] : giveBackAll(db, cohortId, [{ userId, mem: mem! }], now);
}

/** The same for several students at once: all of them, or nothing. `fix` puts more of the plan back (teams). */
export async function giveBackAll(db: Db, cohortId: string, list: readonly UserDays[], now: number, fix: (plan: RoundPlan) => RoundPlan = (p) => p, always = false): Promise<KeptDay[]> {
  const rounds = await loadRounds(db, cohortId).catch(() => null);
  const cur = rounds ? publishedRound(rounds) : null;
  const kept: KeptDay[] = [];
  const todo: { userId: string; m: DayMemory; byId: Map<string, DayRow> }[] = [];
  const going = new Set<string>();
  for (const { userId, mem } of list) {
    const rows = await daysOf(db, cohortId, userId);
    const byId = new Map(rows.map((r) => [r.id, r]));
    const m = await withLaterDays(db, cohortId, userId, { ...NONE, ...mem }, rows, cur?.plan ?? null);
    for (const a of m.added) {
      const r = byId.get(a.id);
      if (!r || r.date !== a.date || r.batch !== a.batch) throw new ApiFail("conflict", `The student's OPD day on ${fmtDay(a.date)} was changed since, so this cannot be taken back. Change their days in OPD first.`);
    }
    // They came on the new day: it stays, and the old day it stands for does not come back.
    const came = await cameOn(db, cohortId, userId, m.added);
    if (came.size) {
      const olds = [...m.removed].sort((x, y) => x.date.localeCompare(y.date));
      for (const a of m.added.filter((x) => came.has(x.id)).sort((x, y) => x.date.localeCompare(y.date))) {
        const old = olds.shift() ?? null;
        kept.push({ userId, date: a.date, instead: old?.date ?? null });
        m.added = m.added.filter((x) => x.id !== a.id);
        m.gained = m.gained.filter((v) => v.date !== a.date);
        if (old) {
          m.removed = m.removed.filter((x) => x.id !== old.id);
          m.lost = m.lost.filter((v) => v.date !== old.date);
        }
      }
    }
    const ids = m.added.map((a) => a.id);
    if (ids.length) {
      const logs = must(await db.from("clinic_case_logs").select("assignment_id").in("assignment_id", ids), [] as { assignment_id: string }[]);
      const recs = (await db.from("clinic_case_records").select("assignment_id, completion").in("assignment_id", ids)) as { data: { assignment_id: string; completion: string }[] | null };
      if (logs.length || (recs.data ?? []).some((r) => r.completion !== "void")) throw new ApiFail("conflict", "Cases were already sent for the new OPD day, so this cannot be taken back.");
    }
    for (const x of ids) going.add(x);
    for (const r of m.removed) if (rows.some((x) => x.date === r.date && !ids.includes(x.id) && x.id !== r.id)) throw new ApiFail("conflict", `The student already has an OPD day on ${fmtDay(r.date)}, so this cannot be taken back.`);
    todo.push({ userId, m, byId });
  }

  let ctx: Awaited<ReturnType<typeof internals.ctxFor>> | null = null;
  const usePlan = Boolean(cur?.plan) && (always || todo.some((t) => t.m.lost.length > 0 || t.m.gained.length > 0));
  if (cur?.plan) {
    ctx = await internals.ctxFor(db, cur, now);
    const back = new Map<string, number>();
    for (const r of todo.flatMap((t) => t.m.removed)) {
      if (r.date <= todayOf(now) || r.kind === "extra") continue;
      const seats = ctx.input.days.find((d) => d.date === r.date && d.batch === r.batch)?.seats;
      if (seats === undefined) continue;
      const k = `${r.date}|${r.batch}`;
      const used = must(await db.from("clinic_opd_assignments").select("id").eq("cohort_id", cohortId).eq("date", r.date).eq("batch", r.batch).eq("state", "published"), [] as { id: string }[]).filter((x) => !going.has(x.id)).length + (back.get(k) ?? 0);
      if (used >= seats) throw new ApiFail("conflict", `The OPD on ${fmtDay(r.date)} is full now, so this cannot be taken back. Free a place on that day first.`);
      back.set(k, (back.get(k) ?? 0) + 1);
    }
  }

  // The old days first, then the plan, then the new days go: a stop half way never leaves fewer days.
  const fresh = todo.flatMap((t) => t.m.removed.filter((r) => !t.byId.has(r.id)));
  const changed = todo.flatMap((t) => t.m.removed.filter((r) => t.byId.has(r.id)).map((r) => ({ to: r, from: t.byId.get(r.id)! })));
  const put = async (r: DayRow) => {
    const { id, ...rest } = r;
    return db.from("clinic_opd_assignments").update(rest).eq("id", id);
  };
  const undo = async () => {
    if (fresh.length) await db.from("clinic_opd_assignments").delete().in("id", fresh.map((r) => r.id));
    for (const c of changed) await put(c.from);
  };
  try {
    if (fresh.length) {
      const ins = await db.from("clinic_opd_assignments").insert(fresh);
      if (ins.error) throw new ApiFail("conflict", "The OPD schedule changed since, so this cannot be taken back. Change the student's days in OPD instead.");
    }
    for (const c of changed) must(await put(c.to), null);
    if (usePlan) {
      let plan = cur!.plan!;
      for (const t of todo) plan = planBack(plan, t.userId, t.m, ctx!.input.casesPerVisit);
      plan = fix(plan);
      plan = { ...plan, short: plan.people.filter((p) => p.visits < plan.visitsEach).map((p) => ({ userId: p.userId, missing: plan.visitsEach - p.visits })) };
      await internals.savePlan(db, cur!, { ...plan, stats: planStats(plan, ctx!.input) }, now);
    }
  } catch (e) {
    await undo();
    throw e;
  }
  const same = new Set(changed.map((c) => c.to.id));
  const gone = [...going].filter((id) => !same.has(id));
  if (gone.length) must(await db.from("clinic_opd_assignments").delete().in("id", gone).eq("state", "published"), null);
  return kept;
}

/* ------------------------------------------------------------- teams */

/** Where a student stood before they were moved to another time of day. */
export type TeamBefore = { userId: string; teamId: string | null; lead: boolean; pref: Record<string, unknown> | null; person: PlanPerson | null };
export type TeamAfter = { teamId: string; batch: ClinicBatch };

/** The plan with these students back in the teams they had. */
export function teamsBack(plan: RoundPlan, before: readonly TeamBefore[]): RoundPlan {
  const who = new Set(before.map((b) => b.userId));
  return {
    ...plan,
    teams: plan.teams.map((t) => {
      const mine = before.filter((b) => b.teamId === t.teamId);
      const lead = mine.find((b) => b.lead)?.userId;
      return { ...t, members: [...t.members.filter((m) => !who.has(m)), ...mine.map((b) => b.userId)], leadId: t.leadId ?? lead ?? null };
    }),
    people: plan.people.map((p) => {
      const b = before.find((x) => x.userId === p.userId);
      return b?.person ? { ...b.person, visits: p.visits, cases: p.cases } : p;
    }),
  };
}

/* ------------------------------------------------------- history row */

type EventRow = { id: string; facts: Record<string, unknown> | null; created_at: string };

/** Keeps a decision's memory. Throws when it cannot be kept (the caller then puts the decision back). */
export async function keepMemory(db: Db, e: { cohortId: string; userId: string; entity: "student" | "paper"; entityId: string; action: string; actor: string; facts: Record<string, unknown> }, now: number): Promise<void> {
  const at = new Date(now).toISOString();
  // Already told to the student by the decision itself: the other senders skip it.
  must(await db.from("clinic_opd_events").insert({ cohort_id: e.cohortId, user_id: e.userId, entity: e.entity, entity_id: e.entityId, action: e.action, auto: false, actor: e.actor, facts: e.facts, created_at: at, notified_at: at, emailed_at: at, email_key: "none" }), null);
}

/** The newest memory of a decision, or null when there is none (decided before this was kept). */
export async function readMemory(db: Db, entityId: string, action: string): Promise<Record<string, unknown> | null> {
  const r = (await db.from("clinic_opd_events").select("id, facts, created_at").eq("entity_id", entityId).eq("action", action).order("created_at", { ascending: false }).limit(1)) as { data: EventRow[] | null; error: unknown };
  return r.error ? null : (r.data?.[0]?.facts ?? null);
}
