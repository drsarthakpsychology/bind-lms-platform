import type { FigureDef } from "./types";
import { ANATOMY } from "./anatomy";
import { CHARTS } from "./charts";
import { FIGURE_ALIAS } from "./files";
import { withLeaders } from "./leaders";

const drawn = Object.fromEntries([...ANATOMY, ...CHARTS].map((f) => [f.id, withLeaders(f)]));

export { FIGURE_ALIAS };

/** Every figure by id. Anatomy figures live in ./anatomy, clinical and psychology charts in ./charts. */
export const FIGURES: Record<string, FigureDef> = { ...drawn, ...Object.fromEntries(Object.entries(FIGURE_ALIAS).map(([old, kept]) => [old, drawn[kept]])) };
