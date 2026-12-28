/** Small facts about an AI patient session. Pure; the server and the screen both use them. */

/** How long an interview runs. */
export const SESSION_LIMIT_S = 12 * 60;
/** A gap longer than this between two messages is time away, not thinking or typing. */
const AWAY_S = 120;

/** Seconds really spent in the conversation, from the times its messages were saved. */
export function activeSeconds(startedAt: string | null | undefined, savedAt: readonly (string | null | undefined)[]): number {
  const times = [startedAt, ...savedAt].map((t) => Date.parse(String(t))).filter((t) => !Number.isNaN(t)).sort((a, b) => a - b);
  let sum = 0;
  for (let k = 1; k < times.length; k++) sum += Math.min(AWAY_S, (times[k]! - times[k - 1]!) / 1000);
  return Math.floor(sum);
}

/** Stars for a debrief score. The score is out of 5 (src/lib/ai/schemas.ts). */
export function starsFor(score?: number | null): 0 | 1 | 2 | 3 {
  if (typeof score !== "number") return 0;
  return score >= 4 ? 3 : score >= 3 ? 2 : score >= 2 ? 1 : 0;
}

/** The mode is kept inside the session's saved seed, next to the drawn variant. */
export function markGraded<T extends object>(variant: T): T & { mode: "graded" } {
  return { ...variant, mode: "graded" };
}

export function isGradedSeed(seed: unknown): boolean {
  try {
    const v = (typeof seed === "string" ? JSON.parse(seed) : seed) as { mode?: unknown } | null;
    return v?.mode === "graded";
  } catch {
    return false;
  }
}
