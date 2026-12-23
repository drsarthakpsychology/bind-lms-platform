import "server-only";
import type { ClinicBatch } from "@/lib/app-api/contract";
import type { MovedTogether } from "./move-together";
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
