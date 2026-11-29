"use client";

import { noteAnswer, orderFor, useHistoryPrefetch } from "@/lib/history/client";
import * as React from "react";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import {
  CONFUSABLE_PAIRS,
  MULTI_TERM_DRILLS,
  scoreConfusable,
  scoreMultiTerm,
} from "@/lib/mse/confusable";
import { Check, X } from "lucide-react";
import { AnswerStamp, EndReaction } from "@/components/reactions/graphics";
import { ProgressLine } from "@/components/ds";
import { useHotkeys } from "@/lib/games-sims/ui/kit";
import { FOCUS_BLOCK, moments as mo, ResultWord, useFocusWhen } from "@/components/play/feedback";

const OPTION = "relative flex min-h-12 items-center justify-center gap-2 rounded-md border-2 border-border bg-card px-3 py-2.5 text-center text-small font-semibold transition-[transform,translate,scale,background-color] duration-fast ease-snappy hover:bg-accent active:translate-y-px disabled:cursor-default disabled:hover:bg-card";
const NEXT = "inline-flex min-h-11 w-full items-center justify-center rounded-md border-2 border-border bg-primary px-4 py-2 text-small font-semibold text-primary-foreground hard-shadow-sm transition-[transform,translate,scale] duration-fast ease-snappy active:translate-y-px sm:w-auto";

/**
 * Level 3: the confusable pairs + the set distinctions. Mood vs affect,
 * thought form vs content, akathisia vs anxiety, and the sets students fail
 * together: blunted/flat/restricted/labile, poverty of speech vs content,
 * psychomotor retardation vs sedation vs low motivation, insight as graded,
 * and the full flight/tangential/circumstantial/loosening set.
 */
export function ConfusableDrill({ onComplete }: { onComplete?: () => void } = {}) {
  // Phase 0 = pairs; phase 1 = multi-term drills.
  const [phase, setPhase] = React.useState<0 | 1>(0);
  const [pairIdx, setPairIdx] = React.useState(0);
  const [itemIdx, setItemIdx] = React.useState(0);
  const [drillIdx, setDrillIdx] = React.useState(0);
  const [multiIdx, setMultiIdx] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, "a" | "b">>({});
  const [multiAnswers, setMultiAnswers] = React.useState<Record<string, string>>({});
  const [revealed, setRevealed] = React.useState(false);
  const [multiPicked, setMultiPicked] = React.useState<string | null>(null);
  const [multiDoneAll, setMultiDoneAll] = React.useState(false);
  // Answer history (src/lib/history): pairs not done yet first, then missed ones, then the oldest right.
  // This level mounts only after the student opens it, so the browser copy is safe to read here.
  useHistoryPrefetch("mse-trainer");
  const [pairs] = React.useState(() => orderFor("mse-trainer", CONFUSABLE_PAIRS, (p) => `pair:${p.id}`));

  // Focus management (brief §11.5): after advancing, move focus to the next
  // item's first answer button so keyboard users never lose their place.
  const answerRef = React.useRef<HTMLButtonElement | null>(null);
  // The answer buttons switch off once an answer is in: focus goes to the rule, so it is read out and Next is one Tab away.
  const feedbackRef = useFocusWhen(revealed);

  React.useEffect(() => {
    if (!revealed) answerRef.current?.focus();
  }, [pairIdx, itemIdx, drillIdx, multiIdx, revealed, phase]);

  const pair = pairs[pairIdx];
  const item = pair.items[itemIdx];
  const key = `${pair.id}:${itemIdx}`;
  const pairDone = pairIdx >= pairs.length - 1 && itemIdx >= pair.items.length - 1;

  const drill = MULTI_TERM_DRILLS[drillIdx];
  const drillItem = drill.items[multiIdx];
  const drillLast = multiIdx >= drill.items.length - 1;
  const drillSetLast = drillIdx >= MULTI_TERM_DRILLS.length - 1;

  function pick(which: "a" | "b") {
    if (revealed) return;
    haptic("tap");
    setAnswers((a) => ({ ...a, [key]: which }));
    setRevealed(true);
    if (which === item.correct) haptic("success");
  }

  function next() {
    setRevealed(false);
    if (itemIdx + 1 >= pair.items.length) noteAnswer("mse-trainer", `pair:${pair.id}`, pair.items.every((it, i) => answers[`${pair.id}:${i}`] === it.correct));
    if (itemIdx + 1 < pair.items.length) {
      setItemIdx((i) => i + 1);
    } else if (pairIdx + 1 < pairs.length) {
      setPairIdx((p) => p + 1);
      setItemIdx(0);
    } else {
      setPhase(1);
      setMultiIdx(0);
      setRevealed(false);
    }
  }

  function pickMulti(label: string) {
    if (revealed) return;
    haptic("tap");
    setMultiPicked(label);
    setMultiAnswers((a) => ({ ...a, [drillItem.prompt]: label }));
    setRevealed(true);
    if (label === drillItem.correct) haptic("success");
  }

  function nextMulti() {
    setRevealed(false);
    setMultiPicked(null);
    if (multiIdx + 1 < drill.items.length) {
      setMultiIdx((i) => i + 1);
    } else if (drillIdx + 1 < MULTI_TERM_DRILLS.length) {
      setDrillIdx((d) => d + 1);
      setMultiIdx(0);
    } else {
      setMultiDoneAll(true);
    }
  }

  // Keys 1 to 5 pick an answer (desktop).
  const keyTerms: readonly string[] = phase === 0 ? ["a", "b"] : drill.terms;
  useHotkeys(
    Object.fromEntries(keyTerms.map((t, k) => [String(k + 1), () => (phase === 0 ? pick(t as "a" | "b") : pickMulti(t))])),
    !revealed && !multiDoneAll,
  );
  const pairItemsAll = pairs.reduce((n, p) => n + p.items.length, 0);
  const pairItemsBefore = pairs.slice(0, pairIdx).reduce((n, p) => n + p.items.length, 0) + itemIdx;
  const setItemsAll = MULTI_TERM_DRILLS.reduce((n, d) => n + d.items.length, 0);
  const setItemsBefore = MULTI_TERM_DRILLS.slice(0, drillIdx).reduce((n, d) => n + d.items.length, 0) + multiIdx;
  const total = pairItemsAll + setItemsAll;
  const doneCount = (phase === 0 ? pairItemsBefore : pairItemsAll + setItemsBefore) + (revealed ? 1 : 0);

  // ---- Phase 0: pairs ----
  if (phase === 0) {
    const ok = answers[key] === item.correct;
    return (
      <div className="space-y-4">
        <ProgressLine pct={(doneCount / total) * 100} label="Level 3 progress" />
        <p className="text-small font-semibold text-muted-foreground">
          {pair.a} or {pair.b}?
        </p>

        <div className="rounded-lg border-2 border-border bg-card p-4 hard-shadow-sm sm:p-5">
          <p className="text-body">{item.prompt}</p>
          <div role="group" aria-label="Which is it?" className="mt-4 grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
            {(["a", "b"] as const).map((which, wi) => {
              const label = which === "a" ? pair.a : pair.b;
              const picked = answers[key] === which;
              const correct = item.correct === which;
              return (
                <button
                  key={which}
                  ref={wi === 0 ? answerRef : undefined}
                  type="button"
                  onClick={() => pick(which)}
                  disabled={revealed}
                  className={cn(
                    OPTION,
                    revealed && correct && "border-foreground bg-status-success-bg text-status-success-fg disabled:hover:bg-status-success-bg",
                    revealed && picked && !correct && "bg-status-alert-bg text-status-alert-fg disabled:hover:bg-status-alert-bg",
                    revealed && !picked && !correct && "text-muted-foreground",
                  )}
                >
                  {revealed && correct ? <Check className="size-4 shrink-0" strokeWidth={3} aria-hidden /> : null}
                  {revealed && picked && !correct ? <X className="size-4 shrink-0" strokeWidth={3} aria-hidden /> : null}
                  <span>{label}</span>
                  {revealed && correct ? <span className="sr-only">, the right answer</span> : null}
                  {revealed && picked ? <span className="sr-only">, your answer</span> : null}
                  {revealed && picked ? <AnswerStamp ok={correct} /> : null}
                </button>
              );
            })}
          </div>
          {revealed ? (
            <div ref={feedbackRef} tabIndex={-1} className={cn("mt-4 space-y-3 rounded-md", FOCUS_BLOCK, mo.settle)}>
              <ResultWord ok={ok}>{ok ? "Right" : `Not right. It is ${item.correct === "a" ? pair.a : pair.b}.`}</ResultWord>
              <p className="rounded-md border border-border bg-secondary/40 p-3 text-small">
                <span className="font-semibold text-muted-foreground">The rule: </span>
                {pair.rule}
              </p>
              {!pairDone ? (
                <button type="button" onClick={next} className={NEXT}>
                  Next
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => { setPhase(1); setMultiIdx(0); setRevealed(false); haptic("tap"); }}
                  className={NEXT}
                >
                  Now the sets
                </button>
              )}
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  // ---- Phase 1: multi-term drills ----
  if (multiDoneAll) {
    const allItems = MULTI_TERM_DRILLS.flatMap((d) => d.items);
    const pairItems = pairs.flatMap((p) => p.items);
    const pairRight = scoreConfusable(pairItems, answers);
    const setRight = scoreMultiTerm(allItems, multiAnswers);
    return (
      <div className="space-y-4">
        {/* The finish sticker: happy or sad by pairs and sets right. */}
        <EndReaction right={pairRight + setRight} total={pairItems.length + allItems.length} seed="mse-level-3" />
        <div role="status" className={cn("rounded-lg border-2 border-border bg-card p-5 hard-shadow-sm", mo.settle)}>
          <h2 className="text-h3">Level 3 done</h2>
          <dl className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-md border border-border p-3">
              <dt className="text-caption font-semibold text-muted-foreground">Pairs right</dt>
              <dd className="font-pix text-h3 tabular-nums">
                {pairRight}/{pairItems.length}
              </dd>
            </div>
            <div className="rounded-md border border-border p-3">
              <dt className="text-caption font-semibold text-muted-foreground">Sets right</dt>
              <dd className="font-pix text-h3 tabular-nums">
                {setRight}/{allItems.length}
              </dd>
            </div>
          </dl>
          {onComplete ? (
            <button
              type="button"
              onClick={() => { haptic("success"); onComplete?.(); }}
              className={cn(NEXT, "mt-4")}
            >
              Mark Level 3 complete
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  const okMulti = multiPicked === drillItem.correct;
  return (
    <div className="space-y-4">
      <ProgressLine pct={(doneCount / total) * 100} label="Level 3 progress" />
      <p className="text-small font-semibold text-muted-foreground first-letter:uppercase">{drill.id.replace(/-/g, " ")}</p>

      <div className="rounded-lg border-2 border-border bg-card p-4 hard-shadow-sm sm:p-5">
        <p className="text-body">{drillItem.prompt}</p>
        <div role="group" aria-label="Which label fits?" className="mt-4 grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
          {drill.terms.map((label, li) => {
            const picked = multiPicked === label;
            const correct = drillItem.correct === label;
            return (
              <button
                key={label}
                ref={li === 0 ? answerRef : undefined}
                type="button"
                onClick={() => pickMulti(label)}
                disabled={revealed}
                className={cn(
                  OPTION,
                  revealed && correct && "border-foreground bg-status-success-bg text-status-success-fg disabled:hover:bg-status-success-bg",
                  revealed && picked && !correct && "bg-status-alert-bg text-status-alert-fg disabled:hover:bg-status-alert-bg",
                  revealed && !picked && !correct && "text-muted-foreground",
                )}
              >
                {revealed && correct ? <Check className="size-4 shrink-0" strokeWidth={3} aria-hidden /> : null}
                {revealed && picked && !correct ? <X className="size-4 shrink-0" strokeWidth={3} aria-hidden /> : null}
                <span>{label}</span>
                {revealed && correct ? <span className="sr-only">, the right answer</span> : null}
                {revealed && picked ? <span className="sr-only">, your answer</span> : null}
                {revealed && picked ? <AnswerStamp ok={correct} /> : null}
              </button>
            );
          })}
        </div>
        {revealed ? (
          <div ref={feedbackRef} tabIndex={-1} className={cn("mt-4 space-y-3 rounded-md", FOCUS_BLOCK, mo.settle)}>
            <ResultWord ok={okMulti}>{okMulti ? "Right" : `Not right. It is ${drillItem.correct}.`}</ResultWord>
            <p className="rounded-md border border-border bg-secondary/40 p-3 text-small">
              <span className="font-semibold text-muted-foreground">The rule: </span>
              {drill.rule}
            </p>
            <button type="button" onClick={nextMulti} className={NEXT}>
              {drillLast && drillSetLast ? "Finish" : "Next"}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
