"use client";

import * as React from "react";
import { CheckCircle2, CircleX } from "lucide-react";
import { cn } from "@/lib/utils";
import { optionOrder } from "@/lib/study/option-order";

/**
 * MobileChoiceList: the single-option-row interaction used by every drill.
 *
 * Extracted because the correct/wrong reveal states (border/check/x) are
 * duplicated verbatim in QuizCheck, DilemmaFlow, WeakSpotsDrill,
 * OutOfDepthDrill, ConfusableDrill and LandmarkReader. One list, one reveal
 * language:
 *
 *   - idle: bordered rows, hover accent, 44px min tap height
 *   - revealed: the correct row keeps its ink border, a check and a word;
 *     the picked-wrong row takes the alert tone, an x and "Not this";
 *     unpicked rows go quiet but stay readable. Rows lock with
 *     aria-disabled, so keyboard focus stays where it was.
 *   - radio group: one tab stop, arrow keys move between rows.
 *   - `single` renders a radio group; `multi` renders checkboxes
 *     (aria-checked, no selection state change after reveal).
 *
 * The parent owns `options` (labels), `correct` (indices that are correct),
 * `picked` (indices the user chose), and `revealed`. That keeps it a pure
 * view: scoring + persistence stay with the flow that owns the data.
 */
export function MobileChoiceList({
  options,
  correct,
  picked,
  revealed,
  onPick,
  label,
  multi = false,
  mix,
  className,
}: {
  options: string[];
  /** Indices (in `options`) that are correct. */
  correct: number[];
  /** Indices the user has picked. */
  picked: number[];
  revealed: boolean;
  onPick: (index: number) => void;
  label: string;
  multi?: boolean;
  /** Show the options in a mixed order: the question's id (add the round number, so "again" mixes afresh). Every index here stays the original one. */
  mix?: string;
  className?: string;
}) {
  const groupRef = React.useRef<HTMLDivElement>(null);
  // Radio group: one stop in the tab order (the picked row, else the first); arrows move between rows.
  // Moving does not pick: a pick can be final, so Space or Enter chooses.
  const order = mix === undefined ? options.map((_, i) => i) : optionOrder(options, "", mix);
  const tabStop = picked.length ? picked[0] : order[0];
  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (multi) return;
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!step && e.key !== "Home" && e.key !== "End") return;
    const rows = Array.from(groupRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]') ?? []);
    if (!rows.length) return;
    const at = rows.indexOf(document.activeElement as HTMLButtonElement);
    const next = e.key === "Home" ? 0 : e.key === "End" ? rows.length - 1 : (Math.max(0, at) + step + rows.length) % rows.length;
    e.preventDefault();
    rows[next]?.focus();
  }
  return (
    <div
      ref={groupRef}
      onKeyDown={onKeyDown}
      className={cn("space-y-2", className)}
      role={multi ? "group" : "radiogroup"}
      aria-label={label}
    >
      {order.map((idx) => {
        const option = options[idx];
        const isPicked = picked.includes(idx);
        const isCorrect = correct.includes(idx);
        const showCorrect = revealed && isCorrect;
        const showWrong = revealed && isPicked && !isCorrect;
        return (
          <button
            key={idx}
            type="button"
            role={multi ? "checkbox" : "radio"}
            aria-checked={isPicked}
            // Locked after the reveal, but still focusable: `disabled` would drop the keyboard's place on the page.
            aria-disabled={revealed || undefined}
            tabIndex={multi || idx === tabStop ? 0 : -1}
            onClick={() => {
              if (!revealed) onPick(idx);
            }}
            className={cn(
              "flex min-h-11 w-full items-start gap-3 rounded-md border-2 px-3 py-2.5 text-left text-small outline-hidden transition-transform focus-visible:ring-[3px] focus-visible:ring-ring/60",
              !revealed && "cursor-pointer border-border bg-card hover:bg-accent active:translate-y-px",
              revealed && "cursor-default",
              showCorrect && "animate-enter border-foreground bg-primary/15",
              showWrong && "border-status-alert-fg bg-status-alert-bg text-status-alert-fg",
              // Not picked and not the answer: quieter, still easy to read (no see-through text).
              revealed && !isPicked && !isCorrect && "border-line bg-card text-muted-foreground",
            )}
          >
            <span className="min-w-0 flex-1">{option}</span>
            {showCorrect ? (
              <span className="inline-flex shrink-0 items-center gap-1 text-caption font-bold text-foreground">
                <span>{isPicked ? "Correct" : "Right answer"}</span>
                <CheckCircle2 className="size-4 shrink-0" aria-hidden />
              </span>
            ) : null}
            {showWrong ? (
              <span className="inline-flex shrink-0 items-center gap-1 text-caption font-bold">
                <span>
                  <span className="sr-only">Your answer. </span>Not this
                </span>
                <CircleX className="size-4 shrink-0" aria-hidden />
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
