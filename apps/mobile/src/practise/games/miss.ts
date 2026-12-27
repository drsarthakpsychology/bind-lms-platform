export type Miss = { prompt: string; answer: string; why: string };

/**
 * The line under a missed answer, or "" when it only says the prompt again.
 * "Which word fits: <definition>" with the answer "X" often comes back as
 * "X: <definition>", the same words twice in a row on the end screen.
 */
export function missWhy(m: Miss): string {
  const why = m.why.trim();
  const rest = why.startsWith(`${m.answer}:`) ? why.slice(m.answer.length + 1).trim() : why;
  if (!rest) return "";
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  return norm(m.prompt).includes(norm(rest)) ? "" : why;
}
