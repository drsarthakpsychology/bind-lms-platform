/**
 * There is one leaderboard (/leaderboard, src/lib/points). These three names
 * stay for two reasons: phones with an older app still ask for them, and the
 * admin list has two of them as tabs (this week, all time). Pure.
 */
export const BOARDS = {
  league: { key: "league", label: "This week", short: "This week", href: "/leaderboard", explainer: "Points since Monday, out of 100.", period: "This week" },
  quiz: { key: "quiz", label: "Games", short: "Games", href: "/leaderboard", explainer: "Points from quizzes and games.", period: "This week" },
  overall: { key: "overall", label: "All time", short: "All time", href: "/leaderboard", explainer: "Every week's points added up.", period: "All time" },
} as const;

export type BoardKey = keyof typeof BOARDS;

export const LEADERBOARD = { href: "/leaderboard", label: "Leaderboard", explainer: "This week, most improved and OPD teams" } as const;

/**
 * Who belongs on my board. A student in a cohort sees people who share at
 * least one cohort with them. A student in no cohort sees only others in no
 * cohort, so nobody ever sees another cohort's names.
 */
export function sameGroup(mine: readonly string[], theirs: readonly string[]): boolean {
  if (!mine.length) return !theirs.length;
  return theirs.some((c) => mine.includes(c));
}

/** The plain scope line under a board's title. */
export function scopeLine(cohortNames: readonly string[]): string {
  const who = cohortNames.length ? cohortNames.join(" & ") : "Students not in a cohort yet";
  return `${who} only. First name and initial.`;
}

/**
 * Which rows of a ranked board to show: the top `top`, plus me and the people
 * either side of me. Returns indexes in board order.
 */
export function boardWindow(length: number, meIndex: number, top = 10): number[] {
  const keep = new Set<number>();
  for (let k = 0; k < Math.min(top, length); k++) keep.add(k);
  if (meIndex >= 0 && meIndex < length) for (const k of [meIndex - 1, meIndex, meIndex + 1]) if (k >= 0 && k < length) keep.add(k);
  return [...keep].sort((a, b) => a - b);
}
