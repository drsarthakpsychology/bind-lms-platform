import "server-only";
import type { ClinicBatch } from "@/lib/app-api/contract";
import { must, namesOf, type Db } from "./data";
import type { MovedTogether } from "./move-together";
import { readPairs } from "./engine/pairs";
import type { RoundInput, RoundPlan } from "./round-plan";

/**
 * Students who travel together share their OPD days and team (the planner's rule, round-plan.ts).
 * Who a change request would part a student from, so the admin chooses: move both, or only one.
 */
export function partedFrom(plan: RoundPlan, together: RoundInput["together"], userId: string, change: { kind: "date"; date: string } | { kind: "batch"; to: ClinicBatch }): string[] {
  const group = (together ?? []).find((g) => g.includes(userId));
  if (!group) return [];
  const teamOf = (u: string) => plan.teams.find((t) => t.members.includes(u));
  return group.filter((u) => {
    if (u === userId) return false;
    if (change.kind === "batch") return teamOf(u) !== undefined && teamOf(u)!.batch !== change.to;
    const mine = plan.visits.find((v) => v.userId === userId && v.date === change.date);
    return Boolean(mine && plan.visits.some((v) => v.userId === u && v.date === change.date && v.batch === mine.batch));
  });
}

/** "Asha", "Asha and Ravi", "Asha, Ravi and Mira" */
export function namesOfAll(names: readonly (string | null | undefined)[]): string {
  const n = names.map((x) => x?.trim() || "a student");
  return n.length < 2 ? (n[0] ?? "") : `${n.slice(0, -1).join(", ")} and ${n.at(-1)}`;
}

/** Why travel partners could not move together, for the admin. */
export function partnersStop(x: Extract<MovedTogether, { ok: false }>, name: (u: string) => string | null | undefined, team: string): string {
  if (x.why === "logged") return `${namesOfAll(x.users.map(name))} already logged cases for a coming OPD day, so travel partners cannot move together now. Nothing was changed.`;
  return `${namesOfAll(x.users.map(name))} travel together, and there are not enough days with room for all of them in ${team}. Nothing was changed.`;
}

/**
 * Who this student travels with, by "date|batch": the students the admin linked with them who really
 * come on that same OPD day. A partner planned on another day is never named on this one. Names only.
 */
export async function partnersByDay(db: Db, cohortId: string, userId: string, from: string): Promise<Map<string, string[]>> {
  const out = new Map<string, string[]>();
  const pairs = await readPairs(db, cohortId);
  const mine = pairs.get(userId);
  const others = mine ? [...pairs].flatMap(([u, g]) => (g === mine && u !== userId ? [u] : [])) : [];
  if (!others.length) return out;
  const [names, days] = await Promise.all([
    namesOf(db, others),
    db.from("clinic_opd_assignments").select("user_id, date, batch").eq("cohort_id", cohortId).eq("state", "published").gte("date", from).in("user_id", others),
  ]);
  for (const a of must(days as { data: { user_id: string; date: string; batch: ClinicBatch }[] | null; error: { code?: string; message?: string } | null }, [])) {
    const name = names.get(a.user_id)?.name;
    const key = `${a.date}|${a.batch}`;
    if (name) out.set(key, [...(out.get(key) ?? []), name].sort((x, y) => x.localeCompare(y)));
  }
  return out;
}

/** The students linked with this one who come on the same OPD. Ids only. */
export async function partnersOn(db: Db, cohortId: string, userId: string, date: string, batch: ClinicBatch): Promise<string[]> {
  const pairs = await readPairs(db, cohortId);
  const mine = pairs.get(userId);
  const others = mine ? [...pairs].flatMap(([u, g]) => (g === mine && u !== userId ? [u] : [])) : [];
  if (!others.length) return [];
  const r = (await db.from("clinic_opd_assignments").select("user_id").eq("cohort_id", cohortId).eq("date", date).eq("batch", batch).eq("state", "published").in("user_id", others)) as { data: { user_id: string }[] | null; error: { code?: string; message?: string } | null };
  return must(r, []).map((x) => x.user_id);
}
