"use client";

import * as React from "react";
import { Check, X } from "lucide-react";
import { Fold, Moment, SuccessMark } from "@/components/ds";
import { primaryButton, quietButton, StatusWord } from "@/components/ds/parts";
import { cn } from "@/lib/utils";
import type { Choice, ScriptPart, StepResult } from "@/lib/testing/types";

/**
 * Step 1 of the Testing Lab: the administration script (instructions,
 * timing, stop rules, common errors) and a few "what would you do" checks.
 * The right answers come back from the server after Check.
 */
export function Administer({
  script,
  checks,
  check,
  done,
}: {
  script: ScriptPart[];
  checks: { id: string; prompt: string; options: Choice[] }[];
  check: (answers: Record<string, string>) => Promise<StepResult | null>;
  /** Passed on an earlier visit. */
  done: boolean;
}) {
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [result, setResult] = React.useState<StepResult | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const byId = new Map((result?.rows ?? []).map((r) => [r.id, r]));
  const all = checks.every((c) => answers[c.id]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !all) return;
    setBusy(true);
    setError(null);
    try {
      const r = await check(answers);
      if (!r) setError("That didn't go through. Try again.");
      else setResult(r);
    } catch {
      setError("That didn't go through. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex min-w-0 flex-col">
        {script.map((part, i) => (
          <Fold key={part.title} title={part.title} className={i > 0 ? "border-t-0" : undefined}>
            <ul className="flex min-w-0 list-disc flex-col gap-2 pl-5 type-body">
              {part.lines.map((l) => (
                <li key={l} className="[overflow-wrap:anywhere]">
                  {l}
                </li>
              ))}
            </ul>
          </Fold>
        ))}
      </div>

      <form onSubmit={submit} className="flex min-w-0 flex-col gap-4">
        <h3 className="type-h3">What would you do?</h3>
        {done && !result ? <p className="type-small text-muted-foreground">You have passed these before. Try them again any time.</p> : null}
        <ol className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
          {checks.map((c, n) => {
            const r = byId.get(c.id);
            return (
              <li key={c.id} className="py-4">
                <fieldset className="flex min-w-0 flex-col gap-2">
                  <legend className="type-body font-semibold [overflow-wrap:anywhere]">
                    <span className="mr-2 type-num text-muted-foreground">{n + 1}.</span>
                    {c.prompt}
                  </legend>
                  {c.options.map((o) => (
                    <label
                      key={o.id}
                      className={cn(
                        "ds-press flex min-h-11 min-w-0 cursor-pointer items-start gap-3 rounded-lg px-2 py-2 type-body transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] hover:bg-[var(--ds-tint)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                        answers[c.id] === o.id && "bg-[var(--ds-tint)]",
                        result && "cursor-default",
                      )}
                    >
                      <input
                        type="radio"
                        name={c.id}
                        value={o.id}
                        checked={answers[c.id] === o.id}
                        disabled={Boolean(result) || busy}
                        onChange={() => setAnswers((a) => ({ ...a, [c.id]: o.id }))}
                        className="mt-1.5 size-4 shrink-0 accent-[var(--foreground)]"
                      />
                      <span className="min-w-0 [overflow-wrap:anywhere]">{o.text}</span>
                    </label>
                  ))}
                </fieldset>
                {r ? (
                  <Moment kind="reveal" className="mt-2 flex min-w-0 flex-col gap-1" as="div">
                    {r.ok ? (
                      <StatusWord tone="good" icon={<Check aria-hidden />}>
                        Right
                      </StatusWord>
                    ) : (
                      <StatusWord tone="alert" icon={<X aria-hidden />}>
                        Better: {r.answer}
                      </StatusWord>
                    )}
                    <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{r.why}</p>
                  </Moment>
                ) : null}
              </li>
            );
          })}
        </ol>
        {error ? (
          <p role="alert" className="type-small font-semibold text-status-alert-fg">
            {error}
          </p>
        ) : null}
        {result ? (
          <div className="flex min-w-0 flex-col gap-3">
            <div className="flex min-w-0 items-center gap-3">
              {result.passed ? <SuccessMark size={36} /> : null}
              <span className="flex min-w-0 flex-col">
                <span role="status" className="type-body font-semibold">
                  {result.right} of {result.of} right.
                </span>
                {result.practice ? <span className="type-small text-muted-foreground">Practice try. Your first result is the one kept.</span> : null}
              </span>
            </div>
            <button
              type="button"
              className={cn(quietButton, "self-start")}
              onClick={() => {
                setResult(null);
                setAnswers({});
              }}
            >
              Try again
            </button>
          </div>
        ) : (
          <button type="submit" className={cn(primaryButton, "self-start")} disabled={busy || !all}>
            {busy ? "Checking" : "Check my answers"}
          </button>
        )}
      </form>
    </div>
  );
}
