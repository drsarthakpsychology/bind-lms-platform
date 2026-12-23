"use client";

import * as React from "react";
import { readReactionsOn, serverReactionsOn, subscribeReactions, writeReactionsOn } from "@/lib/reactions/prefs";
import { decide, newRun, type AnswerCtx, type Run } from "@/lib/reactions/trigger";
import type { SochRound } from "@/lib/soch/places";
import { readSochOn } from "@/lib/soch/prefs";
import { lastShownAt, showEndReaction, showFor } from "./store";

export type { AnswerCtx };
/** `about` is the question's words: Soch only shows when he can see it is not heavy and not a patient's story. */
type Ctx = AnswerCtx & { about?: string };

export type ReactionApi = {
  /** Call from an answer handler, after the answer is marked. Never changes scoring. */
  onAnswer: (correct: boolean, ctx?: Ctx) => void;
  /** A new session (play again): first-right and streaks start over. */
  reset: () => void;
  /**
   * A game or practice round has ended. Always shows a sticker (when reactions
   * are on): "won" gets a happy one, "lost" a sad one, "mixed" the crying thumbs up.
   */
  onFinish: (outcome: "won" | "lost" | "mixed") => void;
};

/**
 * Funny reactions for one quiz session. Each screen that calls this keeps its
 * own run (streak, misses in a row, first right); the 15 s throttle and the
 * on/off switch are shared app wide.
 * Name the `round` where Soch may join (lib/soch/places); without it he never does.
 */
export function useReaction(round?: SochRound): ReactionApi {
  const run = React.useRef<Run>(newRun());
  return React.useMemo<ReactionApi>(
    () => ({
      onAnswer(correct, ctx = {}) {
        const d = decide(run.current, correct, ctx, { now: Date.now(), lastShownAt: lastShownAt(), rand: Math.random, enabled: readReactionsOn() || readSochOn() });
        run.current = d.run;
        if (d.mood && d.why) showFor(d.mood, d.why, { round, about: ctx.about });
      },
      reset() {
        run.current = newRun();
      },
      onFinish(outcome) {
        showEndReaction(outcome === "won" ? "streak" : outcome === "lost" ? "wrong" : "near");
      },
    }),
    [round],
  );
}

/** The "Funny reactions" switch, live (Settings, account menu and the mute button stay in step). */
export function useReactionsOn(): [boolean, (on: boolean) => void] {
  const on = React.useSyncExternalStore(subscribeReactions, readReactionsOn, serverReactionsOn);
  return [on, writeReactionsOn];
}
