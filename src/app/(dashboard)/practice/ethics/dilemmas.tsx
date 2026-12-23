"use client";

import * as React from "react";
import { useReaction } from "@/components/reactions/use-reaction";
import { EndReaction } from "@/components/reactions/graphics";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { Gavel, Scale, CheckCircle2 } from "lucide-react";
import { MobileChoiceList } from "@/components/mobile/mobile-choice-list";
import type { EthicDilemma } from "@/lib/practice/ethics";
import { ThumbBar } from "@/components/mobile/thumb-bar";
import { ProgressLine } from "@/components/ds";
import { FOCUS_BLOCK, moments as mo, useFocusOnStep, useFocusWhen } from "@/components/play/feedback";

/**
 * Dilemma flow: commit to an action BEFORE seeing the consequence.
 * That's the skill the clinic never gives you time for.
 */
export function DilemmaFlow({ dilemmas }: { dilemmas: EthicDilemma[] }) {
  const [idx, setIdx] = React.useState(0);
  const [round, setRound] = React.useState(0);
  const [chosen, setChosen] = React.useState<number | null>(null);
  const [finished, setFinished] = React.useState(false);
  const [right, setRight] = React.useState(0);
  const reaction = useReaction();

  // The choices switch off once one is picked: focus goes to the consequence, then to the next dilemma after Next.
  const outcomeRef = useFocusWhen(chosen !== null);
  const vignetteRef = useFocusOnStep<HTMLHeadingElement>(idx);

  const d = dilemmas[idx];
  if (!d) return null;

  function pick(optionIdx: number) {
    if (chosen !== null) return;
    haptic("tap");
    setChosen(optionIdx);
    const ok = dilemmas[idx].options[optionIdx].correct;
    if (ok) {
      haptic("success");
      setRight((n) => n + 1);
    }
    reaction.onAnswer(ok);
  }

  function next() {
    if (idx + 1 >= dilemmas.length) {
      setFinished(true);
      haptic("success");
    } else {
      setChosen(null);
      setIdx((i) => i + 1);
    }
  }

  const done = chosen !== null;
  const correct = chosen !== null && d.options[chosen].correct;
  const correctIndex = d.options.findIndex((o) => o.correct);

  if (finished) {
    return (
      <div role="status" className={cn("rounded-lg border-2 border-border bg-card p-5 hard-shadow-sm sm:p-6", mo.settle)}>
        <EndReaction right={right} total={dilemmas.length} />
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <CheckCircle2 className="size-4" aria-hidden /> All dilemmas done
        </h2>
        <p className="mt-2 text-small text-muted-foreground">
          The law has teeth: every choice here maps to MHCA 2017, POCSO, or RCI scope.
        </p>
        <button
          type="button"
          onClick={() => { setRound((n) => n + 1); setIdx(0); setChosen(null); setRight(0); reaction.reset(); setFinished(false); haptic("tap"); }}
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-md border-2 border-border bg-primary px-4 py-2 text-small font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px sm:w-auto"
        >
          Run the dilemmas again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ProgressLine pct={((idx + (done ? 1 : 0)) / dilemmas.length) * 100} label="Dilemmas done" />
      <div className="flex flex-wrap items-center justify-between gap-2 text-small text-muted-foreground">
        <span>Dilemma {idx + 1}</span>
        <span className="flex items-center gap-1">
          <Gavel className="size-3.5" aria-hidden />
          <span className="rounded-full bg-secondary px-2 py-0.5 text-caption font-medium">{d.tag}</span>
        </span>
      </div>

      <div className="rounded-lg border-2 border-border bg-card p-4 hard-shadow-sm sm:p-5">
        <p className="text-caption font-semibold uppercase tracking-wider text-muted-foreground">{d.setting}</p>
        <h2 ref={vignetteRef} tabIndex={-1} className={cn("mt-1 rounded-sm text-base font-semibold", FOCUS_BLOCK)}>
          {d.vignette}
        </h2>

        <div className="mt-4">
          <MobileChoiceList
            mix={`${round}:${d.id}`}
            options={d.options.map((o) => o.label)}
            correct={[correctIndex]}
            picked={chosen !== null ? [chosen] : []}
            revealed={done}
            onPick={pick}
            label="Action options"
          />
        </div>
      </div>

      {done ? (
        <div ref={outcomeRef} tabIndex={-1} className={cn("rounded-lg border-2 border-border bg-card p-4 hard-shadow-sm sm:p-5", FOCUS_BLOCK, mo.settle)}>
          <h3 className={cn("flex items-center gap-2 text-base font-semibold", correct ? "text-status-success-fg" : "text-destructive")}>
            {/* The scales tip, then come to rest. */}
            <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full border-2 border-foreground text-foreground", correct ? "bg-primary text-primary-foreground" : "bg-card")}>
              <Scale className={cn("size-4", mo.tip)} />
            </span>
            {correct ? "Right call" : "Not the right call"}
          </h3>
          <p className="mt-2 text-small">{d.options[chosen].consequence}</p>
          <p className="mt-3 rounded-md border border-border bg-secondary/60 p-3 text-small">
            <span className="font-semibold text-muted-foreground">The law: </span>
            {d.law}
          </p>
          {/* Phones: Next sits low, in thumb reach. */}
          <ThumbBar label="Next step" className="md:mt-4">
            <button
              type="button"
              onClick={next}
              className="min-h-12 w-full rounded-md border-2 border-border bg-primary px-4 py-2 text-base font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px active:hard-shadow-none md:min-h-11 md:w-auto md:text-small"
            >
              {idx + 1 < dilemmas.length ? "Next dilemma" : "Finish"}
            </button>
          </ThumbBar>
        </div>
      ) : null}
    </div>
  );
}
