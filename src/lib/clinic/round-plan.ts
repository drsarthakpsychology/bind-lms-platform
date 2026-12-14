// STUB: replaced by P1 at merge
/**
 * Placeholder for the OPD preference scheduler (plan section C). Only the
 * exported types and functions the server codes against; every function
 * throws "not built". The real file comes from the P1 builder at merge, and
 * this stub must lose. Server tests replace this module with a small fake.
 */
import type { ClinicBatch } from "@/lib/app-api/contract";
import type { GenDay } from "./opd";

export const WEIGHTS = { away: 100, day: 10, spread: 3, sameWeek: 15 } as const;

export type RoundStudent = {
  userId: string;
  name: string | null;
  joinedOn: string | null;
  timePref: "morning" | "evening" | "either" | null;
  weekdays: number[];
  unavailable: string[];
  submittedAt: string | null;
  lostBefore: number;
};
export type RoundInput = {
  seed: number;
  students: RoundStudent[];
  leadIds: string[];
  days: GenDay[];
  caseTarget: number;
  casesPerVisit: number;
  rule: { min: number; target: number; max: number };
  usedNames: string[];
  keepTeams?: { teamId: string; name: string; batch: ClinicBatch; leadId: string | null; members: string[] }[];
  locks?: Record<string, string>;
  fixedVisits?: { userId: string; date: string; batch: ClinicBatch }[];
};
export type PlanTeam = { key: string; teamId: string | null; name: string; batch: ClinicBatch; leadId: string | null; members: string[]; days: string[] };
export type PlanVisit = { userId: string; date: string; batch: ClinicBatch; teamKey: string; guest: boolean };
export type PlanPerson = {
  userId: string;
  batch: ClinicBatch;
  teamKey: string;
  gotTime: boolean | null;
  visits: number;
  onTickedDay: number;
  cases: number;
  reasons: ("time_full" | "no_answer" | "guest_day" | "short" | "joined_late" | "moved_by_hand")[];
};
export type PlanStats = {
  time: { asked: number; got: number };
  days: { visits: number; onTicked: number; all: number; most: number; none: number };
  awayClashes: number;
  cases: { visits: number; min: number; max: number; below: string[] };
  sizes: Record<ClinicBatch, { teams: number; min: number; max: number }>;
  noAnswer: number;
  guests: number;
};
export type RoundPlan = { v: 1; seed: number; visitsEach: number; teams: PlanTeam[]; visits: PlanVisit[]; people: PlanPerson[]; short: { userId: string; missing: number }[]; stats: PlanStats };
export type MakeResult = { ok: true; plan: RoundPlan } | { ok: false; reason: "no_students" | "no_days" | "bad_lead" | "more_leads"; batch?: ClinicBatch; more?: number };
export type PlanEdit =
  | { action: "move"; userId: string; toTeamKey: string }
  | { action: "lead"; teamKey: string; userId: string }
  | { action: "swapLead"; a: string; b: string }
  | { action: "visit"; userId: string; fromDate: string; toDate: string };
export type PlanProblem = { code: string; userId?: string; date?: string; batch?: ClinicBatch; teamKey?: string };

const notBuilt = (): never => {
  throw new Error("not built");
};

export function makeSchedule(_input: RoundInput): MakeResult {
  return notBuilt();
}
export function applyEdit(_plan: RoundPlan, _input: RoundInput, _edit: PlanEdit): RoundPlan {
  return notBuilt();
}
export function checkPlan(_plan: RoundPlan, _input: RoundInput): PlanProblem[] {
  return notBuilt();
}
export function planStats(_plan: RoundPlan, _input: RoundInput): PlanStats {
  return notBuilt();
}
export function suggestLeads(
  _counts: { morning: number; evening: number; either: number; none: number },
  _rule: { min: number; target: number; max: number },
): { morning: number; evening: number; total: number; needed: number } {
  return notBuilt();
}
export function roomCheck(
  _input: Pick<RoundInput, "days" | "caseTarget" | "casesPerVisit">,
  _teams: Record<ClinicBatch, { count: number; size: number }>,
): Record<ClinicBatch, { need: number; have: number }> {
  return notBuilt();
}
export function makeupOptions(_plan: RoundPlan, _input: RoundInput, _userId: string, _date: string): { date: string; batch: ClinicBatch; teamKey: string; freeSeats: number; ticked: boolean }[] {
  return notBuilt();
}
export function mulberry32(_seed: number): () => number {
  return notBuilt();
}
