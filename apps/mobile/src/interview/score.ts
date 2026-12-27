export type SelfScore = { pct: number; band: "strong" | "okay" | "weak" };
/** The website's selfScore: share of points covered, minus 15 for each slip admitted. */
export function selfScore(mustCover: number, covered: number, redFlags: number): SelfScore {
  const base = mustCover > 0 ? (Math.min(covered, mustCover) / mustCover) * 100 : 0;
  const pct = Math.max(0, Math.min(100, Math.round(base - 15 * Math.max(0, redFlags))));
  return { pct, band: pct >= 75 ? "strong" : pct >= 45 ? "okay" : "weak" };
}
