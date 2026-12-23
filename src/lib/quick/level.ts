import "server-only";
/** How hard to start: a student's last results in one game, oldest first (the rule itself is stageFrom in ./pick). */
import { adminDb } from "@/lib/games-sims/server/results";

export async function pastRounds(userId: string, game: string, key: "stage" | "level" = "stage"): Promise<{ stage: number; score: number }[]> {
  try {
    const { data } = (await adminDb()?.from("games2_results").select("score, meta").eq("user_id", userId).eq("game", game).order("created_at", { ascending: false }).limit(40)) ?? { data: null };
    return (data ?? []).map((r) => ({ stage: Number((r.meta as Record<string, unknown> | null)?.[key]) || 1, score: Number(r.score) || 0 })).reverse();
  } catch {
    return [];
  }
}
