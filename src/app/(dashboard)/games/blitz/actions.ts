"use server";

import { currentPlayer } from "@/lib/games/server";
import { answerRun, finishRun, startRun, type AnswerResult, type FinishResult, type StartResult } from "@/lib/games/blitz/server";

/**
 * `opts.pictures`: the client shows the patient picture above a question.
 * The website and newer app builds send it; older app builds send nothing
 * and get only questions that make sense without the picture.
 */
export async function startBlitz(opts?: { pictures?: boolean }): Promise<StartResult> {
  const me = await currentPlayer();
  if (!me) return { ok: false, error: "Please sign in again." };
  return startRun(me.id, { pictures: !!opts && typeof opts === "object" && opts.pictures === true });
}

export async function answerBlitz(token: string, n: number, choice: number): Promise<AnswerResult> {
  const me = await currentPlayer();
  if (!me) return { ok: false, error: "Please sign in again." };
  return answerRun(me.id, token, Number(n), Number(choice));
}

export async function finishBlitz(token: string): Promise<FinishResult> {
  const me = await currentPlayer();
  if (!me) return { ok: false, error: "Please sign in again." };
  return finishRun(me.id, token);
}
