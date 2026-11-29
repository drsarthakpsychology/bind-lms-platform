"use client";

import * as React from "react";
import { haptic } from "@/lib/haptics";
import { SMALL_THINGS, smallItem } from "@/lib/mse/small-things";
import { noteAnswer } from "@/lib/history/client";
import { clearCaseProgress, saveCaseProgress } from "@/lib/cases/progress-client";
import { RecycleNote } from "@/components/cases/case-mark";
import { OnceHint } from "@/components/help/once-hint";
import { EndReaction } from "@/components/reactions/graphics";
import { ProgressLine } from "@/components/ds";
import { cn } from "@/lib/utils";
import { FOCUS_BLOCK, moments as mo, useFocusOnStep, useFocusWhen } from "@/components/play/feedback";

const PRIMARY = "inline-flex min-h-11 w-full items-center justify-center rounded-md border-2 border-border bg-primary px-4 py-2 text-small font-semibold text-primary-foreground hard-shadow-sm transition-[transform,translate,scale] duration-fast ease-snappy active:translate-y-px sm:w-auto";

/**
 * The small things checklist (v5 Part 2.2) as a drill: a moment in an
 * interview is shown, the student says what it means (read), then the move.
 * Novices never notice these; this trains the noticing.
 */
export function SmallThingsDrill({ walk }: { walk?: { order: string[]; start: number; fresh: number } }) {
  // Fresh cases (src/lib/cases): moments never seen first, done ones last; it opens where it was left.
  const [items] = React.useState(() => {
    const byId = new Map(SMALL_THINGS.map((x) => [x.id, x]));
    const list = (walk?.order ?? []).map((id) => byId.get(id)).filter((x): x is (typeof SMALL_THINGS)[number] => !!x);
    return list.length === SMALL_THINGS.length ? list : SMALL_THINGS;
  });
  const [idx, setIdx] = React.useState(() => Math.min(Math.max(0, walk?.start ?? 0), items.length - 1));
  const [revealed, setRevealed] = React.useState(false);

  const item = items[idx % items.length];
  const done = idx >= items.length;
  const seen = done ? items : items.slice(0, idx + (revealed ? 1 : 0));
  const recycled = walk !== undefined && !done && idx >= walk.fresh;
  // Keyboard and screen readers follow the drill: to the read when it opens, to the next moment after Next.
  const readRef = useFocusWhen(revealed);
  const momentRef = useFocusOnStep<HTMLParagraphElement>(idx);

  function next() {
    setRevealed(false);
    const to = idx + 1;
    setIdx(to);
    if (to < items.length) saveCaseProgress("mse-small", "walk", { at: items[to].id });
    else clearCaseProgress("mse-small", "walk");
    haptic("tap");
  }

  return (
    <div className="space-y-3">
      {recycled && !revealed ? <RecycleNote /> : null}
      {!done ? (
        <div className="rounded-lg border-2 border-border bg-background p-4 sm:p-5">
          <ProgressLine pct={((idx + (revealed ? 1 : 0)) / items.length) * 100} label="Moments read" />
          <p className="mt-3 text-caption font-semibold text-muted-foreground">{item.skill}</p>
          <p ref={momentRef} tabIndex={-1} className={cn("mt-2 rounded-sm text-body leading-relaxed", FOCUS_BLOCK)}>
            &quot;{item.moment}&quot;
          </p>

          {!revealed ? (
            <div className="mt-4">
              <OnceHint id="mse-small-things" className="text-caption text-muted-foreground">
                Take a beat: what did you actually just see?
              </OnceHint>
              <button
                type="button"
                onClick={() => {
                  setRevealed(true);
                  // Seen (nothing is graded here): it goes behind the ones not seen yet.
                  noteAnswer("mse-trainer", smallItem(item.id), null);
                  haptic("success");
                }}
                className={cn(PRIMARY, "mt-2")}
              >
                Reveal the read
              </button>
            </div>
          ) : (
            <div ref={readRef} tabIndex={-1} className={cn("mt-4 space-y-3 rounded-md [perspective:700px]", FOCUS_BLOCK)}>
              <p className={cn("rounded-md border border-border bg-secondary/40 p-3 text-small", mo.turn)}>
                <span className="font-semibold text-muted-foreground">What it means: </span>
                {item.read}
              </p>
              <p className={cn("rounded-md border border-border bg-background p-3 text-small", mo.settle)} style={{ animationDelay: "160ms" }}>
                <span className="font-semibold text-muted-foreground">The move: </span>
                {item.move}
              </p>
              <button type="button" onClick={next} className={PRIMARY}>
                Next observation
              </button>
            </div>
          )}
        </div>
      ) : (
        <div role="status" className={cn("rounded-lg border-2 border-border bg-background p-4 sm:p-5", mo.settle)}>
          {/* The finish sticker: no score here, so finishing is a win. */}
          <EndReaction mood="streak" seed="mse-small-things" />
          <h2 className="text-h3">Every moment read</h2>
          <p className="mt-2 text-small text-muted-foreground">
            The past tense, the pause, the look at the family member. Watch for them in your next interview.
          </p>
          <button
            type="button"
            onClick={() => {
              setRevealed(false);
              setIdx(0);
              haptic("tap");
            }}
            className={cn(PRIMARY, "mt-4")}
          >
            Go through them again
          </button>
        </div>
      )}

      {/* Reference card: only the moments already read, so it never gives away the next one. */}
      {seen.length > 0 ? (
        <details className="rounded-md border border-border bg-background p-3">
          <summary className="flex min-h-11 cursor-pointer items-center text-caption font-medium text-muted-foreground">The reference card</summary>
          <ul className="mt-2 space-y-1.5">
            {seen.map((s) => (
              <li key={s.id} className="text-small">
                <span className="font-medium">{s.moment}</span>
                <span className="text-muted-foreground">: {s.read}</span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}