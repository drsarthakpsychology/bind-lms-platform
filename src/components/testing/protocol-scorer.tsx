"use client";

import * as React from "react";
import { Check, X } from "lucide-react";
import { Moment, SuccessMark, Tint } from "@/components/ds";
import { chipClass, chipRow, fieldClass, labelClass, primaryButton, quietButton, StatusWord } from "@/components/ds/parts";
import { cn } from "@/lib/utils";
import type { Client, Field, FieldGroup, FieldResult, Given, ProtocolPublic, StepResult } from "@/lib/testing/types";

/**
 * Step 2 of the Testing Lab: a made-up client's filled form, scored item by
 * item, then the totals. The keys are on the server; after Check, each line
 * shows right or the keyed answer with the reason.
 *
 * FieldSheet is shared with the convert step (norms-table.tsx).
 */

export type Values = Record<string, string>;

/** The client: who, where, the question asked and what was seen. */
export function ClientCard({ client }: { client: Client }) {
  return (
    <Tint className="flex flex-col gap-2">
      <p className="type-body font-bold [overflow-wrap:anywhere]">
        {client.name} <span className="font-normal text-muted-foreground">{client.age}</span>
      </p>
      <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{client.setting}</p>
      <p className="type-small [overflow-wrap:anywhere]">
        <span className="font-semibold">Referral. </span>
        {client.referral}
      </p>
      <p className="type-small [overflow-wrap:anywhere]">
        <span className="font-semibold">Seen in the session. </span>
        {client.observations}
      </p>
    </Tint>
  );
}

const longChoice = (f: Field) => f.input.kind === "choice" && f.input.options.some((o) => o.text.length > 18);

function FieldRow({ field, value, onChange, result, locked }: { field: Field; value: string; onChange: (v: string) => void; result?: FieldResult; locked: boolean }) {
  const id = React.useId();
  const legendId = `${id}-l`;
  const verdict = result ? (
    <Moment kind="reveal" k={`${field.id}-${result.ok}`} className="flex min-w-0 flex-col gap-1" as="div">
      {result.ok ? (
        <StatusWord tone="good" icon={<Check aria-hidden />}>
          Right
        </StatusWord>
      ) : (
        <StatusWord tone="alert" icon={<X aria-hidden />}>
          Answer: {result.answer}
        </StatusWord>
      )}
      {result.why && !result.ok ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{result.why}</p> : null}
    </Moment>
  ) : null;

  return (
    <li className={cn("flex min-w-0 flex-col gap-2 py-4", result && !result.ok && "ds-nudge")}>
      <fieldset className="flex min-w-0 flex-col gap-2" aria-describedby={field.shows || field.note ? `${id}-d` : undefined}>
        <legend id={legendId} className="type-body font-semibold [overflow-wrap:anywhere]">
          {field.label}
        </legend>
        {field.shows || field.note ? (
          <div id={`${id}-d`} className="flex min-w-0 flex-col gap-1">
            {field.shows ? <p className="border-l-2 border-[var(--ds-card-line)] pl-3 type-small [overflow-wrap:anywhere]">{field.shows}</p> : null}
            {field.note ? <p className="type-small font-semibold text-status-alert-fg [overflow-wrap:anywhere]">On the form: {field.note}</p> : null}
          </div>
        ) : null}
        {field.input.kind === "number" ? (
          <input
            id={`${id}-n`}
            aria-labelledby={legendId}
            className={cn(fieldClass, "w-32")}
            type="number"
            inputMode={field.input.step && field.input.step < 1 ? "decimal" : "numeric"}
            min={field.input.min}
            max={field.input.max}
            step={field.input.step ?? 1}
            value={value}
            disabled={locked}
            onChange={(e) => onChange(e.target.value)}
          />
        ) : longChoice(field) ? (
          <div className="flex min-w-0 flex-col gap-1">
            {field.input.options.map((o) => (
              <label
                key={o.id}
                className={cn(
                  "ds-press flex min-h-11 min-w-0 cursor-pointer items-start gap-3 rounded-lg px-2 py-2 type-small transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] hover:bg-[var(--ds-tint)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                  value === o.id && "bg-[var(--ds-tint)] font-semibold",
                  locked && "cursor-default",
                )}
              >
                <input type="radio" name={id} value={o.id} checked={value === o.id} disabled={locked} onChange={() => onChange(o.id)} className="mt-1 size-4 shrink-0 accent-[var(--foreground)]" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{o.text}</span>
              </label>
            ))}
          </div>
        ) : (
          <div className={chipRow} role="radiogroup" aria-labelledby={legendId}>
            {field.input.options.map((o) => (
              <button key={o.id} type="button" role="radio" aria-checked={value === o.id} disabled={locked} onClick={() => onChange(o.id)} className={chipClass(value === o.id)}>
                {o.text}
              </button>
            ))}
          </div>
        )}
      </fieldset>
      <div aria-live="polite">{verdict}</div>
    </li>
  );
}

/** Groups of fields with hairlines between them, and each line's result once checked. */
export function FieldSheet({ groups, values, onChange, result, locked }: { groups: FieldGroup[]; values: Values; onChange: (id: string, v: string) => void; result: StepResult | null; locked: boolean }) {
  const byId = React.useMemo(() => new Map((result?.rows ?? []).map((r) => [r.id, r])), [result]);
  return (
    <div className="flex min-w-0 flex-col gap-6">
      {groups.map((g) => (
        <section key={g.title} className="flex min-w-0 flex-col gap-1" aria-label={g.title}>
          <h3 className="type-h3">{g.title}</h3>
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {g.fields.map((f) => (
              <FieldRow key={f.id} field={f} value={values[f.id] ?? ""} onChange={(v) => onChange(f.id, v)} result={byId.get(f.id)} locked={locked} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** "11 of 12 right", with the done mark when all are right. */
export function StepTally({ result, pass }: { result: StepResult; pass: string }) {
  return (
    <Moment kind="settle" k={`${result.right}/${result.of}`} className="flex min-w-0 items-center gap-3" as="div">
      {result.passed ? <SuccessMark size={36} /> : null}
      <span className="flex min-w-0 flex-col">
        <span className="type-body font-semibold" role="status">
          {result.right} of {result.of} right. {result.passed ? pass : "Look at the lines marked below."}
        </span>
        {result.practice ? <span className="type-small text-muted-foreground">Practice try. Your first result is the one kept.</span> : null}
      </span>
    </Moment>
  );
}

export const toGiven = (fields: Field[], values: Values): Record<string, Given> =>
  Object.fromEntries(
    fields.map((f) => {
      const v = values[f.id];
      if (v === undefined || v === "") return [f.id, null];
      return [f.id, f.input.kind === "number" ? Number(v) : v];
    }),
  );

export function useSheet() {
  const [values, setValues] = React.useState<Values>({});
  const set = React.useCallback((id: string, v: string) => setValues((cur) => ({ ...cur, [id]: v })), []);
  return { values, set, reset: () => setValues({}) };
}

/** Step 2. `check` is the server action (it returns the result and the next step). */
export function ProtocolScorer({
  protocol,
  check,
  onNext,
  hasNext,
}: {
  protocol: ProtocolPublic;
  check: (given: Record<string, Given>) => Promise<StepResult | null>;
  onNext: () => void;
  hasNext: boolean;
}) {
  const { values, set, reset } = useSheet();
  const [result, setResult] = React.useState<StepResult | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const fields = protocol.score.flatMap((g) => g.fields);
  const empty = fields.filter((f) => !values[f.id]).length;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const r = await check(toGiven(fields, values));
      if (!r) setError("That didn't go through. Try again.");
      else setResult(r);
    } catch {
      setError("That didn't go through. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex min-w-0 flex-col gap-6" noValidate>
      <ClientCard client={protocol.client} />
      {protocol.intro ? <p className="type-small font-semibold [overflow-wrap:anywhere]">{protocol.intro}</p> : null}
      {protocol.record?.map((r) => (
        <div key={r.title} className="flex min-w-0 flex-col gap-1">
          <p className={labelClass}>{r.title}</p>
          {r.lines.map((l) => (
            <p key={l} className="type-small text-muted-foreground [overflow-wrap:anywhere]">
              {l}
            </p>
          ))}
        </div>
      ))}
      <FieldSheet groups={protocol.score} values={values} onChange={set} result={result} locked={busy || Boolean(result)} />
      {error ? (
        <p role="alert" className="type-small font-semibold text-status-alert-fg">
          {error}
        </p>
      ) : null}
      {result ? (
        <div className="flex min-w-0 flex-col gap-4">
          <StepTally result={result} pass="Clean scoring." />
          <div className="flex min-w-0 flex-wrap gap-3">
            {hasNext ? (
              <button type="button" className={primaryButton} onClick={onNext}>
                Convert the score
              </button>
            ) : null}
            <button
              type="button"
              className={quietButton}
              onClick={() => {
                setResult(null);
                reset();
              }}
            >
              Score it again
            </button>
          </div>
        </div>
      ) : (
        <div className="flex min-w-0 flex-col gap-2">
          {empty ? <p className="type-small text-muted-foreground">{empty === 1 ? "One line is still empty." : `${empty} lines are still empty.`}</p> : null}
          <button type="submit" className={primaryButton} disabled={busy}>
            {busy ? "Checking" : "Check my scoring"}
          </button>
        </div>
      )}
    </form>
  );
}
