"use client";

import * as React from "react";
import { Check, CircleDashed, Timer, X } from "lucide-react";
import { FOCUS_BLOCK, moments as mo, SrStatus, useFocusOnStep, useFocusWhen } from "@/components/play/feedback";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { FULL_MSE_STIMULI, scoreFullMse, type MseAttemptFields, type FullMseStimulus } from "@/lib/mse/mse4-stimuli";
import { MSE_DOMAIN_ORDER, summarizeMseScore, formatDomainKey } from "@/lib/mse/ladder";
import { buildMseAttemptPayload } from "@/lib/practice/mse-attempt";
import { noteAnswer } from "@/lib/history/client";
import { RecycleNote } from "@/components/cases/case-mark";
import type { MseDomainKey } from "@/lib/mse/ladder";
import { showEndReaction } from "@/components/reactions/store";
import { moodForScore } from "@/lib/reactions/stickers";

const TEN_MINUTES = 10 * 60;

/**
 * MSE Level 4: Full MSE under time. Ten minutes to write the complete MSE
 * for a vignette, scored green/amber/red per domain against the expert code.
 * Amber = a defensible alternative; red = missed or wrong.
 *
 * `stimuli` comes from the live mse_stimuli table (content wiring); the static
 * bank is the fallback when the DB is empty or the fetch fails.
 */
export function FullMseLevel({
  onComplete,
  fresh,
  stimuli = FULL_MSE_STIMULI,
}: {
  onComplete?: () => void;
  /** Cases at the front not done yet; past them the list comes round again (fresh cases, src/lib/cases). */
  fresh?: number;
  stimuli?: FullMseStimulus[];
}) {
  const [idx, setIdx] = React.useState(0);
  const [secondsLeft, setSecondsLeft] = React.useState(TEN_MINUTES);
  const [rawText, setRawText] = React.useState<Record<string, string>>({});
  const [fields, setFields] = React.useState<MseAttemptFields>({});
  const [submitted, setSubmitted] = React.useState(false);
  const [running, setRunning] = React.useState(true);
  const [startedAt] = React.useState(() => new Date());

  const stimulus = stimuli[idx];
  const done = submitted ? idx >= stimuli.length - 1 : false;

  // Timer.
  React.useEffect(() => {
    if (!running || submitted) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(t);
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, submitted]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const urgent = secondsLeft < 120;
  // Said aloud only at the marks that matter, never every second.
  const spoken = !running || submitted ? "" : secondsLeft === 300 ? "5 minutes left" : secondsLeft === 120 ? "2 minutes left" : secondsLeft === 60 ? "1 minute left" : secondsLeft === 0 ? "Time is up" : "";
  // Focus follows: to the score after Submit, to the new case after Next case.
  const scoreRef = useFocusWhen<HTMLParagraphElement>(submitted);
  const caseRef = useFocusOnStep<HTMLParagraphElement>(idx);

  function setDomain(domain: string, value: string) {
    setRawText((r) => ({ ...r, [domain]: value }));
    setFields((f) => ({
      ...f,
      [domain]: value.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean),
    }));
  }

  function submit() {
    setRunning(false);
    setSubmitted(true);
    haptic("success");
    // The finish sticker: happy or sad by the domains matched (amber counts half).
    const s = summarizeMseScore(scoreFullMse(stimulus, fields));
    showEndReaction(moodForScore(s.score, s.max));
  }

  const scores = submitted ? scoreFullMse(stimulus, fields) : null;
  const summary = scores ? summarizeMseScore(scores) : null;
  const filled = MSE_DOMAIN_ORDER.filter((d) => (fields[d] ?? []).length > 0).length;

  /** Persist this Level 4 attempt (a check, not a test, silent on failure). */
  async function persist() {
    const completedAt = new Date();
    noteAnswer("mse-trainer", stimulus.id, !!summary && summary.max > 0 && summary.score / summary.max >= 0.6);
    const fieldEntries: Array<[string, string[]]> = MSE_DOMAIN_ORDER.map((d) => [d, fields[d] ?? []]);
    const payload = buildMseAttemptPayload(
      stimulus,
      "4",
      {
        // The same 0..1 score the UI shows (green + amber·0.5 over all domains).
        score: summary && summary.max > 0 ? Math.round((summary.score / summary.max) * 100) / 100 : 0,
        // The domains the student actually addressed on this case.
        labels: [...MSE_DOMAIN_ORDER].filter((d) => (fields[d] ?? []).length > 0) as string[],
        // The per-domain terms, so the server re-scores them (never trusts the browser score).
        fields: Object.fromEntries(fieldEntries),
      },
      startedAt,
      completedAt,
    );
    await fetch("/api/practice/mse/attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => {}); // silent; a check, not a test
  }

  return (
    <div className="space-y-4 rounded-lg border-2 border-border bg-card p-4 hard-shadow-sm sm:p-5">
      {fresh !== undefined && idx >= fresh ? <RecycleNote /> : null}
      {/* Header: the clock stays in view down the long form. */}
      <div className="sticky top-0 z-10 -mx-1 flex min-h-11 items-center justify-between gap-3 rounded-md bg-card px-1 text-small md:top-[var(--top-h)]">
        <span className="text-muted-foreground">
          Level 4 · Full MSE · case {idx + 1}
        </span>
        {running && !submitted ? (
          <span
            key={secondsLeft === 120 || secondsLeft === 60 ? secondsLeft : "clock"}
            role="timer"
            aria-label={`${mins} minutes ${secs} seconds left`}
            className={cn("inline-flex items-center gap-1.5 rounded-md border-2 border-foreground px-2 py-0.5 font-pix text-body tabular-nums", urgent ? "bg-foreground text-background" : "bg-card", (secondsLeft === 120 || secondsLeft === 60) && mo.bump)}
          >
            <Timer className="size-4" aria-hidden />
            {mins}:{String(secs).padStart(2, "0")}
          </span>
        ) : null}
      </div>
      <SrStatus>{spoken}</SrStatus>

      {!submitted ? (
        <>
          <div className="rounded-md border border-border bg-background p-4">
            <p ref={caseRef} tabIndex={-1} className={cn("rounded-sm text-body font-medium", FOCUS_BLOCK)}>
              {stimulus.title}
            </p>
            <p className="mt-1 text-body leading-relaxed text-muted-foreground">{stimulus.context}</p>
          </div>

          <p className="text-small text-muted-foreground">
            Write the full MSE: one line per domain, comma-separated terms.
            {filled >= 7 ? " Good, keep going." : " Domain " + (filled + 1) + " of 11…"}
          </p>

          {/* Domain inputs */}
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            {MSE_DOMAIN_ORDER.map((d) => (
              <label key={d} className="block">
                <span className="text-caption font-semibold text-muted-foreground">{formatDomainKey(d)}</span>
                <input
                  value={rawText[d] ?? ""}
                  onChange={(e) => setDomain(d, e.target.value)}
                  placeholder="e.g. flat, congruent"
                  className="mt-0.5 min-h-11 w-full rounded-md border-2 border-border bg-background px-3 py-1.5 text-base focus:outline-none focus:ring-2 focus:ring-ring sm:text-small"
                />
              </label>
            ))}
            <button
              type="submit"
              className="w-full min-h-11 rounded-md border-2 border-border bg-primary px-4 py-2 text-small font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px"
            >
              {secondsLeft === 0 ? "Time's up: submit" : "Submit MSE"}
            </button>
          </form>
        </>
      ) : (
        <div className={cn("space-y-3", mo.settle)}>
          {/* Match / defensible / missed per domain */}
          <div className="rounded-md border border-border bg-background p-4">
            <p ref={scoreRef} tabIndex={-1} className={cn("rounded-sm text-small font-semibold", FOCUS_BLOCK)}>
              Score: {summary?.green}/{summary?.max} domains matched{summary && summary.amber > 0 ? ` · ${summary.amber} defensible` : ""}
              {summary && summary.red > 0 ? ` · ${summary.red} missed` : ""}
            </p>
            <div className="mt-2 space-y-1.5">
              {MSE_DOMAIN_ORDER.map((d) => {
                const v = scores?.[d];
                const student = (fields[d] ?? []) as string[];
                const expert = (stimulus.expert[d as MseDomainKey] ?? []) as string[];
                return (
                  <div key={d} className={cn(
                    "flex flex-wrap items-start gap-x-2 gap-y-0.5 rounded-md border px-2 py-1.5 text-small",
                    v === "green" && "border-foreground bg-status-success-bg text-status-success-fg",
                    v === "amber" && "border-foreground bg-status-pending-bg text-status-pending-fg",
                    v === "red" && "border-destructive bg-status-alert-bg text-destructive",
                  )}>
                    <span className="w-full shrink-0 font-semibold sm:w-28">{formatDomainKey(d)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="font-medium">You: </span>
                      {student.length ? student.join(", ") : "nothing written"}
                      <span className="text-caption"> · Expert: {expert && expert.length ? expert.join(", ") : "no finding"}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-caption font-bold uppercase">
                      {v === "green" ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : v === "red" ? <X className="size-3.5" strokeWidth={3} aria-hidden /> : v === "amber" ? <CircleDashed className="size-3.5" aria-hidden /> : null}
                      {v === "green" ? "Match" : v === "amber" ? "Defensible" : v === "red" ? "Missed" : ""}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* The teaching summary */}
          <div className="rounded-md border border-border bg-secondary/40 p-3 text-small text-muted-foreground">
            <span className="font-semibold">The lesson: </span>
            Match is what the expert coded. Defensible is real clinical
            judgment, not a miss. Missed is where the patient actually
            presented something and you didn&apos;t describe it. The MSE is a
            description of what you saw; if you didn&apos;t see it, say so: describing
            the absence is still an observation.
          </div>

          {!done && onComplete ? (
            <button
              type="button"
              onClick={() => {
                setIdx((i) => i + 1);
                setFields({});
                setRawText({});
                setSubmitted(false);
                setRunning(true);
                setSecondsLeft(TEN_MINUTES);
                haptic("tap");
              }}
              className="min-h-11 rounded-md border-2 border-border bg-primary px-4 py-2 text-small font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px"
            >
              Next case
            </button>
          ) : (
            <div className="space-y-2">
              <p className="text-small text-status-success-fg" role="status">
                All Level 4 cases written. Ten minutes, full MSE, scored per domain.
              </p>
              {onComplete ? (
                <button
                  type="button"
                  onClick={() => {
                    haptic("success");
                    void persist();
                    onComplete();
                  }}
                  className="min-h-11 rounded-md border-2 border-border bg-primary px-4 py-2 text-small font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px"
                >
                  Mark Level 4 complete
                </button>
              ) : null}
            </div>
          )}
        </div>
      )}
    </div>
  );
}