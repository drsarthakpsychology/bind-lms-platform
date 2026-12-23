/**
 * Patient decisions, dealt and graded on the server (newer servers: the tool
 * load says `dealt: true`). The phone holds the round's cases without grades
 * (src/lib/learn/scenario-view.ts on the website) and learns a step's grades
 * only after the answer: play wwyd.deal, wwyd.resume and wwyd.answer. A
 * step's first answer is final; the server writes the answer history and
 * pays the XP. The round's place is kept in the case progress (slot "round",
 * the same one the website uses), so a round goes on from either.
 */
import { ApiFailure } from "@/api/errors";
import { play } from "../api";
import type { CaseLibrary } from "../contract";
import type { Grade, StepKey } from "../player/types";

export type WwydOutcome = "best" | "ok" | "harm";
export type WwydBeat = { says: string; context?: string; hints?: string[]; choices: { text: string }[] };
export type WwydCase = { id: string; topic: string; who: string; opening?: { setting: string; lines: string[] }; facts?: { kind: string; text: string }[]; beats: WwydBeat[] };
export type WwydChoice = { text: string; outcome: WwydOutcome; grade?: string; consequence: string; result?: string; why?: string };
export type WwydLearn = { concept: string; point: string; errors: string[]; debrief?: string };
export type WwydReveal = { pick: number; mark: 0 | 1 | 2; choices: WwydChoice[]; learn?: WwydLearn; done?: { correct: boolean; xp: number } };
export type WwydDeal = { ok: true; token: string; deck: WwydCase[]; at: number; recycled: boolean };
export type WwydAnswer = { ok: true; token: string; reveal: WwydReveal };

/** A round left half way, as the website saves it (clinic-games.tsx SavedRound). */
export type WwydSaved = { deck: string[]; si: number; bi: number; answers: { id: string; correct: boolean }[]; recycled?: boolean; token?: string; xp?: number };

/** The case-progress slot the website keeps the open round in. */
export const ROUND_SLOT = "round";

/** The tool load from a newer server: the round is dealt through the play moves. */
export const isDealt = (data: Record<string, unknown> | undefined): boolean => data?.dealt === true;

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object";

/** The saved round from the case progress, when it can be carried on. Pure. */
export function savedRound(cases: CaseLibrary | null | undefined): WwydSaved | null {
  const row = cases?.progress.find((p) => p.item === ROUND_SLOT);
  const s = row?.state;
  if (!isObj(s) || !Array.isArray(s.deck) || !s.deck.length || !s.deck.every((x) => typeof x === "string") || typeof s.si !== "number" || typeof s.bi !== "number") return null;
  return {
    deck: s.deck as string[],
    si: s.si,
    bi: s.bi,
    answers: Array.isArray(s.answers) ? (s.answers as unknown[]).filter((a): a is { id: string; correct: boolean } => isObj(a) && typeof a.id === "string" && typeof a.correct === "boolean") : [],
    ...(typeof s.recycled === "boolean" ? { recycled: s.recycled } : {}),
    ...(typeof s.token === "string" ? { token: s.token } : {}),
    ...(typeof s.xp === "number" && s.xp > 0 ? { xp: Math.round(s.xp) } : {}),
  };
}

const okDeal = (d: unknown): WwydDeal => {
  if (!isObj(d) || d.ok !== true || typeof d.token !== "string" || !Array.isArray(d.deck) || !d.deck.length) throw new ApiFailure("bad_request", "That didn't load. Try again.");
  return d as unknown as WwydDeal;
};

/** What a round was asked for: a topic, one note's patients, or one patient first. */
export type WwydAsk = { topic?: string; noteId?: string; item?: string };
/** A new round (never-played cases first, picked on the server from its own answer history). */
export async function dealRound(asked: WwydAsk = {}): Promise<WwydDeal> {
  return okDeal(await play<unknown>("wwyd", "deal", asked));
}

/** Carry on a saved round. Throws when the server will not (a case gone, the round too old). */
export async function resumeRound(s: WwydSaved): Promise<WwydDeal> {
  return okDeal(await play<unknown>("wwyd", "resume", { ...(s.token ? { token: s.token } : {}), ids: s.deck, at: s.si }));
}

/** Grade one step on the server. `pick` is the choice's place in the order shown. */
export async function answerStep(input: { token: string; si: number; bi: number; pick: number; hints: number }): Promise<WwydAnswer> {
  const r = await play<unknown>("wwyd", "answer", input);
  if (!isObj(r) || r.ok !== true || typeof r.token !== "string" || !isObj(r.reveal) || !Array.isArray((r.reveal as { choices?: unknown }).choices)) throw new ApiFailure("bad_request", "That didn't save. Tap Check again.");
  return r as unknown as WwydAnswer;
}

/** The server says this round can no longer be answered (expired, or not this student's): start a new one. */
export const isEnded = (e: unknown): boolean => e instanceof ApiFailure && e.details?.ended === true;

const GRADES = new Set<string>(["best", "acceptable", "poor", "harmful"]);
const OUTCOME_GRADE: Record<WwydOutcome, Grade> = { best: "best", ok: "acceptable", harm: "harmful" };

/** A choice's grade for the player: best stays best; a deep case's own grade otherwise (weak reads as weak, not harmful). */
function gradeOf(c: WwydChoice): Grade {
  if (c.outcome === "best") return "best";
  return c.grade && GRADES.has(c.grade) && c.grade !== "best" ? (c.grade as Grade) : OUTCOME_GRADE[c.outcome] ?? "poor";
}

/**
 * The server's answer as the shared player's key: every choice with its
 * grade and what happens, the picked one with its result and why, the best
 * one's reason, and on a case's last step the take-away. Pure.
 */
export function keyFromServer(r: WwydReveal, hints: number): StepKey {
  const options: StepKey["options"] = {};
  r.choices.forEach((c, i) => {
    const mine = i === r.pick;
    options[String(i)] = mine ? { grade: gradeOf(c), consequence: c.result ?? c.consequence, feedback: c.why ?? null } : { grade: gradeOf(c), feedback: c.consequence };
  });
  const best = r.choices.find((c) => c.outcome === "best");
  const picked = r.choices[r.pick];
  const near = picked?.outcome === "best" && r.mark === 1 ? `Counted as a near miss, because you opened ${hints} hints.` : "";
  const whyBest = best ? [best.result ?? best.consequence, best.why].filter(Boolean).join(" ") : "";
  const l = r.learn;
  return {
    options,
    explanation: {
      whyCorrect: [whyBest, near].filter(Boolean).join("\n\n"),
      ...(l ? { concept: l.concept, implication: l.point, commonErrors: l.errors, ...(l.debrief ? { more: { label: "Debrief", text: l.debrief } } : {}) } : {}),
    },
  };
}
