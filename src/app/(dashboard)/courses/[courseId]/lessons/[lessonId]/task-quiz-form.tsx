"use client";

import * as React from "react";
import { Check, Loader2, X } from "lucide-react";

import type { PublicQuizQuestion, QuizReviewItem } from "@/lib/course/quiz";
import { primaryButton, quietButton } from "@/components/ds/parts";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/haptics";
import { submitQuizAssignment } from "./actions";
import { marksLine } from "@/lib/course/task-words";
import { OFFLINE, type SendHooks } from "@/lib/course/task-send";
import { optionOrder } from "@/lib/study/option-order";

export type QuizResult = { right: number; total: number; marks: number | null };

/** "7 of 10 right". */
export function rightLine(right: number, total: number): string {
  return `${right} of ${total} right`;
}

/**
 * A task quiz, answered in place. The page only ever has the questions and
 * options (publicQuiz): the right answers come from the server after the
 * last attempt (`review`), never before. One attempt unless the task allows
 * another; the result shows the right count and marks at once.
 */
export function TaskQuizForm({
  assignmentId,
  questions,
  previous,
  canSend,
  maxMarks,
  score,
  hooks,
}: {
  assignmentId: string;
  /** Null: no quiz saved yet. */
  questions: PublicQuizQuestion[] | null;
  /** The saved attempt, with `review` only once no attempt is left. */
  previous: { right: number; total: number; picks: (number | null)[]; review: QuizReviewItem[] | null } | null;
  /** Another attempt is allowed now. */
  canSend: boolean;
  maxMarks: number | null;
  score: number | null;
  hooks: SendHooks;
}) {
  const id = React.useId();
  const count = questions?.length ?? 0;
  const [picks, setPicks] = React.useState<(number | null)[]>(() => Array.from({ length: count }, () => null));
  const [retrying, setRetrying] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  // This send's answer, until the page has the saved attempt (then the saved one is shown).
  const basis = previous ? `${previous.right}/${previous.total}/${previous.picks.join(",")}` : "none";
  const [fresh, setFresh] = React.useState<{ basis: string; r: QuizResult } | null>(null);
  const result = fresh && fresh.basis === basis ? fresh.r : null;
  const [nudge, setNudge] = React.useState(0);
  const groupRefs = React.useRef<(HTMLFieldSetElement | null)[]>([]);

  if (!questions || !count) {
    return <p className="type-body text-muted-foreground">This quiz is not ready yet.</p>;
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    const blank = picks.findIndex((p) => p === null);
    if (blank >= 0) {
      setError("Answer every question first.");
      setNudge((n) => n + 1);
      haptic("warning");
      groupRefs.current[blank]?.querySelector("input")?.focus();
      return;
    }
    haptic("tap");
    setError(null);
    // No early "Accepted" for a quiz: the marks come from the server, so the
    // button stays busy until it answers, then the result shows.
    setSending(true);
    let failure: string | null = null;
    let got: QuizResult | null = null;
    try {
      const r = await submitQuizAssignment(assignmentId, picks);
      failure = r.error;
      got = r.result ?? null;
    } catch {
      failure = OFFLINE;
    }
    setSending(false);
    if (failure || !got) {
      setError(failure ?? OFFLINE);
      setNudge((n) => n + 1);
      haptic("warning");
      return;
    }
    haptic("success");
    setFresh({ basis, r: got });
    setRetrying(false);
    hooks.done();
  }

  // The result: this send's answer first, else the saved attempt.
  const shown = result ?? (previous && !retrying ? { right: previous.right, total: previous.total, marks: score } : null);
  if (shown && !retrying) {
    const marks = marksLine(shown.marks, maxMarks);
    const review = result ? null : (previous?.review ?? null);
    return (
      <div className="ds-reveal flex min-w-0 flex-col gap-4">
        <div className="flex min-w-0 flex-col gap-1" aria-live="polite">
          <p className="type-h3 type-num">{rightLine(shown.right, shown.total)}</p>
          {marks ? <p className="type-small text-muted-foreground type-num">{marks}</p> : null}
        </div>
        {review && review.length === questions.length ? (
          <ol className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {questions.map((q, i) => {
              const r = review[i];
              return (
                <li key={q.id} className="flex min-w-0 flex-col gap-1.5 py-3">
                  <p className="type-body font-semibold [overflow-wrap:anywhere]">{q.q}</p>
                  <p className={cn("inline-flex items-start gap-1.5 type-small [overflow-wrap:anywhere]", r.correct ? "text-foreground" : "text-status-alert-fg")}>
                    {r.correct ? <Check className="mt-0.5 size-4 shrink-0 text-status-ok" aria-hidden /> : <X className="mt-0.5 size-4 shrink-0" aria-hidden />}
                    <span>
                      <span className="sr-only">{r.correct ? "Right. " : "Not right. "}</span>
                      Your answer: {r.picked === null ? "none" : q.options[r.picked] ?? "none"}
                    </span>
                  </p>
                  {!r.correct ? <p className="type-small text-foreground [overflow-wrap:anywhere]">Right answer: {q.options[r.answer]}</p> : null}
                  {r.why ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{r.why}</p> : null}
                </li>
              );
            })}
          </ol>
        ) : null}
        {canSend && !result ? (
          <button
            type="button"
            className={cn(quietButton, "self-start")}
            onClick={() => {
              setPicks(Array.from({ length: count }, () => null));
              setRetrying(true);
            }}
          >
            Try again
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={send} noValidate className="flex min-w-0 flex-col gap-5">
      <ol className="flex min-w-0 flex-col gap-6">
        {questions.map((q, qi) => (
          <li key={q.id} className="min-w-0">
            <fieldset disabled={sending} ref={(el) => { groupRefs.current[qi] = el; }} className="flex min-w-0 flex-col gap-2">
              <legend className="mb-2 type-body font-semibold [overflow-wrap:anywhere]">
                <span className="mr-2 type-num text-muted-foreground">{qi + 1}.</span>
                {q.q}
              </legend>
              {optionOrder(q.options, basis, q.id).map((oi) => {
                const opt = q.options[oi];
                const on = picks[qi] === oi;
                const inputId = `${id}-${qi}-${oi}`;
                return (
                  <label
                    key={oi}
                    htmlFor={inputId}
                    className={cn(
                      "ds-press flex min-h-12 min-w-0 cursor-pointer items-center gap-3 rounded-[var(--ds-radius)] border-[1.5px] px-3 py-2 type-body has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                      on ? "border-foreground bg-[var(--ds-tint)] font-semibold" : "border-[var(--ds-card-line)] hover:border-foreground",
                    )}
                  >
                    <input
                      id={inputId}
                      type="radio"
                      name={`${id}-q${qi}`}
                      value={oi}
                      checked={on}
                      onChange={() => {
                        haptic("tap");
                        setError(null);
                        setPicks((p) => p.map((v, i) => (i === qi ? oi : v)));
                      }}
                      className="size-5 shrink-0 accent-[var(--foreground)]"
                    />
                    <span className="min-w-0 [overflow-wrap:anywhere]">{opt}</span>
                  </label>
                );
              })}
            </fieldset>
          </li>
        ))}
      </ol>
      {error ? (
        <p key={nudge} role="alert" className="ds-nudge type-small text-status-alert-fg [overflow-wrap:anywhere]">
          {error}
        </p>
      ) : null}
      <button type="submit" className={cn(primaryButton, "self-start max-sm:w-full")} aria-busy={sending || undefined}>
        {sending ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : null}
        {sending ? "Sending" : "Send answers"}
      </button>
    </form>
  );
}
