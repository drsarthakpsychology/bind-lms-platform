import * as React from "react";
import { primaryButton, quietButton, Section } from "@/components/ds";
import type { DataView, RunSummary } from "@/lib/lab/practical";
import { RoughNote } from "../rough-note";
import { ChartView, DataTable } from "./charts";

/** Said wherever a run's numbers appear, when the run is not a timed one. */
export function ModeNote({ summary }: { summary: RunSummary }) {
  if (summary.mode === "timed") return null;
  return (
    <p className="rounded-[var(--ds-radius)] bg-[var(--ds-tint)] px-4 py-3 type-small font-semibold">
      {summary.mode === "sample" ? "Sample data. These numbers were made up for practice and are not yours. They are not added to class totals." : "Untimed run. These are your own numbers, but they are not added to class totals."}
    </p>
  );
}

/** Stage 3: the student's own trials as a table and a chart, with what was left out and why. */
export function DataStage({ view, summary, onNext, onRerun }: { view: DataView; summary: RunSummary; onNext: () => void; onRerun: () => void }) {
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      <div className="space-y-3">
        <h2 className="type-h2">Your data</h2>
        <ModeNote summary={summary} />
        <p className="max-w-[65ch] type-body font-semibold">{view.reading}</p>
        <RoughNote />
      </div>

      <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          {view.tables.map((t) => (
            <DataTable key={t.caption} table={t} />
          ))}
        </div>
        {view.chart ? <ChartView chart={view.chart} /> : null}
      </div>

      <Section title="What was left out, and why">
        <ul className="max-w-[65ch] list-disc space-y-1.5 pl-5 type-small">
          {view.exclusions.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      </Section>

      <div className="flex flex-wrap items-center gap-3">
        {summary.usable ? (
          <button type="button" className={primaryButton} onClick={onNext}>
            Compare with the class
          </button>
        ) : null}
        <button type="button" className={summary.usable ? quietButton : primaryButton} onClick={onRerun}>
          Run it again
        </button>
      </div>
    </div>
  );
}
