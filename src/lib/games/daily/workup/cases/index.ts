import { wk, type Src } from "../build";
import type { Workup } from "../types";
import { MOOD_1 } from "./mood-1";

const SOURCES: Record<string, Src>[] = [MOOD_1];

/** Every written work-up, by case id. */
export const WORKUPS: Record<string, Workup> = Object.fromEntries(SOURCES.flatMap((s) => Object.entries(s)).map(([id, src]) => [id, wk(src)]));
