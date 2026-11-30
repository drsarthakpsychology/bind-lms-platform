import { p, t, type BlitzFact } from "./facts";

/**
 * Helpers for the applied-field fast facts (ids f:901 on): each opens with a
 * short picture from an Indian clinic, school, court, workplace or ground.
 */
type Ex = Parameters<typeof p>[9];
type Opts = [string, string, string, string];
type Lv = 1 | 2 | 3 | 4 | 5;

export const cp = (id: string, topic: string, level: Lv, vignette: string, prompt: string, options: Opts, answer: 0 | 1 | 2 | 3, why: string, learn: string, objective: string, ex: Ex, module: string): BlitzFact => ({ ...p(id, topic, level, prompt, options, answer, why, learn, objective, ex, module), case: vignette });
export const ct = (id: string, topic: string, level: Lv, vignette: string, statement: string, answer: boolean, why: string, learn: string, objective: string, ex: Ex, module: string): BlitzFact => ({ ...t(id, topic, level, statement, answer, why, learn, objective, ex, module), case: vignette });
