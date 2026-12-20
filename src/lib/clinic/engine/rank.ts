import { hash32 } from "../round-plan";
import { daysBetween } from "../time";
import type { DecidedBy, EngineRules, EngineStudent, Priority, RankFacts } from "./types";

/**
 * Ranking: who gets a free seat first. Pure and total (no two students ever
 * tie), so the plan is the same on every run.
 *
 * Order, smaller first:
 *   1. at risk of not finishing before the internship ends
 *   2. priority (High, Normal, Lower)
 *   3. fewer spare days
 *   4. less of the requirement done
 *   5. waited longer since their start date
 *   6. the seed's stable tie breaker, then the id
 *
 * None of these depend on which seats are taken right now, so a student's
 * rank does not change while one plan is being worked out.
 */

export const TIER: Record<Priority, 0 | 1 | 2> = { high: 0, normal: 1, low: 2 };

/** The rules with every number made safe (whole, within sensible limits). */
export function normRules(r: EngineRules): Required<EngineRules> {
  const int = (v: number, lo: number, hi: number, dflt: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : dflt);
  const cpv = clampPerVisit(r.expectedCasesPerVisit) ?? 1;
  return {
    holdDays: int(r.holdDays, 0, 60, 0),
    noticeDays: int(r.noticeDays, 0, 60, 0),
    changeBudget: int(r.changeBudget, 0, 99, 0),
    minGainDays: int(r.minGainDays, 1, 60, 1),
    expectedCasesPerVisit: cpv,
    maxPerWeek: int(r.maxPerWeek, 1, 6, 6),
    bump: r.bump === "high_only" ? "high_only" : "off",
    cohortEnd: r.cohortEnd ?? null,
  };
}

/** Sane limits for expected cases in one visit. */
export const PER_VISIT_MIN = 0.5;
export const PER_VISIT_MAX = 10;

/** A cases-per-visit value brought within the sane limits; null when it is not a positive number. */
export function clampPerVisit(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.min(PER_VISIT_MAX, Math.max(PER_VISIT_MIN, v)) : null;
}

/** True when a cases-per-visit value was given but is outside the sane limits (or not a positive number). */
export function perVisitOutOfRange(v: unknown): boolean {
  if (v === null || v === undefined) return false;
  return !(typeof v === "number" && Number.isFinite(v) && v >= PER_VISIT_MIN && v <= PER_VISIT_MAX);
}

/**
 * True when the student's required cases are a real, non negative number.
 * A missing or broken value must never read as "finished": such a student is
 * not planned at all and their days are left alone.
 */
export function requiredValid(s: Pick<EngineStudent, "required">): boolean {
  return typeof s.required === "number" && Number.isFinite(s.required) && s.required >= 0;
}

const nonNeg = (n: unknown) => (typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0);

/** Cases still to do: required minus done minus those expected from visits not logged yet. Call only when `requiredValid`. */
export function casesLeft(s: Pick<EngineStudent, "required" | "done" | "inFlight" | "status">): number {
  if (s.status === "finished_by_admin") return 0;
  const n = nonNeg(s.required) - nonNeg(s.done) - nonNeg(s.inFlight);
  return n > 0 ? n : 0;
}

/** Expected cases in one visit for this student (their own value, else the cohort's), within the sane limits. */
export function casesPerVisit(s: Pick<EngineStudent, "expectedCasesPerVisit">, rules: Pick<EngineRules, "expectedCasesPerVisit">): number {
  return clampPerVisit(s.expectedCasesPerVisit) ?? clampPerVisit(rules.expectedCasesPerVisit) ?? 1;
}

/** Visits still needed: cases left divided by expected cases per visit, rounded up. */
export function visitsNeeded(s: EngineStudent, rules: Pick<EngineRules, "expectedCasesPerVisit">): number {
  const left = casesLeft(s);
  return left > 0 ? Math.ceil(left / casesPerVisit(s, rules) - 1e-9) : 0;
}

/** The last date a student may have OPD: internship end or cohort end, whichever is first. */
export function lastDateOf(s: Pick<EngineStudent, "endDate">, rules: Pick<EngineRules, "cohortEnd">): string | null {
  const a = s.endDate ?? null;
  const b = rules.cohortEnd ?? null;
  if (a && b) return a < b ? a : b;
  return a ?? b;
}

export function rankFacts(input: { student: EngineStudent; today: string; seed: number; need: number; usableDates: number; fixedSoon: number }): RankFacts {
  const { student: s, need } = input;
  const slack = input.usableDates - Math.max(0, need - input.fixedSoon);
  const required = s.required > 0 ? s.required : 0;
  const progress = required > 0 ? Math.min(1, Math.max(0, nonNeg(s.done) / required)) : 1;
  return {
    atRisk: need > 0 && slack <= 0,
    tier: TIER[s.priority] ?? 1,
    slack,
    progress,
    waitedDays: Math.max(0, daysBetween(s.startDate, input.today)),
    tie: hash32(input.seed, s.userId),
    need,
    usableDates: input.usableDates,
  };
}

/** The first five factors only (no tie breaker). Negative: a goes first. */
export function compareCore(a: RankFacts, b: RankFacts): number {
  return Number(b.atRisk) - Number(a.atRisk) || a.tier - b.tier || a.slack - b.slack || a.progress - b.progress || b.waitedDays - a.waitedDays;
}

/** Full order. Never returns 0 for two different students. */
export function compareRank(a: RankFacts, aId: string, b: RankFacts, bId: string): number {
  return compareCore(a, b) || a.tie - b.tie || (aId < bId ? -1 : aId > bId ? 1 : 0);
}

/** Which factor put the winner ahead of the other student. */
export function decidedBy(winner: RankFacts, other: RankFacts, team = false, pair = false): DecidedBy {
  if (winner.atRisk !== other.atRisk) return "at_risk";
  if (winner.tier !== other.tier) return "priority";
  if (pair) return "pair";
  if (winner.slack !== other.slack) return "slack";
  if (winner.progress !== other.progress) return "progress";
  if (winner.waitedDays !== other.waitedDays) return "waited";
  return team ? "team" : "tie";
}
