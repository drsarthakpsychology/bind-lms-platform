"use server";

import { currentUser } from "@/lib/games-sims/server/results";
import { answerRound, dealRound } from "@/lib/quick/server";
import type { QuizAnswer, QuizDeal } from "@/lib/quick/types";

/** Quick quiz and Revise today: deal a round, mark one answer (src/lib/quick/server.ts). */

const SIGN_IN = "Please sign in again.";
// Revise today belongs to Exam practice for the per-student switches, the quiz to Games.
const gateOf = (mode: unknown) => ({ path: mode === "revise" ? "/revise" : "/games/quiz", flag: "learn" as const });

export async function dealQuizRound(input: { mode?: string; topic?: string; more?: boolean } = {}): Promise<QuizDeal> {
  const user = await currentUser(gateOf(input?.mode));
  return user ? dealRound(user, input ?? {}) : { ok: false, error: SIGN_IN };
}

export async function answerQuizRound(input: { token: string; n: number; pick: number; mode?: string }): Promise<QuizAnswer> {
  const user = await currentUser(gateOf(input?.mode));
  return user ? answerRound(user, input ?? {}) : { ok: false, error: SIGN_IN };
}
