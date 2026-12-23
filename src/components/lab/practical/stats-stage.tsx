"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { fieldClass, Fold, primaryButton, ProgressLine, quietButton, textButton } from "@/components/ds";
import { MobileChoiceList } from "@/components/mobile/mobile-choice-list";
import type { StatsPlan, StatStep } from "@/lib/lab/practical";
import { checkStep, walkScore } from "@/lib/lab/walk";
import { cn } from "@/lib/utils";
import { DataTable } from "./charts";

/**
 * Stage 5: the statistics, one step at a time. The student types each number;
 * it is checked; hints open one by one (the last hint is the sum itself, and
 * a step whose sum was shown does not count as worked out alone). These hints
 * are part of the teaching and are free: they do not use the daily game hints.
 */

type StepState = { done: boolean; shown: boolean; hints: number; missed?: boolean };
type Score = { right: number; total: number; hints: number };

const show = (step: StatStep) => (step.kind === "number" ? `${step.answer.toFixed(step.dp)}${step.unit ?? ""}` : step.options[step.answer]);

function Current({ step, state, onState }: { step: StatStep; state: StepState; onState: (s: StepState) => void }) {
  const [typed, setTyped] = React.useState("");
  const [picked, setPicked] = React.useState<number | null>(null);
  const [said, setSaid] = React.useState("");

  function check(input: string | number) {
    const r = checkStep(step, input);
    if (r === "right") return onState({ ...state, done: true });
    // A wrong pick can be tried again, but only a first pick counts for the record.
    if (step.kind === "choice" && !state.missed) onState({ ...state, missed: true });
    setSaid(r === "unreadable" ? "Type a number, like 12.5." : r === "sign" ? "Right size, wrong sign. Check which number you took from which." : step.kind === "choice" ? "Not that one. Look again, or open a hint." : "Not yet. Check your working, or open a hint.");
  }

  const hints = step.hints.slice(0, state.hints);
  const more = state.hints < step.hints.length;
  const id = `lab-step-${step.id}`;

  return (
    <div className="flex max-w-[65ch] flex-col gap-3">
      {step.kind === "number" ? (
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            check(typed);
          }}
        >
          <label htmlFor={id} className="type-body font-semibold">
            {step.prompt}
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <input id={id} inputMode="text" autoComplete="off" autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} className={cn(fieldClass, "max-w-44 type-num")} aria-describedby={`${id}-fb`} />
            {step.unit ? <span className="type-small text-muted-foreground">{step.unit.trim()}</span> : null}
            <button type="submit" className={quietButton} disabled={!typed.trim()}>
              Check
            </button>
          </div>
          <p className="type-small text-muted-foreground">{step.dp === 0 ? "A whole number." : `Round to ${step.dp} decimal place${step.dp === 1 ? "" : "s"}.`}</p>
        </form>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="type-body font-semibold">{step.prompt}</p>
          <MobileChoiceList
            mix={step.prompt}
            label="Answers"
            options={step.options}
            correct={[step.answer]}
            picked={picked === null ? [] : [picked]}
            revealed={false}
            onPick={(i) => {
              setPicked(i);
              check(i);
            }}
          />
        </div>
      )}

      <p id={`${id}-fb`} className="min-h-5 type-small font-semibold text-status-alert-fg" role="status">
        {said}
      </p>

      {hints.length ? (
        <ol className="list-decimal space-y-1.5 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] py-3 pr-4 pl-9 type-small">
          {hints.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ol>
      ) : null}
      {more ? (
        <button type="button" className={cn(textButton, "self-start")} onClick={() => onState({ ...state, hints: state.hints + 1, shown: state.shown || state.hints + 1 >= step.hints.length })}>
          {state.hints === 0 ? "Hint" : state.hints + 1 >= step.hints.length ? "Show me the sum" : "Another hint"}
        </button>
      ) : null}
    </div>
  );
}

export function StatsStage({ plan, onDone }: { plan: StatsPlan; onDone: (score: Score) => void }) {
  const [state, setState] = React.useState<Record<string, StepState>>({});
  const at = plan.steps.findIndex((s) => !state[s.id]?.done);
  const done = at < 0;
  const score = walkScore(plan.steps, state);
  const doneCount = done ? plan.steps.length : at;

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      <div className="space-y-3">
        <h2 className="type-h2">{plan.test}</h2>
        <p className="max-w-[65ch] type-body">{plan.why}</p>
        <p className="max-w-[65ch] rounded-[var(--ds-radius)] bg-[var(--ds-tint)] px-4 py-3 type-small font-semibold">{plan.dataNote}</p>
      </div>

      <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start">
        <div className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-24">
          {plan.tables.map((t, i) =>
            i === 0 ? (
              <DataTable key={t.caption} table={t} />
            ) : (
              // A look-up table opens when it is needed, so the steps stay close to the data.
              <Fold key={t.caption} title={`Open the ${t.caption}`}>
                <DataTable table={t} />
              </Fold>
            ),
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <div className="space-y-1.5">
            <p className="type-small font-semibold type-num text-muted-foreground">{done ? "All steps done" : `Step ${at + 1} of ${plan.steps.length}`}</p>
            <ProgressLine pct={(doneCount / plan.steps.length) * 100} label="Steps done" />
          </div>

          {doneCount > 0 ? (
            <ol className="divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
              {plan.steps.slice(0, doneCount).map((s, i) => (
                <li key={s.id} className="flex gap-3 py-3">
                  <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-status-success-fg" />
                  <div className="min-w-0 space-y-1">
                    <p className="type-small text-muted-foreground">
                      {i + 1}. {s.prompt}
                    </p>
                    <p className="type-body font-bold type-num [overflow-wrap:anywhere]">{show(s)}</p>
                    <p className="type-small [overflow-wrap:anywhere]">{s.working}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : null}

          {!done ? (
            <Current key={plan.steps[at].id} step={plan.steps[at]} state={state[plan.steps[at].id] ?? { done: false, shown: false, hints: 0 }} onState={(s) => setState((all) => ({ ...all, [plan.steps[at].id]: s }))} />
          ) : (
            <div className="flex flex-col items-start gap-3">
              <p className="type-body font-semibold" role="status">
                {score.right} of {score.total} steps worked out without being shown the sum.
              </p>
              <button type="button" className={primaryButton} onClick={() => onDone(score)}>
                Write the lab report
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
