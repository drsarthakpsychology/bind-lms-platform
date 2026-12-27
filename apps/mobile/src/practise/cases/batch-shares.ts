/**
 * How the whole batch did on today's case, shown after the student has
 * answered: one bar cut into shares, theirs marked. Shares only, never a number
 * of students. Same rule as the website (src/lib/games/daily/engine.ts batchShares).
 */
export type BatchToday = { played: number; solved: number; within3: number; scope: "batch" | "everyone"; mine?: "quick" | "solved" | "missed" | null };

/** Fewer finished than this and nothing is shown: a share of three people points at them. */
export const MIN_FOR_SHARES = 5;

export function batchShares(s: Pick<BatchToday, "played" | "solved" | "within3">): { quick: number; solved: number; missed: number } | null {
  if (!(s.played >= MIN_FOR_SHARES)) return null;
  const quick = Math.round((s.within3 / s.played) * 100);
  const missed = Math.round(((s.played - s.solved) / s.played) * 100);
  return { quick, missed, solved: Math.max(0, 100 - quick - missed) };
}
