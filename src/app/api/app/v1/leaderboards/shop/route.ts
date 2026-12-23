import { loadLearnState } from "@/app/(dashboard)/study/actions";
import { appRoute } from "@/lib/app-api/route";
import type { XpShop } from "@/lib/app-api/contract-practise-admin";
import { liveStreak } from "@/lib/learn/engine";
import { xpBalance } from "@/lib/leagues/xp";
import { istToday } from "@/lib/practice/streaks";

export const runtime = "nodejs";

/**
 * GET /api/app/v1/leaderboards/shop. The points shop is gone (23 Dec 2026):
 * nothing is listed and nothing can be bought. The address stays because the
 * app's Practise page reads the streak and XP numbers here, and installed
 * apps (build 304) still ask for it.
 */
export const GET = appRoute({ auth: "bearer", gates: { path: "/leaderboard" } }, async ({ user }): Promise<XpShop> => {
  const [bal, learn] = await Promise.all([xpBalance(user.profile.id), loadLearnState()]);
  const streak = learn?.streak ?? { count: 0, best: 0, lastDay: null, freezes: 0 };
  return {
    v: 1,
    ready: false,
    balance: bal.balance,
    streak: { count: streak.count, alive: liveStreak(streak, istToday()) > 0 },
    repair: { ok: false, text: "The points shop has closed." },
    items: [],
    looks: [],
    note: "The points shop has closed. Your XP stays yours.",
  };
});
