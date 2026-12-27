import type { RunOut } from "./types";

export type StageId = "participant" | "design" | "data" | "class" | "stats" | "report";
export const ORDER: StageId[] = ["participant", "design", "data", "class", "stats", "report"];

/** The furthest stage open, as an index into ORDER (a run with too few clean trials stops at Your data). */
export function reachedIndex(run: RunOut | null): number {
  if (!run) return 0;
  return run.summary.usable ? Math.min(Math.max(1, run.stage), 5) : Math.min(Math.max(1, run.stage), 2);
}
