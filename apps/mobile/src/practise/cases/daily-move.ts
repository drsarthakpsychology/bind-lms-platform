import { ApiFailure } from "@/api/errors";
import { play } from "../api";
import type { DailyAction, DailyMove, WorkupAction } from "../types";

/** What the server says when another move on the same case was saved first (src/lib/games/daily/save.ts). */
export const STALE_MOVE = "Please try that again.";

export const isStaleMove = (e: unknown): boolean => e instanceof ApiFailure && e.code === "bad_request" && e.message === STALE_MOVE;

/** `replay` (Investigate any case): the phone keeps the log and sends it with each move; nothing is saved on the server. */
type MoveInput = { mode: "daily" | "practice" | "replay"; caseId?: string; action?: DailyAction | WorkupAction; /** The taps of a stage and the move that ends it. */ actions?: (DailyAction | WorkupAction)[]; format?: "workup"; ahead?: boolean; log?: unknown[] };

/**
 * One Daily case move. When the server refuses it as stale (two moves at
 * once), the case is loaded again and handed to `reload`, so the screen shows
 * what the server has; the error still goes up so the student sees it.
 */
export async function dailyMoveOrReload(input: MoveInput, reload: (fresh: DailyMove) => void): Promise<DailyMove> {
  try {
    return await play<DailyMove>("daily", "move", input);
  } catch (e) {
    // A stage sent together is all or nothing: refused, the screen goes back to what the server has.
    if (isStaleMove(e) || (input.actions && e instanceof ApiFailure && e.code === "bad_request")) {
      await play<DailyMove>("daily", "move", { mode: input.mode, caseId: input.caseId, ...(input.format ? { format: input.format } : {}), ...(input.ahead ? { ahead: true } : {}), ...(input.log ? { log: input.log } : {}) }).then(reload, () => undefined);
    }
    throw e;
  }
}
