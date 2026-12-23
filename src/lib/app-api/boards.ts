import "server-only";
import { loadQuizBoard } from "@/lib/learn/leaderboard";
import { loadPlainBoard } from "@/lib/points/view";
import { loadMyCohorts } from "@/lib/cohorts/access";
import { BOARDS, scopeLine } from "@/lib/standing/boards";
import { loadAccuracyBoard } from "@/lib/games-sims/server/results";
import type { ApiGate } from "@/lib/auth/api-guard";
import { loadAdminBoard } from "@/lib/standing/admin-board-data";
import type { AdminQuery } from "@/lib/standing/admin-board";
import type { Leaderboard } from "./contract-practise-admin";

/**
 * Leaderboards for the app. The app of today reads GET /leaderboards/points
 * (src/lib/points/view.ts). The three boards here answer older installed apps,
 * with the same points behind them, and the admin's list. The quiz board and
 * each game's accuracy board are as before. Every board shows the student's
 * own cohort only; other students' account ids are never sent.
 */
export const BOARD_GATES: Record<"league" | "quiz" | "overall", ApiGate> = {
  league: { path: "/leaderboard" },
  quiz: { path: "/games/leaderboard", flag: "learn" },
  overall: { path: "/leaderboard/overall" },
};

/** The games that keep an accuracy board this week. */
export const GAME_BOARDS = ["rx", "mse", "comorbid"] as const;
export type GameBoard = (typeof GAME_BOARDS)[number];

async function scope(userId: string): Promise<string> {
  return scopeLine((await loadMyCohorts(userId).catch(() => [])).map((c) => c.name));
}

/**
 * The admin answer: every student in the chosen cohort (or all), zero scores
 * included, real names, searched, sorted and cut into pages. The caller must
 * have checked the viewer is an admin.
 */
export async function adminLeaderboard(board: "league" | "quiz" | "overall", query: AdminQuery): Promise<Leaderboard> {
  const b = BOARDS[board];
  const p = await loadAdminBoard(board, query);
  const cohort = p.query.cohort ? (p.cohorts.find((c) => c.id === p.query.cohort)?.name ?? null) : null;
  return {
    v: 1,
    board,
    label: b.label,
    period: b.period,
    explainer: b.explainer,
    scope: `${cohort ?? "All cohorts"}. Every student, full names.`,
    rows: p.rows.map((r) => ({ rank: r.rank, name: r.name, points: r.points, me: false, title: r.cohorts.join(", ") || null, extra: r.extra })),
    me: { rank: null, total: p.total },
    raw: {},
    admin: { page: p.page, pages: p.pages, size: p.size, total: p.total, matched: p.matched, q: p.query.q, cohort: p.query.cohort, sort: p.query.sort, dir: p.query.dir, cohorts: p.cohorts },
  };
}

export async function leaderboard(board: "league" | "quiz" | "overall", userId: string): Promise<Leaderboard> {
  const b = BOARDS[board];
  const head = { v: 1 as const, board, label: b.label, period: b.period, explainer: b.explainer };
  if (board === "quiz") {
    const [{ rows, myRank, total }, line] = await Promise.all([loadQuizBoard(userId, { strict: true }), scope(userId)]);
    return { ...head, scope: line, rows: rows.map((r) => ({ rank: r.rank, name: r.name, points: r.weekXp, me: r.me, title: null, extra: { xp: r.xp, streak: r.streak } })), me: { rank: myRank, total }, raw: {} };
  }
  const [rows, line] = await Promise.all([loadPlainBoard(userId, board === "league" ? "week" : "all"), scope(userId)]);
  // No "number 60 of 69": older apps only write that line when they get a place.
  return { ...head, scope: line, rows: rows.map((r) => ({ ...r, title: null, extra: null })), me: { rank: null, total: rows.length }, raw: {} };
}

export async function gameBoard(game: GameBoard, userId: string): Promise<Leaderboard> {
  const { ranked, mine, live } = await loadAccuracyBoard(game, userId);
  return {
    v: 1,
    board: `game:${game}`,
    label: "This week's accuracy",
    period: "This week",
    explainer: "Ranked on accuracy, with enough answers this week.",
    scope: await scope(userId),
    rows: ranked.map((r) => ({ rank: r.rank, name: r.name, points: r.accuracy, me: r.me, title: null, extra: { tags: r.tags, bestStreak: r.bestStreak, rounds: r.rounds } })),
    me: { rank: mine?.rank ?? null, total: ranked.length },
    raw: { live },
  };
}
