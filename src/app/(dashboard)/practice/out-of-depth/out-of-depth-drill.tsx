"use client";

import * as React from "react";
import { useReaction } from "@/components/reactions/use-reaction";
import { EndReaction } from "@/components/reactions/graphics";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { AlertTriangle, Siren, CheckCircle2 } from "lucide-react";
import { MobileChoiceList } from "@/components/mobile/mobile-choice-list";
import { OUT_OF_DEPTH_SCENARIOS, scoreReferralDecision, type ReferralOption } from "@/lib/out-of-depth/scenarios";
import { ThumbBar } from "@/components/mobile/thumb-bar";
import { ProgressLine } from "@/components/ds";
import { FOCUS_BLOCK, moments as mo, useFocusOnStep, useFocusWhen } from "@/components/play/feedback";

/**
 * Out of Depth (v5.1 A4): the refer/escalate drill.
 * Vignette → commit → consequence → reasoning. Scored both directions:
 * failing to refer is dangerous, referring everything is also a harm.
 */
export function OutOfDepthDrill() {
  const [idx, setIdx] = React.useState(0);
  const [chosen, setChosen] = React.useState<ReferralOption | null>(null);
  const [overReferrals, setOverReferrals] = React.useState(0);
  const [done, setDone] = React.useState(false);
  const [right, setRight] = React.useState(0);
  const reaction = useReaction();

  const total = OUT_OF_DEPTH_SCENARIOS.length;
  const isLast = idx + 1 >= total;
  const [round, setRound] = React.useState(0);
  const s = OUT_OF_DEPTH_SCENARIOS[idx];
  // The choices switch off once one is picked: focus goes to the reasoning, then to the next client after Next.
  const reasonRef = useFocusWhen(chosen !== null);
  const clientRef = useFocusOnStep<HTMLParagraphElement>(idx);

  function pick(o: ReferralOption) {
    if (chosen !== null) return;
    haptic("tap");
    const result = scoreReferralDecision(s, o);
    setChosen(o);
    if (result.overReferral) setOverReferrals((n) => n + 1);
    if (result.correct) {
      haptic("success");
      setRight((n) => n + 1);
    }
    reaction.onAnswer(result.correct);
  }

  function next() {
    if (isLast) {
      setDone(true);
      haptic("success");
    } else {
      setChosen(null);
      setIdx((i) => i + 1);
    }
  }

  function restart() {
    setRound((n) => n + 1);
    setIdx(0);
    setChosen(null);
    setOverReferrals(0);
    setRight(0);
    reaction.reset();
    setDone(false);
    haptic("tap");
  }

  if (done) {
    return (
      <div role="status" className={cn("rounded-lg border-2 border-border bg-card p-5 hard-shadow-sm sm:p-6", mo.settle)}>
        <EndReaction right={right} total={total} />
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <CheckCircle2 className="size-4" aria-hidden /> All scenarios done
        </h2>
        <p className="mt-2 text-small text-muted-foreground">
          Over-referrals this session:{" "}
          <span className="font-semibold text-numeric">{overReferrals}</span>
          {overReferrals > 0
            ? ": referring everything is also a harm."
            : ". You referred when you had to, and held when you could."}
        </p>
        <button
          type="button"
          onClick={restart}
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-md border-2 border-border bg-primary px-4 py-2 text-small font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px sm:w-auto"
        >
          Run the drill again
        </button>
      </div>
    );
  }

  if (!s) return null;

  const result = chosen ? scoreReferralDecision(s, chosen) : null;
  const optionLabels = s.options.map((o) => o.label);
  const correctIndex = s.options.findIndex((o) => o.option === s.correct);
  const pickedIndex = chosen !== null ? s.options.findIndex((o) => o.option === chosen) : -1;

  return (
    <div className="space-y-4">
      <ProgressLine pct={((idx + (chosen !== null ? 1 : 0)) / total) * 100} label="Scenarios done" />
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-small text-muted-foreground">
        <span>Scenario {idx + 1}</span>
        <span className="text-caption">Over-referrals: {overReferrals}</span>
      </div>

      <div className="rounded-lg border-2 border-border bg-card p-4 hard-shadow-sm sm:p-5">
        <p className="text-caption font-semibold uppercase tracking-wider text-muted-foreground">Your client</p>
        <p ref={clientRef} tabIndex={-1} className={cn("mt-2 rounded-sm text-body", FOCUS_BLOCK)}>
          {s.vignette}
        </p>
      </div>

      <MobileChoiceList
        mix={`${round}:${s.vignette}`}
        options={optionLabels}
        correct={[correctIndex]}
        picked={pickedIndex >= 0 ? [pickedIndex] : []}
        revealed={chosen !== null}
        onPick={(i) => pick(s.options[i].option)}
        label="Referral decision"
      />

      {result ? (
        <div ref={reasonRef} tabIndex={-1} className={cn("rounded-lg border-2 border-border bg-card p-4 sm:p-5", FOCUS_BLOCK, mo.settle)}>
          <p className={cn("flex items-center gap-2 text-base font-semibold", result.correct ? "text-status-success-fg" : "text-destructive")}>
            <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full border-2 border-foreground text-foreground", result.correct ? "bg-primary text-primary-foreground" : "bg-card", mo.knock)}>
              {result.correct ? <CheckCircle2 className="size-4" /> : result.overReferral ? <Siren className="size-4" /> : <AlertTriangle className="size-4" />}
            </span>
            {result.correct ? "Right call" : result.overReferral ? "Over-referral: a real harm too" : "Missing the call"}
          </p>
          <p className="mt-2 text-small">{s.reasoning}</p>
          {s.over_referral_trap ? (
            <p className="mt-2 flex items-start gap-1.5 text-caption text-status-pending-fg">
              <Siren className="mt-px size-3.5 shrink-0" aria-hidden />
              Anxious novices refer everything. Abandoning a client you can serve is also a failure.
            </p>
          ) : null}
          {/* Phones: Next sits low, in thumb reach. */}
          <ThumbBar label="Next step" className="md:mt-4">
            <button
              type="button"
              onClick={next}
              className="min-h-12 w-full rounded-md border-2 border-border bg-primary px-4 py-2 text-base font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px md:min-h-11 md:w-auto md:text-small"
            >
              {isLast ? "Finish" : "Next scenario"}
            </button>
          </ThumbBar>
        </div>
      ) : null}
    </div>
  );
}
