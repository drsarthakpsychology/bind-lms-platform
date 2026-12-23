import "server-only";
import { isHiddenAccount } from "@/lib/people/hidden";
import { loadBoardHiddenIds } from "@/lib/people/hidden-ids";
import { isRemovedAccount } from "@/lib/people/removal-rules";
import { createAdminClient } from "@/lib/supabase/server";
import { allRows } from "@/lib/db/all-rows";
import { addDays, istToday, levelFor, liveStreak, normalise } from "./engine";
import { domainMastery } from "./adaptive";
import { loadCohortMapSafe } from "@/lib/standing/cohort-map";
import { boardWindow, sameGroup } from "@/lib/standing/boards";

export type BoardRow = {
  userId: string;
  name: string;
  email: string;
  xp: number;
  weekXp: number;
  level: number;
  levelTitle: string;
  streak: number;
  accuracy: number | null;
  answered: number;
  mastery: number;
  lastDay: string | null;
};

/** Short display name: "Aanya S." from a name, or the email's first part. */
export function displayName(name: string | null | undefined, email: string): string {
  const n = (name ?? "").trim();
  if (n) {
    const [first, ...rest] = n.split(/\s+/);
    return rest.length ? `${first} ${rest[rest.length - 1][0].toUpperCase()}.` : first;
  }
  const base = email.split("@")[0].replace(/[._-]+/g, " ").trim();
  return base.replace(/\b\w/g, (m) => m.toUpperCase()) || "Student";
}

/**
 * Only the parts of the learn state the board uses (not the whole JSON with
 * every lesson, card and note), named so `slimState` can put them back.
 */
const BOARD_COLS = "user_id, xp, s_xp:state->xp, s_streak:state->streak, s_history:state->history, s_answered:state->answered, s_correct:state->correct, s_coach:state->coach";
const slimState = (r: Record<string, unknown>) => ({ xp: r.s_xp, streak: r.s_streak, history: r.s_history, answered: r.s_answered, correct: r.s_correct, coach: r.s_coach });

/** The board is the same for everyone, so it is read at most once a minute. */
const BOARD_TTL_MS = 60_000;
let boardCache: { at: number; rows: BoardRow[] } | null = null;
let boardReading: Promise<BoardRow[]> | null = null;

/** Tests only: forget the cached board. */
export function resetBoardCache() {
  boardCache = null;
  boardReading = null;
}

/** Everyone's Learn progress, ranked by this week's XP, then total XP (cached for a minute). */
export async function loadBoard(): Promise<BoardRow[]> {
  if (boardCache && Date.now() - boardCache.at < BOARD_TTL_MS) return boardCache.rows;
  // Requests that arrive while the board is being read share that read.
  boardReading ??= readBoard()
    .then((rows) => {
      boardCache = { at: Date.now(), rows };
      return rows;
    })
    .finally(() => {
      boardReading = null;
    });
  return boardReading;
}

async function readBoard(): Promise<BoardRow[]> {
  const admin = createAdminClient();
  const [{ data: rows, error }, { data: profiles, error: pErr }] = await Promise.all([
    allRows(() => admin.from("learn_progress").select(BOARD_COLS).order("user_id")),
    allRows(() => admin.from("profiles").select("id, name, email, role, is_test, status, block_reason").eq("role", "student").order("id")),
  ]);
  // A failed read must not be cached as "nobody on the board".
  if (error || pErr) throw new Error(`leaderboard read failed: ${(error ?? pErr)?.message ?? ""}`);
  const today = istToday();
  const weekStart = addDays(today, -6);
  // Ended batches (until reopened) and people who have not started yet are on no board.
  const off = await loadBoardHiddenIds().catch(() => new Set<string>());
  const prof = new Map((profiles ?? []).filter((p) => !off.has(p.id as string) && !isHiddenAccount(p) && !isRemovedAccount(p)).map((p) => [p.id as string, p]));
  return (rows ?? [])
    .filter((r) => prof.has(r.user_id as string))
    .map((r) => {
      const st = normalise(slimState(r));
      const p = prof.get(r.user_id as string)!;
      const weekXp = Object.entries(st.history).reduce((a, [d, x]) => (d >= weekStart ? a + x : a), 0);
      const lvl = levelFor(st.xp);
      return {
        userId: r.user_id as string,
        name: displayName(p.name as string | null, String(p.email ?? "")),
        email: String(p.email ?? ""),
        xp: st.xp,
        weekXp,
        level: lvl.level,
        levelTitle: lvl.title,
        streak: liveStreak(st.streak, today, st.history),
        accuracy: st.answered ? Math.round((st.correct / st.answered) * 100) : null,
        answered: st.answered,
        mastery: domainMastery(st.coach, "all").pct,
        lastDay: st.streak.lastDay,
      };
    })
    .sort((a, b) => b.weekXp - a.weekXp || b.xp - a.xp);
}

/** What leaves the server for the quiz leaderboard: no emails, no ids. */
export type PublicRow = { rank: number; name: string; weekXp: number; xp: number; streak: number; me: boolean };

/**
 * The quiz leaderboard one student sees: their own cohort only (see
 * sameGroup), ranked by this week's quiz and game XP, then total XP. Shows
 * the top 10 plus the student and the people either side of them. There is
 * no public list of the bottom places (plan §1, "Not adopted": public
 * ranking of the bottom half lowers scores and motivation).
 */
export async function loadQuizBoard(userId: string | null, opts: { strict?: boolean } = {}): Promise<{ rows: PublicRow[]; myRank: number | null; total: number }> {
  // The cohort map decides who sees whom. When it cannot be read (and this
  // server has no last good copy) the board is NOT shown to everyone as one
  // group: `strict` callers get the error (the app answers "try again"), the
  // page gets no rows.
  let everyone: BoardRow[];
  let cohorts: Map<string, string[]>;
  try {
    [everyone, cohorts] = await Promise.all([loadBoard(), loadCohortMapSafe()]);
  } catch (e) {
    if (opts.strict) throw e;
    return { rows: [], myRank: null, total: 0 };
  }
  const mine = (userId && cohorts.get(userId)) || [];
  const board = everyone.filter((r) => r.userId === userId || sameGroup(mine, cohorts.get(r.userId) ?? []));
  const idx = board.findIndex((r) => r.userId === userId);
  const rows = boardWindow(board.length, idx, 10).map((k) => ({
    rank: k + 1,
    name: board[k].name,
    weekXp: board[k].weekXp,
    xp: board[k].xp,
    streak: board[k].streak,
    me: k === idx,
  }));
  return { rows, myRank: idx >= 0 ? idx + 1 : null, total: board.length };
}
