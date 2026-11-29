"use client";

import { noteAnswer } from "@/lib/history/client";
import * as React from "react";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { Target, Zap } from "lucide-react";
import Link from "next/link";
import type { DrillItem } from "@/lib/practice/weak-spots";
import { EndReaction } from "@/components/reactions/graphics";
import { ThumbBar } from "@/components/mobile/thumb-bar";
import { Check, X } from "lucide-react";
import { AnswerStamp } from "@/components/reactions/graphics";
import { ProgressLine } from "@/components/ds";
import { useHotkeys } from "@/lib/games-sims/ui/kit";
import { FOCUS_BLOCK, moments as mo, ResultWord, useFocusOnStep, useFocusWhen } from "@/components/play/feedback";

/** Which line sits first: fixed for an item, so it cannot be learned from the position. */
function strongFirst(id: string): boolean {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return (h & 1) === 1;
}

/**
 * The weak-spots drill: 10 items generated on the spot from the student's
 * actual gaps (v5 §4). Each item: a scenario they keep missing, their weak
 * line vs the stronger alternative, and the why. Pick the stronger line;
 * score at the end.
 */
export function WeakSpotsDrill({ items }: { items: DrillItem[] }) {
  const [idx, setIdx] = React.useState(0);
  const [picked, setPicked] = React.useState<"weak" | "strong" | null>(null);
  const [revealed, setRevealed] = React.useState(false);
  const [score, setScore] = React.useState(0);
  const [done, setDone] = React.useState(false);

  const item = items[idx];
  // The lines switch off once one is picked: focus goes to the why, and to the next moment after Next.
  const whyRef = useFocusWhen(revealed);
  const scenarioRef = useFocusOnStep<HTMLParagraphElement>(idx);
  const order: ("weak" | "strong")[] = item && strongFirst(item.id) ? ["strong", "weak"] : ["weak", "strong"];
  useHotkeys({ "1": () => pick(order[0]), "2": () => pick(order[1]) }, !revealed && !done && !!item);

  function pick(which: "weak" | "strong") {
    if (revealed) return;
    haptic("tap");
    setPicked(which);
    setRevealed(true);
    noteAnswer("weak-spots", item.id, which === "strong");
    if (which === "strong") {
      setScore((s) => s + 1);
      haptic("success");
    }
  }

  function next() {
    setRevealed(false);
    setPicked(null);
    if (idx + 1 < items.length) {
      setIdx((i) => i + 1);
    } else {
      setDone(true);
      haptic("success");
    }
  }

  if (done) {
    return (
      <div role="status" className={cn("rounded-lg border-2 border-border bg-card p-5 hard-shadow-sm sm:p-6", mo.settle)}>
        <EndReaction right={score} total={items.length} seed={items[0]?.id} />
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <Zap className="size-4 text-link" aria-hidden />
          Drill complete: {score} / {items.length}
        </h2>
        <p className="mt-2 text-small text-muted-foreground">
          {score >= 8
            ? "Strong. You're closing these gaps. Back to the Consulting Room to prove it live."
            : score >= 5
              ? "Improving. Re-run the drill or take it into the Consulting Room today."
              : "These are exactly the misses your debriefs flag. Try the drill again, then run a session."}
        </p>
        <Link
          href="/practice/consulting-room"
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-md border-2 border-border bg-primary px-4 py-2 text-small font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px active:hard-shadow-none"
        >
          Run a case: prove it live →
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ProgressLine pct={((idx + (revealed ? 1 : 0)) / items.length) * 100} label="Drill progress" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-caption font-semibold text-muted-foreground">
          <Target className="size-3.5" aria-hidden />
          Your weak-spots drill · {idx + 1}
        </p>
        <span className="rounded-full bg-status-pending-bg px-2 py-0.5 text-caption font-medium text-status-pending-fg">
          {item.skill}
        </span>
      </div>

      <div className="rounded-lg border-2 border-border bg-card p-4 hard-shadow-sm sm:p-5">
        <p ref={scenarioRef} tabIndex={-1} className={cn("rounded-sm text-body font-medium", FOCUS_BLOCK)}>
          {item.scenario}
        </p>
        <p id="weak-q" className="mt-4 text-caption font-semibold text-muted-foreground">
          Which line is stronger?
        </p>
        <div role="group" aria-labelledby="weak-q" className="mt-2 space-y-2">
          {order.map((which) => {
            const isPicked = picked === which;
            const correct = which === "strong";
            return (
              <button
                key={which}
                type="button"
                onClick={() => pick(which)}
                disabled={revealed}
                className={cn(
                  "relative block min-h-12 w-full rounded-md border-2 border-border bg-card px-3 py-2.5 text-left text-small transition-[transform,translate,scale,background-color] duration-fast ease-snappy hover:bg-accent active:translate-y-px disabled:cursor-default disabled:hover:bg-card",
                  revealed && correct && "border-foreground bg-status-success-bg disabled:hover:bg-status-success-bg",
                  revealed && isPicked && !correct && "border-destructive bg-status-alert-bg disabled:hover:bg-status-alert-bg",
                )}
              >
                {/* The labels come with the answer, so the lines are judged on their words. */}
                {revealed ? (
                  <span className="flex items-center gap-1.5 text-caption font-semibold text-muted-foreground">
                    {correct ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : <X className="size-3.5" strokeWidth={3} aria-hidden />}
                    {which === "weak" ? "What you said:" : "Try instead:"}
                    {isPicked ? <span className="sr-only"> (your pick)</span> : null}
                  </span>
                ) : null}
                <span className="mt-0.5 block italic">“{which === "weak" ? item.weakLine : item.strongLine}”</span>
                {revealed && isPicked ? <AnswerStamp ok={correct} /> : null}
              </button>
            );
          })}
        </div>

        {revealed ? (
          <div ref={whyRef} tabIndex={-1} className={cn("mt-4 space-y-3 rounded-md", FOCUS_BLOCK, mo.settle)}>
            <ResultWord ok={picked === "strong"}>{picked === "strong" ? "The stronger line" : "The other line is stronger"}</ResultWord>
            <p className="rounded-md border border-border bg-secondary/40 p-3 text-small">
              <span className="font-semibold text-muted-foreground">Why: </span>
              {item.why}
            </p>
            {/* Phones: Next sits low, in thumb reach. */}
            <ThumbBar label="Next step">
              <button
                type="button"
                onClick={next}
                data-testid="drill-next"
                className="min-h-12 w-full rounded-md border-2 border-border bg-primary px-4 py-2 text-base font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px md:min-h-11 md:w-auto md:text-small"
              >
                {idx + 1 < items.length ? "Next" : "Finish"}
              </button>
            </ThumbBar>
          </div>
        ) : null}
      </div>
    </div>
  );
}
