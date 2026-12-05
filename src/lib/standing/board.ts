import "server-only";
import { isHiddenAccount } from "@/lib/people/hidden";
import { isRemovedAccount } from "@/lib/people/removal-rules";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";
import { pageAll } from "@/lib/db/counts";
import { displayName } from "@/lib/learn/leaderboard";
import { normalise, addDays } from "@/lib/learn/engine";
import { istToday } from "@/lib/practice/streaks";
import { hoursOf, rankRows, standingFor } from "./score";
import { sameGroup } from "./boards";
import { loadCohortMap } from "./cohort-map";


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

/** How long one read of the whole board is shared between requests. */
export const STANDING_TTL_SECONDS = 60;

/**
 * Every student's level, points and hours, ranked. Read with the server key;
 * students only ever see first names and initials (see the board page).
 *
 * The board is the same for everyone (each viewer's own slice is cut from it
 * afterwards, see loadMyBoard), so one read is shared by every request for
 * STANDING_TTL_SECONDS. It holds no request data: the key is fixed and the
 * read never looks at the viewer. Outside a Next server (tests, scripts) or if
 * the shared cache fails, it reads fresh.
 */
export const loadStanding = cache(async (): Promise<{ rows: StandingRow[] }> => {
  try {
    return await sharedStanding();
  } catch {
    return loadStandingFresh();
  }
});

const sharedStanding = unstable_cache(() => loadStandingFresh(), ["standing-board-v1"], { revalidate: STANDING_TTL_SECONDS, tags: ["standing-board"] });

/** The board read straight from the database (for jobs that settle results and must not use a copy up to a minute old). */
export async function loadStandingFresh(): Promise<{ rows: StandingRow[] }> {
  const admin = createAdminClient();
  type Total = { user_id: string; platform_seconds: number; watched_seconds: number; lessons_done: number };
  // Paged: a function's rows obey the same 1000-row limit as a table's.
  const [profiles, learn, totalRowsRes, cohorts] = await Promise.all([
    pageAll<{ id: string; name: string | null; email: string | null; role: string; is_test: boolean | null; status: string | null; block_reason: string | null }>(() => admin.from("profiles").select("id, name, email, role, is_test, status, block_reason").eq("role", "student").order("id")),
    // Only the two parts of the progress the board uses (points and the day log), not the whole state.
    pageAll<{ user_id: string; xp: number | null; state_xp: unknown; history: unknown }>(() => admin.from("learn_progress").select("user_id, xp, state_xp:state->xp, history:state->history").order("user_id")),
    pageAll<Total>(() => admin.rpc("standing_totals").order("user_id")),
    loadCohortMap(),
  ]);
  const totals = new Map<string, Total>();
  const totalRows = totalRowsRes ?? [];
  for (const t of totalRows) {
    totals.set(t.user_id, t);
  }
  const weekStart = addDays(istToday(), -6);
  const xp = new Map<string, number>();
  const weekXp = new Map<string, number>();
  for (const l of learn ?? []) {
    const st = normalise({ xp: l.state_xp, history: l.history });
    xp.set(l.user_id as string, st.xp || Number(l.xp) || 0);
    weekXp.set(l.user_id as string, Object.entries(st.history).reduce((a, [d, x]) => (d >= weekStart ? a + Number(x) : a), 0));
  }
  const rows = (profiles ?? [])
    .filter((p) => !isHiddenAccount(p) && !isRemovedAccount(p))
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
