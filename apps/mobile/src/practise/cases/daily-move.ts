import { ApiFailure } from "@/api/errors";
import { play } from "../api";
import type { DailyAction, DailyMove, WorkupAction } from "../types";

/** What the server says when another move on the same case was saved first (src/lib/games/daily/save.ts). */
export const STALE_MOVE = "Please try that again.";

export const isStaleMove = (e: unknown): boolean => e instanceof ApiFailure && e.code === "bad_request" && e.message === STALE_MOVE;

type MoveInput = { mode: "daily" | "practice"; caseId?: string; action: DailyAction | WorkupAction; format?: "workup" };

/**
 * One Daily case move. When the server refuses it as stale (two moves at
 * once), the case is loaded again and handed to `reload`, so the screen shows
 * what the server has; the error still goes up so the student sees it.
 */
export async function dailyMoveOrReload(input: MoveInput, reload: (fresh: DailyMove) => void): Promise<DailyMove> {
  try {
    return await play<DailyMove>("daily", "move", input);
  } catch (e) {
    if (isStaleMove(e)) {
      await play<DailyMove>("daily", "move", { mode: input.mode, caseId: input.caseId, ...(input.format ? { format: input.format } : {}) }).then(reload, () => undefined);
    }
    throw e;
  }
}
