/**
 * The practicals, by experiment id. An experiment with an entry here runs as
 * a six-stage practical; the five option-picking ones are method exercises;
 * the rest keep the older five-step flow.
 */
import type { Practical } from "../practical";
import { MULLER } from "./muller";
import { REACTION } from "./reaction";
import { SERIAL } from "./serial";
import { SIGNAL } from "./signal";
import { STROOP } from "./stroop";

export const PRACTICALS: Practical[] = [STROOP, REACTION, SIGNAL, SERIAL, MULLER];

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
