"use client";

import * as React from "react";
import { DAILY_GOALS, emptyState, type LearnState } from "@/lib/learn/engine";
import { initLearnStore, setLearnState, useLearnState } from "@/lib/learn/store";
import { cn } from "@/lib/utils";

const EMPTY = emptyState();
const NAME: Record<(typeof DAILY_GOALS)[number], string> = { 20: "Casual", 40: "Regular", 60: "Serious" };

/** How many points a day the student aims for. Kept with their study progress, so the phone app shows the same. */
export function DailyGoal({ serverState, save }: { serverState: LearnState | null; save: (s: LearnState) => Promise<unknown> }) {
  initLearnStore(serverState, save);
  const st = useLearnState(serverState ?? EMPTY);
  return (
    <div className="flex flex-col gap-3 border-y border-[var(--ds-hairline)] py-3">
      <p id="daily-goal" className="type-body font-semibold">
        Daily goal
      </p>
      <div role="radiogroup" aria-labelledby="daily-goal" className="grid grid-cols-3 gap-2">
        {DAILY_GOALS.map((goal) => {
          const on = st.dailyGoal === goal;
          return (
            <button
              key={goal}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setLearnState({ ...st, dailyGoal: goal })}
              className={cn("ds-press flex min-h-14 min-w-0 flex-col items-center justify-center rounded-[var(--ds-radius)] border-[1.5px] px-2 py-2 outline-none transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] focus-visible:ring-2 focus-visible:ring-ring", on ? "border-foreground bg-foreground text-background" : "border-[var(--ds-card-line)] bg-card hover:border-foreground")}
            >
              <span className="type-small font-semibold">{NAME[goal]}</span>
              <span className="type-caption">{goal} points</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
