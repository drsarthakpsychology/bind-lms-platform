/**
 * What the browser gets for "What would you do?". Types only: the cases, the
 * grades and the debriefs stay on the server (src/lib/learn/scenario-play.ts,
 * practice/scenarios/actions.ts) until a choice is made.
 */
import type { Fact, Grade, Learn, Opening, Outcome } from "./scenarios";

export type { Fact, FactKind, Grade, Learn, Opening, Outcome } from "./scenarios";

/** A step as dealt: what is said and the choices, in the order shown, with no grades. */
export type BeatView = { says: string; context?: string; hints?: [string, string, string]; choices: { text: string }[] };

/** A case as dealt: no outcome, grade, result, why, consequence or debrief. */
export type ScenarioView = { id: string; topic: string; who: string; opening?: Opening; facts?: Fact[]; beats: BeatView[] };

/** One choice after the answer: how it is graded and what happens. */
export type ChoiceFeedback = { text: string; outcome: Outcome; grade?: Grade; consequence: string; result?: string; why?: string };

/**
 * A step's answer from the server. `pick` is the choice that counts (the
 * first one sent for this step), `mark` 2 full marks, 1 a near miss, 0 wrong.
 * `choices` follow the order shown. On a case's last step: the take-away and
 * `done` (the case right on every step, and the XP it paid).
 */
export type BeatReveal = { pick: number; mark: 0 | 1 | 2; choices: ChoiceFeedback[]; learn?: Learn; done?: { correct: boolean; xp: number } };

export type ScenarioDeal = { ok: true; token: string; deck: ScenarioView[]; at: number; recycled: boolean } | { ok: false; error: string };
/** `ended`: the round can no longer be answered (expired, or not this student's): start a new one. */
export type ScenarioAnswer = { ok: true; token: string; reveal: BeatReveal } | { ok: false; error: string; ended?: true };

export type DealScenarios = (input: { noteId?: string; topic?: string; seen?: unknown }) => Promise<ScenarioDeal>;
export type ResumeScenarios = (input: { token?: string; ids: unknown; at: number }) => Promise<ScenarioDeal>;
export type AnswerScenario = (input: { token: string; si: number; bi: number; pick: number; hints: number }) => Promise<ScenarioAnswer>;
