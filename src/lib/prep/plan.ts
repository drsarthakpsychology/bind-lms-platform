/**
 * The personal plan and the "next 1 to 3 things to do" (owner rule: one
 * pathway, never more than three actions at once). Pure.
 */
import { decayedTheta, prob } from "@/lib/learn/model/elo";
import { SUBJECT_TITLE, planWeights } from "./catalog";
import type { PrepExam, Subject } from "./types";

export type SkillSnap = { theta: number; n: number; lastAt: string | null };
export type TopicStatus = "new" | "weak" | "building" | "strong";
export type PlanTopic = {
  subject: Subject;
  title: string;
  /** Share of the exams (or of the one exam, with tracks on), 0 to 1. */
  weight: number;
  /** Chance of a right answer on a medium question; null before any answer. */
  p: number | null;
  n: number;
  status: TopicStatus;
  /** Higher = do sooner. */
  priority: number;
};

/** Strong = likely right on a medium question, with enough answers to trust it. */
export const STRONG_P = 0.8;
export const STRONG_N = 8;
export const WEAK_P = 0.55;

export function statusOf(p: number | null, n: number): TopicStatus {
  if (p === null) return "new";
  if (p >= STRONG_P && n >= STRONG_N) return "strong";
  if (p < WEAK_P) return "weak";
  return "building";
}

export const STATUS_LABEL: Record<TopicStatus, string> = { new: "Not tested", weak: "Weak", building: "Getting there", strong: "Strong" };

/**
 * Every subject, ordered weakest and most heavily weighted first:
 * priority = weight × (1 − p), with untested subjects at p = 0.5. Strong
 * subjects drop to the end. Ties go to the bigger subject. With no goal
 * (exam tracks off) the weights are the shared course's: each subject
 * weighed by how much the exams test it, averaged over the exams.
 */
export function buildPlan(goal: PrepExam | null, skills: ReadonlyMap<Subject, SkillSnap>, now: Date, available?: ReadonlySet<Subject>): PlanTopic[] {
  const weights = planWeights(goal);
  const out: PlanTopic[] = [];
  for (const [subject, weight] of weights) {
    if (available && !available.has(subject)) continue;
    const s = skills.get(subject);
    const p = s && s.n > 0 ? prob(decayedTheta(s.theta, s.lastAt, now), 0) : null;
    const n = s?.n ?? 0;
    const status = statusOf(p, n);
    out.push({ subject, title: SUBJECT_TITLE[subject], weight, p, n, status, priority: weight * (1 - (p ?? 0.5)) });
  }
  return out.sort((a, b) => Number(a.status === "strong") - Number(b.status === "strong") || b.priority - a.priority || b.weight - a.weight);
}
