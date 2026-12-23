import "server-only";
/** The small word under a place on Practise: done today, half way, how many are due. Each read fails open (no word). */
import { adminDb } from "@/lib/games-sims/server/results";
import { progressSnapshot } from "@/lib/cases/progress-server";
import { halfDoneDays } from "@/lib/games/daily/half-server";
import { istToday } from "@/lib/learn/engine";
import { dueCount } from "@/lib/quick/server";
import type { PlaceId } from "./places";

export type PlaceStates = Partial<Record<PlaceId, string>>;
export const HALF_WAY = "Half way";
export const DONE_TODAY = "Done today";

async function dailyDone(userId: string): Promise<boolean> {
  try {
    const { data } = (await adminDb()?.from("daily_case_results").select("day").eq("user_id", userId).eq("mode", "daily").eq("day", istToday()).neq("status", "playing").limit(1)) ?? { data: null };
    if ((data ?? []).length > 0) return true;
    const db = adminDb();
    return db ? (await halfDoneDays(db, userId)).includes(istToday()) : false;
  } catch {
    return false;
  }
}

const halfWay = async (userId: string, tool: "wwyd" | "detective") => (await progressSnapshot(userId, tool).catch(() => ({ rows: [] }))).rows.length > 0;

export async function placeStates(userId: string): Promise<PlaceStates> {
  const [daily, clues, decisions, due] = await Promise.all([dailyDone(userId), halfWay(userId, "detective"), halfWay(userId, "wwyd"), dueCount(userId).catch(() => 0)]);
  return {
    ...(daily ? { daily: DONE_TODAY } : {}),
    ...(clues ? { clues: HALF_WAY } : {}),
    ...(decisions ? { decisions: HALF_WAY } : {}),
    revise: due ? `${due} due` : "Nothing due",
  };
}
