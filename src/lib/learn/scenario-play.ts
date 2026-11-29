/**
 * "What would you do?" dealt and graded on the server: the pure rules
 * (src/app/(dashboard)/practice/scenarios/actions.ts adds the sign-in, the
 * signed round, the answer history and the XP). Never import this from a
 * client component: it holds every case with its grades.
 */
import { hash32 } from "@/lib/cases/fresh";
import { seededRng } from "@/lib/history/order";
import { XP } from "./engine";
import { SCENARIOS, type Choice, type Scenario } from "./scenarios";
import type { BeatReveal, ChoiceFeedback, ScenarioView } from "./scenario-view";

/** Cases in one round. */
export const ROUND_SIZE = 5;

/** The cases a round is dealt from: one note's, or all. */
export function scenarioPool(noteId?: string): Scenario[] {
  return noteId ? SCENARIOS.filter((x) => x.noteId === noteId) : SCENARIOS;
}

/** The order a step's choices are shown in: fixed per round (seed), case and step, so a resume shows the same order. */
export function choiceOrder(seed: number, id: string, bi: number, n: number): number[] {
  const rng = seededRng(hash32(`${seed}|${id}|${bi}`));
  const a = [...Array(n).keys()];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** A case as the browser sees it before answering: no grades, results, reasons or debrief. */
export function scenarioView(sc: Scenario, seed: number): ScenarioView {
  return {
    id: sc.id,
    topic: sc.topic,
    who: sc.who,
    ...(sc.opening ? { opening: { setting: sc.opening.setting, lines: [...sc.opening.lines] } } : {}),
    ...(sc.facts ? { facts: sc.facts.map((f) => ({ kind: f.kind, text: f.text })) } : {}),
    beats: sc.beats.map((b, bi) => ({
      says: b.says,
      ...(b.context ? { context: b.context } : {}),
      ...(b.hints ? { hints: [...b.hints] as [string, string, string] } : {}),
      choices: choiceOrder(seed, sc.id, bi, b.choices.length).map((k) => ({ text: b.choices[k]!.text })),
    })),
  };
}

/** 2 full marks, 1 a near miss ("okay, but", or a best answer after two or more hints), 0 wrong. */
export function markOf(c: Choice, hints: number): 0 | 1 | 2 {
  if (c.outcome === "best") return hints < 2 ? 2 : 1;
  return c.outcome === "ok" ? 1 : 0;
}

function feedback(c: Choice): ChoiceFeedback {
  return { text: c.text, outcome: c.outcome, consequence: c.consequence, ...(c.grade ? { grade: c.grade } : {}), ...(c.result ? { result: c.result } : {}), ...(c.why ? { why: c.why } : {}) };
}

/** Clean whole numbers from the browser. */
export function whole(x: unknown, max: number): number | null {
  return typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= max ? x : null;
}

/**
 * The answer to one step: `pick` is the choice's place in the order shown.
 * Null when the step or the pick does not exist. `mark` is given when a
 * stored first answer decides it (a retry gets the first answer back).
 */
export function revealBeat(sc: Scenario, bi: number, seed: number, pick: number, hints: number, mark?: 0 | 1 | 2): Omit<BeatReveal, "done"> | null {
  const beat = sc.beats[bi];
  if (!beat) return null;
  const order = choiceOrder(seed, sc.id, bi, beat.choices.length);
  const picked = beat.choices[order[pick] ?? -1];
  if (!picked) return null;
  const last = bi === sc.beats.length - 1;
  return { pick, mark: mark ?? markOf(picked, hints), choices: order.map((k) => feedback(beat.choices[k]!)), ...(last && sc.learn ? { learn: sc.learn } : {}) };
}

/**
 * A finished case from its steps' marks ("si.bi.mark" keys, as the signed
 * round carries them): right when every step took full marks. XP is paid
 * per full-marks step (the ledger pays a case once a day).
 */
export function caseResult(sc: Scenario, si: number, answers: readonly string[]): { correct: boolean; xp: number } {
  const marks = new Map<number, number>();
  for (const k of answers) {
    const [a, b, m] = k.split(".").map(Number);
    if (a === si && Number.isInteger(b) && Number.isInteger(m)) marks.set(b!, m!);
  }
  let full = 0;
  for (let bi = 0; bi < sc.beats.length; bi++) if (marks.get(bi) === 2) full++;
  return { correct: full === sc.beats.length, xp: full * XP.correct };
}

/** The round's answers with this step's mark in place of any earlier one. */
export function withMark(answers: readonly string[], si: number, bi: number, mark: number): string[] {
  const key = `${si}.${bi}.`;
  return [...answers.filter((k) => !k.startsWith(key)), `${key}${mark}`];
}
