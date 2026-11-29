"use client";

import * as React from "react";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { DOMAIN_UNITS, MSE_DOMAIN_ORDER, formatDomainKey } from "@/lib/mse/ladder";
import { MSE_VOCAB } from "@/lib/practice/mse";
import { SEED_MSE_STIMULI, domainRound, type MseStimulus } from "@/lib/practice/mse";
import { historyFor, noteAnswer, useHistoryPrefetch } from "@/lib/history/client";
import { buildMseAttemptPayload, scoreMseLevel2Attempt } from "@/lib/practice/mse-attempt";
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
    noteAnswer("mse-trainer", stimulus.id, scoreMseLevel2Attempt(picked, stimulus.expertTags, stimulus.amberTags ?? []) >= 0.6);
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

  return (
    <div className="space-y-4 rounded-lg border-2 border-border bg-card p-5 hard-shadow-sm">
      <div className="flex items-center justify-between text-small text-muted-foreground">
        <span>
          Level 2 · Domain {domainIdx + 1}/{MSE_DOMAIN_ORDER.length}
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
            <p className="text-small leading-relaxed">{stimulus.content}</p>
          </div>

          <div>
            <OnceHint id="mse-domain-tag" className="text-small text-muted-foreground">
              Tag the observations with the controlled vocabulary for{" "}
              <span className="font-semibold">{formatDomainKey(unit?.domain ?? "")}</span>.
            </OnceHint>
            <div className="mt-2 flex flex-wrap gap-2">
              {vocab.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  aria-pressed={picked.includes(tag)}
                  className={cn(
                    "rounded-md border-2 border-border px-3 py-1.5 text-caption transition-transform active:translate-y-px",
                    picked.includes(tag) && !revealed && "bg-primary text-primary-foreground",
                    revealed && (stimulus.expertTags.includes(tag) || (stimulus.amberTags ?? []).includes(tag)) && "bg-status-success-bg text-status-success-fg",
                  )}
                >
                  {tag}
                </button>
              ))}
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
            <div className="space-y-2 rounded-md border border-border bg-background p-3">
              <p className="text-small">
                <span className="font-semibold text-status-success-fg">Expert: </span>
                {stimulus.expertTags.join(", ")}
              </p>
              {stimulus.amberTags?.length ? (
                <p className="text-small text-status-pending-fg">
                  <span className="font-semibold">Defensible: </span>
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
