/**
 * Checking a typed answer in the statistics walk-through. Honest about
 * rounding: an answer is right when it is within half a unit of the last
 * decimal place asked for, or within 2% for answers up to 100 and 0.5% above
 * that (for a student who carried more decimals than we did).
 */
import type { StatStep } from "./practical";

/** Read a typed number: "1,234.5", "12,5" (decimal comma), "\u22123" (a typed minus sign), spaces. */
export function parseNumber(text: string): number | null {
  let t = text.trim().replace(/[\u2212\u2013\u2014]/g, "-").replace(/\s+/g, "");
  if (!t) return null;
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, "");
  else if (/^-?\d+,\d+$/.test(t)) t = t.replace(",", ".");
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export function tolerance(answer: number, dp: number): number {
  const size = Math.abs(answer);
  return Math.max(0.51 * 10 ** -dp, size * (size <= 100 ? 0.02 : 0.005));
}

export type StepCheck = "right" | "wrong" | "sign" | "unreadable";

/** "sign" means the size is right but the sign is flipped, the most common slip with difference scores. */
export function checkStep(step: StatStep, input: string | number): StepCheck {
  if (step.kind === "choice") return input === step.answer ? "right" : "wrong";
  const n = typeof input === "number" ? input : parseNumber(input);
  if (n === null) return "unreadable";
  const tol = tolerance(step.answer, step.dp);
  if (Math.abs(n - step.answer) <= tol) return "right";
  if (step.answer !== 0 && Math.abs(-n - step.answer) <= tol) return "sign";
  return "wrong";
}

/**
 * Score for the record: a step counts when it was answered right without the
 * answer being shown. A choice step counts only when the FIRST pick was right
 * (`missed` marks a wrong first pick); trying again is allowed, for learning.
 */
export function walkScore(steps: readonly StatStep[], state: Record<string, { done: boolean; shown: boolean; hints: number; missed?: boolean }>): { right: number; total: number; hints: number } {
  let right = 0;
  let hints = 0;
  for (const s of steps) {
    const st = state[s.id];
    if (!st) continue;
    hints += st.hints;
    if (st.done && !st.shown && !(s.kind === "choice" && st.missed)) right++;
  }
  return { right, total: steps.length, hints };
}
