"use client";

import * as React from "react";
import { Check, CircleDashed, X } from "lucide-react";
import { ProgressLine } from "@/components/ds";
import { FOCUS_BLOCK, moments as mo, useFocusOnStep } from "@/components/play/feedback";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { DOMAIN_UNITS, MSE_DOMAIN_ORDER, formatDomainKey } from "@/lib/mse/ladder";
import { MSE_VOCAB } from "@/lib/practice/mse";
import { SEED_MSE_STIMULI, domainRound, type MseStimulus } from "@/lib/practice/mse";
import { historyFor, noteAnswer, useHistoryPrefetch } from "@/lib/history/client";
import { buildMseAttemptPayload, missedExpert, mseLevel2Right, scoreMseLevel2Attempt } from "@/lib/practice/mse-attempt";
import { OnceHint } from "@/components/help/once-hint";
import { EndReaction } from "@/components/reactions/graphics";

/**
 * MSE Level 2: Domain by domain. One of the 11 domains at a time, in the
 * documented order, with the controlled vocabulary. The student tags the
 * stimulus against the expert coding (green/amber). They cannot skip ahead:
 * the domain only advances once tagged.
 *
 * `stimuli` comes from the live mse_stimuli table (content wiring); the static
 * bank is the fallback when the DB is empty or the fetch fails.
 */
/** Read out once the answer is checked: how many of the picks were right, and what was missed. */
function resultLine(picked: string[], good: string[], missed: string[]): string {
  const right = picked.filter((t) => good.includes(t));
  const wrong = picked.length - right.length;
  const parts = [`${right.length} of your ${picked.length} ${picked.length === 1 ? "tag is" : "tags are"} right`];
  if (wrong > 0) parts.push(`${wrong} not right`);
  if (missed.length) parts.push(`missed: ${missed.join(", ")}`);
  return `${parts.join(". ")}.`;
}

export function DomainLevel({
  onComplete,
  stimuli = SEED_MSE_STIMULI,
}: {
  onComplete?: () => void;
  stimuli?: MseStimulus[];
}) {
  const [domainIdx, setDomainIdx] = React.useState(0);
  const [stimulusIdx, setStimulusIdx] = React.useState(0);
  const [picked, setPicked] = React.useState<string[]>([]);
  const [revealed, setRevealed] = React.useState(false);
  // The attempt window for the current stimulus starts when the level opens
  // (or when the previous stimulus's Next resets it).
  const [startedAt, setStartedAt] = React.useState(() => new Date());

  // Focus management: after check/reveal, focus the "Next" button
  const nextButtonRef = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (revealed && nextButtonRef.current) {
      nextButtonRef.current.focus();
    }
  }, [revealed]);

  const domain = MSE_DOMAIN_ORDER[domainIdx];
  const unit = DOMAIN_UNITS.find((u) => u.domain === domain);
  const vocab = MSE_VOCAB[domain];
  // A few stimuli for this domain per round (the bank holds about 40 each),
  // in a stable shuffled order for this visit. Fall back to any remaining.
  // Answer history (src/lib/history): stimuli not seen yet first, then missed ones.
  useHistoryPrefetch("mse-trainer");
  const [plan] = React.useState(() => ({ seed: Math.floor(Math.random() * 2 ** 31), history: historyFor("mse-trainer"), now: Date.now() }));
  const domainStimuli = React.useMemo(() => domainRound(stimuli, domain, 3, plan.seed, plan.history, plan.now), [stimuli, domain, plan]);
  const stimulus = domainStimuli[stimulusIdx] ?? stimuli[stimulusIdx % stimuli.length];

  function toggleTag(tag: string) {
    if (revealed) return;
    setPicked((p) => (p.includes(tag) ? p.filter((t) => t !== tag) : [...p, tag]));
    haptic("tap");
  }

  function check() {
    setRevealed(true);
    haptic("success");
  }

  /** Persist the just-scored stimulus attempt (a check, not a test, silent on failure). */
  async function persistStimulus() {
    const completedAt = new Date();
    noteAnswer("mse-trainer", stimulus.id, mseLevel2Right(picked, stimulus.expertTags, stimulus.amberTags ?? []));
    const payload = buildMseAttemptPayload(
      stimulus,
      "2",
      {
        domain,
        score: scoreMseLevel2Attempt(picked, stimulus.expertTags, stimulus.amberTags ?? []),
        picked,
        expert: stimulus.expertTags,
        amber: stimulus.amberTags ?? [],
      },
      startedAt,
      completedAt,
    );
    await fetch("/api/practice/mse/attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => {}); // silent; a check, not a test
    setStartedAt(new Date());
  }

  function next() {
    setPicked([]);
    setRevealed(false);
    if (stimulusIdx + 1 < domainStimuli.length) {
      setStimulusIdx((i) => i + 1);
    } else {
      setStimulusIdx(0);
      setDomainIdx((d) => d + 1);
    }
  }

  const done = domainIdx >= MSE_DOMAIN_ORDER.length;
  // After Next the keyboard and screen reader start at the new excerpt.
  const excerptRef = useFocusOnStep<HTMLParagraphElement>(`${domainIdx}:${stimulusIdx}`);
  const good = stimulus ? [...stimulus.expertTags, ...(stimulus.amberTags ?? [])] : [];
  const missed = stimulus ? missedExpert(picked, stimulus.expertTags, stimulus.amberTags ?? []) : [];

  return (
    <div className="space-y-4 rounded-lg border-2 border-border bg-card p-4 hard-shadow-sm sm:p-5">
      <ProgressLine pct={(Math.min(domainIdx, MSE_DOMAIN_ORDER.length) / MSE_DOMAIN_ORDER.length) * 100} label="Level 2 progress" />
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-small text-muted-foreground">
        <span>
          Level 2 · Domain {Math.min(domainIdx + 1, MSE_DOMAIN_ORDER.length)}/{MSE_DOMAIN_ORDER.length}
        </span>
        <span>{done ? "all domains" : formatDomainKey(unit?.domain ?? "")}</span>
      </div>

      {done ? (
        <div className="space-y-3">
          {/* The finish sticker: every domain done is a win. */}
          <EndReaction mood="streak" seed="mse-level-2" />
          <p className="text-small text-status-success-fg" role="status">
            All 11 domains tagged. You now hold the discipline: one domain at a
            time, controlled vocabulary, in order.
          </p>
          {onComplete ? (
            <button
              type="button"
              onClick={() => { haptic("success"); onComplete(); }}
              className="min-h-11 rounded-md border-2 border-border bg-primary px-4 py-2 text-small font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px"
            >
              Mark Level 2 complete: unlock the confusable pairs
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <div className="rounded-md border border-border bg-background p-4">
            {unit ? (
              <>
                <p className="text-caption font-semibold text-muted-foreground">Probe</p>
                <p className="mt-1 text-small">{unit.probe}</p>
                <p className="mt-2 text-caption text-muted-foreground">
                  Looking for: {unit.whatYoureLookingFor}
                </p>
              </>
            ) : null}
          </div>

          <div className="rounded-md border border-border bg-background p-4">
            <p ref={excerptRef} tabIndex={-1} className={cn("rounded-sm text-body leading-relaxed", FOCUS_BLOCK)}>
              {stimulus.content}
            </p>
          </div>

          <div>
            <OnceHint id="mse-domain-tag" className="text-small text-muted-foreground">
              Tag the observations with the controlled vocabulary for{" "}
              <span className="font-semibold">{formatDomainKey(unit?.domain ?? "")}</span>.
            </OnceHint>
            <div role="group" aria-label={`Tags for ${formatDomainKey(unit?.domain ?? "")}`} className="mt-2 flex flex-wrap gap-2">
              {vocab.map((tag) => {
                const mine = picked.includes(tag);
                const ok = good.includes(tag);
                // After the check each tag says what it was, in words and a mark, not only a colour.
                const verdict = !revealed ? null : mine && ok ? "right" : mine ? "not this" : missed.includes(tag) ? "missed" : null;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    aria-pressed={mine}
                    aria-disabled={revealed || undefined}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-1.5 rounded-md border-2 border-border px-3 py-1.5 text-small transition-[transform,translate,scale,background-color] duration-fast ease-snappy active:translate-y-px",
                      mine && !revealed && "border-foreground bg-primary text-primary-foreground",
                      verdict === "right" && "border-foreground bg-status-success-bg text-status-success-fg",
                      verdict === "not this" && "bg-status-alert-bg text-status-alert-fg",
                      verdict === "missed" && "border-dashed border-foreground bg-status-success-bg text-status-success-fg",
                      revealed && !verdict && "text-muted-foreground",
                    )}
                  >
                    {verdict === "right" ? <Check className="size-3.5 shrink-0" strokeWidth={3} aria-hidden /> : null}
                    {verdict === "not this" ? <X className="size-3.5 shrink-0" strokeWidth={3} aria-hidden /> : null}
                    {verdict === "missed" ? <CircleDashed className="size-3.5 shrink-0" aria-hidden /> : null}
                    {tag}
                    {verdict ? <span className="sr-only">, {verdict}</span> : null}
                  </button>
                );
              })}
            </div>
          </div>

          {!revealed ? (
            <button
              type="button"
              onClick={check}
              disabled={picked.length === 0}
              className="min-h-11 rounded-md border-2 border-border bg-primary px-4 py-2 text-small font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px disabled:opacity-50"
            >
              Check
            </button>
          ) : (
            <div className={cn("space-y-2 rounded-md border border-border bg-background p-3", mo.settle)}>
              <p role="status" className="text-small font-semibold first-letter:uppercase">
                {resultLine(picked, good, missed)}
              </p>
              <p className="text-small">
                <span className="font-semibold text-status-success-fg">Expert: </span>
                {stimulus.expertTags.join(", ")}
              </p>
              {stimulus.amberTags?.length ? (
                <p className="text-small text-status-pending-fg">
                  <span className="font-semibold">Also fair: </span>
                  {stimulus.amberTags.join(", ")}
                </p>
              ) : null}
              {stimulus.why ? <p className="text-small">{stimulus.why}</p> : null}
              <button
                ref={nextButtonRef}
                type="button"
                onClick={() => {
                  void persistStimulus();
                  next();
                }}
                className="mt-1 min-h-11 rounded-md border-2 border-border bg-primary px-4 py-1.5 text-small font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px"
              >
                Next in {formatDomainKey(unit?.domain ?? "")}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
