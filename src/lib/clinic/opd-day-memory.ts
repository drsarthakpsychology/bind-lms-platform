import "server-only";
import { ApiFail } from "@/lib/app-api/respond";
import { must, todayOf, type Db } from "./data";
import type { PlanVisit, RoundPlan } from "./round-plan";
import { internals, loadRounds, publishedRound } from "./rounds";
import type { AssignmentRow } from "./types";

/**
 * What a decision did to ONE student's OPD days, kept so "Take back" can put them back exactly.
 *
 * An approved OPD leave (and an accepted case PDF) lets the published schedule repair itself
 * (rounds.ts repairPublished): days move or go. `rememberDays` looks at the student's published
 * days and their visits in the plan before and after, and answers the difference. It is stored on
 * a history row (clinic_opd_events, `facts`), and `giveBackDays` undoes it: the same rows come
 * back with the same ids, the days given in their place go.
 *
 * Anything that changed since (a hand move, cases sent for the new day, no seat left) refuses with
 * plain words and changes nothing.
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
};

const fmtDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const NONE: DayMemory = { removed: [], added: [], lost: [], gained: [] };
export const isEmptyMemory = (m: DayMemory | null | undefined): boolean => !m || (!m.removed.length && !m.added.length && !m.lost.length && !m.gained.length);

const daysOf = async (db: Db, cohortId: string, userId: string): Promise<DayRow[]> =>
  must(await db.from("clinic_opd_assignments").select("*").eq("cohort_id", cohortId).eq("user_id", userId).eq("state", "published"), [] as DayRow[]).map((r) => ({ ...r }));

async function visitsOf(db: Db, cohortId: string, userId: string): Promise<PlanVisit[]> {
  const rounds = await loadRounds(db, cohortId).catch(() => null);
  return (rounds ? publishedRound(rounds)?.plan?.visits ?? [] : []).filter((v) => v.userId === userId).map((v) => ({ ...v }));
}

/** Runs `change` and answers what it did to this student's OPD days. */
export async function rememberDays(db: Db, cohortId: string, userId: string, change: () => Promise<unknown>): Promise<DayMemory> {
  const [rows, visits] = [await daysOf(db, cohortId, userId), await visitsOf(db, cohortId, userId)];
  await change();
  const [rowsNow, visitsNow] = [await daysOf(db, cohortId, userId), await visitsOf(db, cohortId, userId)];
  const rowKey = (r: Pick<DayRow, "id" | "date" | "batch">) => `${r.id}|${r.date}|${r.batch}`;
  const visitKey = (v: PlanVisit) => `${v.date}|${v.batch}|${v.teamKey}`;
  const had = new Set(rows.map(rowKey));
  const has = new Set(rowsNow.map(rowKey));
  const hadV = new Set(visits.map(visitKey));
  const hasV = new Set(visitsNow.map(visitKey));
  return {
    removed: rows.filter((r) => !has.has(rowKey(r))),
    added: rowsNow.filter((r) => !had.has(rowKey(r))).map((r) => ({ id: r.id, date: r.date, batch: r.batch })),
    lost: visits.filter((v) => !hasV.has(visitKey(v))),
    gained: visitsNow.filter((v) => !hadV.has(visitKey(v))),
  };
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

/** Puts the student's OPD days back as they were. Throws (and changes nothing) when it cannot. */
export async function giveBackDays(db: Db, cohortId: string, userId: string, mem: DayMemory | null, now: number): Promise<void> {
  if (isEmptyMemory(mem)) return;
  const m = { ...NONE, ...mem! };
  const rows = await daysOf(db, cohortId, userId);
  const byId = new Map(rows.map((r) => [r.id, r]));
  const same = new Set(m.removed.map((r) => r.id));
  for (const a of m.added) {
    const r = byId.get(a.id);
    if (!r || r.date !== a.date || r.batch !== a.batch) throw new ApiFail("conflict", `The student's OPD day on ${fmtDay(a.date)} was changed since, so this cannot be taken back. Change their days in OPD first.`);
  }
  const addedIds = m.added.map((a) => a.id);
  if (addedIds.length) {
    const logs = must(await db.from("clinic_case_logs").select("assignment_id").in("assignment_id", addedIds), [] as { assignment_id: string }[]);
    const recs = (await db.from("clinic_case_records").select("assignment_id, completion").in("assignment_id", addedIds)) as { data: { assignment_id: string; completion: string }[] | null };
    if (logs.length || (recs.data ?? []).some((r) => r.completion !== "void")) throw new ApiFail("conflict", "Cases were already sent for the new OPD day, so this cannot be taken back.");
  }
  const going = new Set(addedIds);
  for (const r of m.removed) if (rows.some((x) => x.date === r.date && !going.has(x.id))) throw new ApiFail("conflict", `The student already has an OPD day on ${fmtDay(r.date)}, so this cannot be taken back.`);

  const rounds = await loadRounds(db, cohortId).catch(() => null);
  const cur = rounds ? publishedRound(rounds) : null;
  const usePlan = Boolean(cur?.plan) && (m.lost.length > 0 || m.gained.length > 0);
  let perVisit = 2;
  if (cur?.plan) {
    const ctx = await internals.ctxFor(db, cur, now);
    perVisit = ctx.input.casesPerVisit;
    for (const r of m.removed) {
      if (r.date <= todayOf(now) || r.kind === "extra") continue;
      const seats = ctx.input.days.find((d) => d.date === r.date && d.batch === r.batch)?.seats;
      if (seats === undefined) continue;
      const used = must(await db.from("clinic_opd_assignments").select("id").eq("cohort_id", cohortId).eq("date", r.date).eq("batch", r.batch).eq("state", "published"), [] as { id: string }[]).filter((x) => !going.has(x.id)).length;
      if (used >= seats) throw new ApiFail("conflict", `The OPD on ${fmtDay(r.date)} is full now, so this cannot be taken back. Free a place on that day first.`);
    }
  }

  // The old days first, then the plan, then the new days go: a stop half way never leaves fewer days.
  const fresh = m.removed.filter((r) => !byId.has(r.id));
  const changed = m.removed.filter((r) => byId.has(r.id));
  const undo = async () => {
    if (fresh.length) await db.from("clinic_opd_assignments").delete().in("id", fresh.map((r) => r.id));
    for (const r of changed) await db.from("clinic_opd_assignments").update({ date: byId.get(r.id)!.date, batch: byId.get(r.id)!.batch }).eq("id", r.id);
  };
  try {
    if (fresh.length) {
      const ins = await db.from("clinic_opd_assignments").insert(fresh);
      if (ins.error) throw new ApiFail("conflict", "The OPD schedule changed since, so this cannot be taken back. Change the student's days in OPD instead.");
    }
    for (const r of changed) must(await db.from("clinic_opd_assignments").update({ date: r.date, batch: r.batch }).eq("id", r.id), null);
    if (usePlan) await internals.savePlan(db, cur!, planBack(cur!.plan!, userId, m, perVisit), now);
  } catch (e) {
    await undo();
    throw e;
  }
  const gone = addedIds.filter((id) => !same.has(id));
  if (gone.length) must(await db.from("clinic_opd_assignments").delete().in("id", gone).eq("state", "published"), null);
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
