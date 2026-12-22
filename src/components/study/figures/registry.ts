import type { FigureDef } from "./types";
import { ANATOMY } from "./anatomy";
import { CHARTS } from "./charts";
import { withLeaders } from "./leaders";


const drawn = Object.fromEntries([...ANATOMY, ...CHARTS].map((f) => [f.id, withLeaders(f)]));

/** Two drawings of the same thing became one. The old id still works and draws the one that was kept. */
export const FIGURE_ALIAS: Record<string, string> = { "eeg-1020": "eeg-10-20", "ect-from-above": "ect-placements" };

/** Every figure by id. Anatomy figures live in ./anatomy, clinical and psychology charts in ./charts. */
export const FIGURES: Record<string, FigureDef> = { ...drawn, ...Object.fromEntries(Object.entries(FIGURE_ALIAS).map(([old, kept]) => [old, drawn[kept]])) };
