/**
 * Word counting for written tasks: the app's copy of the website's rule
 * (src/lib/course/words.ts). Pure; the server decides, the screen shows a
 * live count with the same rule (__tests__/r12-task-post-link.test.ts checks
 * both give the same answers).
 */

/** Words are runs of letters or digits (any script, with their accent and vowel marks), joined by ' or - inside a word. */
export function countWords(text: string | null | undefined): number {
  if (!text) return 0;
  const m = text.match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:['’-][\p{L}\p{N}][\p{L}\p{N}\p{M}]*)*/gu);
  return m ? m.length : 0;
}

export type WordLimits = { minWords?: number | null; maxWords?: number | null };

/** A plain sentence when the text is outside the limits, else null. */
export function wordProblem(text: string, limits: WordLimits): string | null {
  const n = countWords(text);
  const min = limits.minWords && limits.minWords > 0 ? limits.minWords : null;
  const max = limits.maxWords && limits.maxWords > 0 ? limits.maxWords : null;
  if (min !== null && n < min) return `Write a little more. Aim for at least ${min} words.`;
  if (max !== null && n > max) return `This is too long. Keep it under ${max} words.`;
  return null;
}
