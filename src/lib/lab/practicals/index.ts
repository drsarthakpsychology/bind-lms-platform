/**
 * The practicals, by experiment id. An experiment with an entry here runs as
 * a six-stage practical; the five option-picking ones are method exercises;
 * the rest keep the older five-step flow. Digit span and change detection
 * moved to the six stages; records saved by their older flow still load (the
 * headline keys are the same) and older app builds keep their older screens.
 */
import type { Practical, TaskKind } from "../practical";
import { CHANGE } from "./change";
import { DIGIT_SPAN } from "./digit";
import { MULLER } from "./muller";
import { REACTION } from "./reaction";
import { SERIAL } from "./serial";
import { SIGNAL } from "./signal";
import { STROOP } from "./stroop";

export const PRACTICALS: Practical[] = [STROOP, REACTION, SIGNAL, SERIAL, MULLER, DIGIT_SPAN, CHANGE];

/** The task kinds app builds from before digit span and change detection moved could run. */
const FIRST_KINDS: readonly TaskKind[] = ["choice", "detect", "recall", "adjust"];

/**
 * The practical ids an app build can run. Level 1: builds that know only the first
 * four task kinds (they keep digit span and change detection on their older screens,
 * which the server still accepts). Level 2: builds that know every kind.
 */
export function practicalIdsFor(level: 1 | 2): string[] {
  return PRACTICALS.filter((p) => level >= 2 || FIRST_KINDS.includes(p.kind)).map((p) => p.id);
}

export function practicalById(id: string): Practical | undefined {
  return PRACTICALS.find((p) => p.id === id);
}

/** Option-picking activities: useful, but nobody collects their own trial data in them. */
export const METHOD_EXERCISES: readonly string[] = ["bias-spotter", "design-study", "correlation-cause", "conservation", "attribution"];

export type LabKind = "practical" | "exercise" | "experiment";

export function labKind(id: string): LabKind {
  return practicalById(id) ? "practical" : METHOD_EXERCISES.includes(id) ? "exercise" : "experiment";
}

export const LAB_KIND_LABEL: Record<LabKind, string> = { practical: "Practical", exercise: "Method exercise", experiment: "Experiment" };
