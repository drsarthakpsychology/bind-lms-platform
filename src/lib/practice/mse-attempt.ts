/**
 * MSE attempt persistence (Part 6.4): mirror the osce_attempts pattern.
 *
 * A completed MSE level attempt is shaped client-side into an
 * MseAttemptPayload and POSTed to /api/practice/mse/attempt, where it is
 * resolved against the live mse_stimuli table (by slug) and stored. Pure,
 * tested, no network or auth.
 *
 * Levels:
 *   1 Observe     : free-text; stimulus = the vignette shown
 *   2 Domain by dom: per-stimulus rows; stimulus = the tagged vignette
 *   4 Full MSE    : session aggregate; stimulus = the last vignette
 *   5 Live MSE    : stimulus_id null; source_session_id = the sim session
 */

import { scoreMseCode, summarizeMseScore } from "@/lib/mse/ladder";

/** A persistence target with a stable string id: a seed stimulus, a DB row,
 *  or (Level 5) a Consulting Room session id. */
export type MseAttemptTarget = { id: string };

/** Shape of an MSE attempt payload sent from client to /api/practice/mse/attempt. */
export interface MseAttemptPayload {
  /** Seed/db stimulus slug for levels 1/2/4; null for level 5 (session-based). */
  stimulus_id: string | null;
  level: "1" | "2" | "4" | "5";
  domain?: string;
  started_at: string;
  completed_at: string;
  score?: number;
  tags?: string[];
  labels?: string[];
  observations?: number;
  /** Level 1: the description's word count (the coverage fallback). */
  word_count?: number;
  picked?: string[];
  expert?: string[];
  amber?: string[];
  /** Level 4: the per-domain terms the student wrote (server scores them). */
  fields?: Record<string, string[]>;
  /** Level 5 only: the Consulting Room sim session the MSE was derived from. */
  source_session_id?: string;
}

/**
 * Build a persistence payload for an MSE attempt.
 * Pure, tested, no network or auth.
 */
export function buildMseAttemptPayload(
  stimulus: MseAttemptTarget | null,
  level: "1" | "2" | "4" | "5",
  details: {
    domain?: string;
    score?: number;
    tags?: string[];
    labels?: string[];
    observations?: number;
    word_count?: number;
    picked?: string[];
    expert?: string[];
    amber?: string[];
    fields?: Record<string, string[]>;
    source_session_id?: string;
  },
  startedAt: Date,
  completedAt: Date,
): MseAttemptPayload {
  return {
    stimulus_id: stimulus?.id ?? null,
    level,
    domain: details.domain,
    started_at: startedAt.toISOString(),
    completed_at: completedAt.toISOString(),
    score: details.score,
    tags: details.tags,
    labels: details.labels,
    observations: details.observations,
    word_count: details.word_count,
    picked: details.picked,
    expert: details.expert,
    amber: details.amber,
    fields: details.fields,
    source_session_id: details.source_session_id,
  };
}

/**
 * Compute a 0..1 score for Level 1 "describe, don't diagnose".
 * Coverage = observation words (or the 100-word target) normalized;
 * each smuggled diagnostic label costs 0.25.
 */
export function scoreMseLevel1Attempt(
  observations: number,
  labels: string[],
  wordCount: number,
): number {
  const coverage = Math.max(
    Math.min(1, observations / 20),
    Math.min(1, wordCount / 100),
  );
  const penalty = 0.25 * labels.length;
  return Math.max(0, Math.round((coverage - penalty) * 100) / 100);
}

/**
 * Compute a 0..1 score for Level 2 domain-by-domain attempt.
 * Green tags count as 1, amber as 0.5, missed expert tags penalize.
 */
export function scoreMseLevel2Attempt(
  picked: string[],
  expert: string[],
  amber: string[],
): number {
  const pickedSet = new Set(picked);

  let score = 0;
  let maxPossible = 0;

  // Expert tags (green)
  for (const tag of expert) {
    maxPossible += 1;
    if (pickedSet.has(tag)) score += 1;
  }
  // Amber tags
  for (const tag of amber) {
    maxPossible += 0.5;
    if (pickedSet.has(tag)) score += 0.5;
  }

  return maxPossible > 0 ? Math.round((score / maxPossible) * 100) / 100 : 0;
}

/**
 * The authored coding carried by an mse_stimuli row (expert_coding jsonb,
 * seeded by scripts/upsert-mse-stimuli.ts):
 *   Level 2 { expertTags, amberTags, why }
 *   Level 4 { expert: MseCode, amber: Record<domain, string[]> }
 *   Level 1 {} (observe vignettes score against behavioural vocabulary, not a code)
 */
export interface MseAttemptCoding {
  expertTags?: string[];
  amberTags?: string[];
  why?: string;
  expert?: Record<string, string[]>;
  amber?: Record<string, string[]>;
}

/** The raw student answers an attempt carries. Only these are trusted from the
 *  browser; the derived score, expert and amber are always re-derived. */
export interface MseAttemptAnswers {
  observations?: number;
  labels?: string[];
  picked?: string[];
  /** Level 1: the description's total word count (coverage fallback). */
  wordCount?: number;
  /** Level 4: the per-domain terms the student wrote. */
  fields?: Record<string, string[]>;
}

/**
 * Re-derive the persisted score, expert and amber server-side. A tampered or
 * buggy client must never publish its own score or its own expert/amber tags
 * (it can send score:1, expert:[], amber:[] and corrupt the weak-spots and
 * competency analytics): those come from the stimulus's authoritative coding
 * and the student's raw picks. The sibling sct/osce routes score the same way.
 *
 * Level 1: score from the observation count minus the diagnostic-label
 *   penalty; the word count only nudges coverage, and is dropped (0) when the
 *   client does not send it. expert/amber are empty (no code).
 * Level 2: score from `picked` against the stimulus's expert/amber tags;
 *   expert/amber are the stimulus's authoritative tags.
 * Level 4: score from the per-domain `fields` against the stimulus's expert
 *   code (green = 1, amber = 0.5, red = 0 over all 11 domains). Without
 *   fields (a client that predates them) the score falls back to the caller's
 *   `fallbackScore`. expert/amber stay empty: the full code lives on the
 *   stimulus row, not the attempt.
 * Level 5: session-based, no stimulus → the caller's `fallbackScore` as-is.
 */
export function scoreMseAttemptServer(
  level: "1" | "2" | "4" | "5",
  coding: MseAttemptCoding | null | undefined,
  answers: MseAttemptAnswers,
  fallbackScore: number | null = null,
): { score: number | null; expert: string[]; amber: string[] } {
  if (level === "1") {
    const score = scoreMseLevel1Attempt(answers.observations ?? 0, answers.labels ?? [], answers.wordCount ?? 0);
    return { score, expert: [], amber: [] };
  }
  if (level === "2") {
    const expert = coding?.expertTags ?? [];
    const amber = coding?.amberTags ?? [];
    return { score: scoreMseLevel2Attempt(answers.picked ?? [], expert, amber), expert, amber };
  }
  if (level === "4") {
    const fields = answers.fields;
    if (!fields) return { score: fallbackScore, expert: [], amber: [] };
    const summary = summarizeMseScore(scoreMseCode(coding?.expert ?? {}, fields, coding?.amber ?? {}));
    const score = summary.max > 0 ? Math.round((summary.score / summary.max) * 100) / 100 : 0;
    return { score, expert: [], amber: [] };
  }
  // Level 5 (and any future session-based level): no stimulus to score against.
  return { score: fallbackScore, expert: [], amber: [] };
}
