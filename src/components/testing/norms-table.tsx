"use client";

import * as React from "react";
import { primaryButton, quietButton } from "@/components/ds/parts";
import type { ConvertPublic, Given, NormsTable, StepResult } from "@/lib/testing/types";
import { FieldSheet, StepTally, toGiven, useSheet } from "./protocol-scorer";

/**
 * Step 3 of the Testing Lab: the tables (real cut-offs where they are free
 * to use, practice numbers where real norms are protected) and the
 * conversion the student reads off them.
 */

export const PRACTICE_LINE = "Practice numbers. Not for real use.";

export function NormsTables({ tables }: { tables: NormsTable[] }) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      {tables.map((t) => (
        <figure key={t.title} className="flex min-w-0 flex-col gap-2">
          <figcaption className="flex min-w-0 flex-col gap-1">
            <span className="type-body font-semibold [overflow-wrap:anywhere]">{t.title}</span>
            {t.practice ? <span className="type-small font-semibold text-status-alert-fg">{PRACTICE_LINE}</span> : null}
          </figcaption>
          {/* Wide tables scroll inside their own box on phones; the page never scrolls sideways. */}
          <div className="min-w-0 overflow-x-auto rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)]" tabIndex={0} role="region" aria-label={t.title}>
            <table className="w-full border-collapse text-left type-small">
              <thead>
                <tr className="bg-[var(--ds-tint)]">
                  {t.columns.map((c) => (
                    <th key={c} scope="col" className="px-3 py-2 font-semibold whitespace-nowrap">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ds-hairline)]">
                {t.rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((cell, j) =>
                      j === 0 ? (
                        <th key={j} scope="row" className="px-3 py-2 font-semibold type-num whitespace-nowrap">
                          {cell}
                        </th>
                      ) : (
                        <td key={j} className="px-3 py-2 type-num [overflow-wrap:anywhere]">
                          {cell}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {t.note ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{t.note}</p> : null}
        </figure>
      ))}
    </div>
  );
}

export function ConvertStep({ sheet, check, onNext }: { sheet: ConvertPublic; check: (given: Record<string, Given>) => Promise<StepResult | null>; onNext: () => void }) {
  const { values, set, reset } = useSheet();
  const [result, setResult] = React.useState<StepResult | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const r = await check(toGiven(sheet.fields, values));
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
      <NormsTables tables={sheet.tables} />
      <FieldSheet groups={[{ title: "Read it off", fields: sheet.fields }]} values={values} onChange={set} result={result} locked={busy || Boolean(result)} />
      {error ? (
        <p role="alert" className="type-small font-semibold text-status-alert-fg">
          {error}
        </p>
      ) : null}
      {result ? (
        <div className="flex min-w-0 flex-col gap-4">
          <StepTally result={result} pass="Read off correctly." />
          <div className="flex min-w-0 flex-wrap gap-3">
            <button type="button" className={primaryButton} onClick={onNext}>
              Interpret and report
            </button>
            <button
              type="button"
              className={quietButton}
              onClick={() => {
                setResult(null);
                reset();
              }}
            >
              Try again
            </button>
          </div>
        </div>
      ) : (
        <button type="submit" className={primaryButton} disabled={busy}>
          {busy ? "Checking" : "Check"}
        </button>
      )}
    </form>
  );
}
