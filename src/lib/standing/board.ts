import "server-only";
import { isHiddenAccount } from "@/lib/people/hidden";
import { loadBoardHiddenIds } from "@/lib/people/hidden-ids";
import { isRemovedAccount } from "@/lib/people/removal-rules";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { keepAlive, tracked } from "@/lib/db/keep-alive";
import { createAdminClient } from "@/lib/supabase/server";
import { pageAllResult } from "@/lib/db/counts";
import { isDbUnreachable } from "@/lib/db/unreachable";
import { displayName } from "@/lib/learn/leaderboard";
import { normalise, addDays } from "@/lib/learn/engine";
import { istToday } from "@/lib/practice/streaks";
import { hoursOf, rankRows, standingFor } from "./score";
import { sameGroup } from "./boards";
import { loadCohortMapStrict } from "./cohort-map";


export type StandingRow = {
  userId: string;
  name: string;
  cohortIds: string[];
  points: number;
  level: number;
  title: string;
  nextTitle: string | null;
  toNext: number;
  pct: number;
  hours: number;
  lectureHours: number;
  lessonsDone: number;
  weekXp: number;
  rank: number;
};

/**
 * How long one read of the whole board is shared between requests. The totals
 * are quick by themselves (23 Dec 2026: 16 ms, at most 2 s over 1,500 calls);
 * the 20 to 28 second waits were reads queueing while the database was busy.
 * So the cure is to ask less often: after five minutes the shared copy is
 * still shown at once while a new one is read in the background.
 */
export const STANDING_TTL_SECONDS = 300;

/** How long the last good board may stand in while the database cannot be read (per server). */
export const STANDING_LAST_GOOD_MS = 6 * 60 * 60 * 1000;

type Board = { rows: StandingRow[] };

/**
 * A read of the board that did not finish. Nothing is built from the part
 * that did arrive: half a board would rank students wrongly, and it would be
 * shared with everyone for minutes.
 */
export class StandingReadError extends Error {
  readonly standingRead = true;
  /** Lets the app API answer 503 "try again" instead of a 500 (see isDbUnreachable). */
  readonly dbUnreachable: boolean;
  constructor(part: string, error: { code?: string; message?: string; dbUnreachable?: boolean }) {
    super(`standing board: the ${part} read failed (${`${error.code ?? ""} ${error.message ?? ""}`.trim() || "no details"})`);
    this.name = "StandingReadError";
    this.dbUnreachable = isDbUnreachable(error);
  }
}
/** True for a StandingReadError (by its mark, so it holds across server bundles). */
export function isStandingReadError(e: unknown): boolean {
  return Boolean(e && typeof e === "object" && (e as { standingRead?: unknown }).standingRead === true);
}
const isReadError = isStandingReadError;
/** What a page says when there is no board to show (plain words, shown once, small). */
export const BOARD_TRY_AGAIN = "We could not load the board just now. Please try again.";

/** The last board this server read in full, kept so a short outage shows it instead of nothing. */
let lastGood: { board: Board; at: number } | null = null;
/** Tests only. */
export function resetStandingLastGood() {
  lastGood = null;
}

/**
 * Every student's level, points and hours, ranked. Read with the server key;
 * students only ever see first names and initials (see the board page).
 *
 * The board is the same for everyone (each viewer's own slice is cut from it
 * afterwards, see loadMyBoard), so one read is shared by every request for
 * STANDING_TTL_SECONDS. It holds no request data: the key is fixed and the
 * read never looks at the viewer. Outside a Next server (tests, scripts) or if
 * the shared cache fails, it reads fresh.
 *
 * When the database cannot be read, nothing wrong is stored: the shared copy
 * keeps serving the last good board while it is rebuilt in the background,
 * and if there is no shared copy this server's own last good board is used.
 * Only when there is no good board at all does this throw (StandingReadError).
 */
export const loadStanding = cache(async (): Promise<Board> => {
  try {
    const board = await readStanding();
    lastGood = { board, at: Date.now() };
    return board;
  } catch (e) {
    if (lastGood && Date.now() - lastGood.at <= STANDING_LAST_GOOD_MS) {
      console.warn("standing board: read failed, showing the last good board:", e instanceof Error ? e.message : e);
      return lastGood.board;
    }
    throw e;
  }
});

async function readStanding(): Promise<Board> {
  keepAlive();
  try {
    return await sharedStanding();
  } catch (e) {
    // The read itself failed (it has already been tried twice): asking again now only adds load.
    if (isReadError(e)) throw e;
    // The shared cache is not there (tests, scripts): read fresh.
    return loadStandingFresh();
  }
}

const sharedStanding = unstable_cache(() => tracked(loadStandingFresh()), ["standing-board-v1"], { revalidate: STANDING_TTL_SECONDS, tags: ["standing-board"] });

/** A database function that has not been created yet (the totals then count as zero, as before). */
const functionMissing = (e: { code?: string; message?: string }) => e.code === "PGRST202" || e.code === "42883";

/**
 * The board read straight from the database (for jobs that settle results and must not use a copy up to a few minutes old).
 * Throws StandingReadError when any part of the read fails; it never answers with a part of the board.
 */
export async function loadStandingFresh(): Promise<Board> {
  const admin = createAdminClient();
  type Total = { user_id: string; platform_seconds: number; watched_seconds: number; lessons_done: number };
  type Profile = { id: string; name: string | null; email: string | null; role: string; is_test: boolean | null; status: string | null; block_reason: string | null };
  type Learn = { user_id: string; xp: number | null; state_xp: unknown; history: unknown };
  // Paged: a function's rows obey the same 1000-row limit as a table's.
  const [profilesRes, learnRes, totalRowsRes, cohorts] = await Promise.all([
    pageAllResult<Profile>(() => admin.from("profiles").select("id, name, email, role, is_test, status, block_reason").eq("role", "student").order("id"), { label: "standing profiles" }),
    // Only the two parts of the progress the board uses (points and the day log), not the whole state.
    pageAllResult<Learn>(() => admin.from("learn_progress").select("user_id, xp, state_xp:state->xp, history:state->history").order("user_id"), { label: "standing learn_progress" }),
    pageAllResult<Total>(() => admin.rpc("standing_totals").order("user_id"), { label: "standing_totals" }),
    loadCohortMapStrict().catch((e: unknown) => {
      throw new StandingReadError("cohort members", e instanceof Error ? e : { message: String(e) });
    }),
  ]);
  if (profilesRes.error) throw new StandingReadError("profiles", profilesRes.error);
  if (learnRes.error) throw new StandingReadError("learn progress", learnRes.error);
  if (totalRowsRes.error && !functionMissing(totalRowsRes.error)) throw new StandingReadError("totals", totalRowsRes.error);
  const profiles = profilesRes.rows;
  const learn = learnRes.rows;
  const totalRows = totalRowsRes.rows ?? [];
  const totals = new Map<string, Total>();
  for (const t of totalRows) {
    totals.set(t.user_id, t);
  }
  const weekStart = addDays(istToday(), -6);
  const xp = new Map<string, number>();
  const weekXp = new Map<string, number>();
  for (const l of learn) {
    const st = normalise({ xp: l.state_xp, history: l.history });
    xp.set(l.user_id as string, st.xp || Number(l.xp) || 0);
    weekXp.set(l.user_id as string, Object.entries(st.history).reduce((a, [d, x]) => (d >= weekStart ? a + Number(x) : a), 0));
  }
  // Ended batches (until reopened) and people who have not started yet are on no board.
  const off = await loadBoardHiddenIds().catch(() => new Set<string>());
  const rows = profiles
    .filter((p) => !off.has(p.id as string) && !isHiddenAccount(p) && !isRemovedAccount(p))
    .map((p) => {
      const id = p.id as string;
      const t = totals.get(id);
      const tot = {
        learnXp: xp.get(id) ?? 0,
        platformSeconds: Number(t?.platform_seconds ?? 0),
        watchedSeconds: Number(t?.watched_seconds ?? 0),
        lessonsDone: Number(t?.lessons_done ?? 0),
      };
      const s = standingFor(tot);
      return {
        userId: id,
        name: displayName(p.name as string | null, String(p.email ?? "")),
        cohortIds: cohorts.get(id) ?? [],
        ...s,
        hours: hoursOf(tot.platformSeconds),
        lectureHours: hoursOf(tot.watchedSeconds),
        lessonsDone: tot.lessonsDone,
        weekXp: weekXp.get(id) ?? 0,
      };
    });
  return { rows: rankRows(rows) };
}

/**
 * The overall board a student sees: people who share a cohort with them.
 * Someone in no cohort sees only others in no cohort (see sameGroup).
 */
export async function loadMyBoard(userId: string): Promise<{ rows: StandingRow[]; me: StandingRow | null }> {
  const { rows } = await loadStanding();
  const me = rows.find((r) => r.userId === userId) ?? null;
  const mine = me?.cohortIds ?? [];
  const peers = rows.filter((r) => r.userId === userId || sameGroup(mine, r.cohortIds));
  const ranked = rankRows(peers);
  return { rows: ranked, me: ranked.find((r) => r.userId === userId) ?? me };
}
