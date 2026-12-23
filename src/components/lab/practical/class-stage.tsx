import * as React from "react";
import { primaryButton, Section, StatRow } from "@/components/ds";
import { CLASS_MIN, placeInClass, type ClassView } from "@/lib/lab/class";
import type { ClassSpec, RunSummary } from "@/lib/lab/practical";
import { RoughNote } from "../rough-note";
import { ClassStrip } from "./charts";
import { ModeNote } from "./data-stage";

/** One class number with its label. Plain text: these have decimals, so they do not count up. */
function StatItem({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="flex min-w-0 flex-col-reverse">
      <dt className="type-caption text-muted-foreground">{label}</dt>
      <dd className="type-h2 type-num">{value}</dd>
    </div>
  );
}

/**
 * Stage 4: the student's difference score against the class. Real class
 * totals show only when at least ten students have a timed run; otherwise a
 * sample class, clearly labelled, so the stage still teaches.
 */
export function ClassStage({ spec, summary, view, onNext }: { spec: ClassSpec; summary: RunSummary; view: ClassView | null; onNext: () => void }) {
  if (!view)
    return (
      <div className="space-y-3" aria-busy>
        <h2 className="type-h2">Class data</h2>
        <p className="type-small text-muted-foreground">Getting the class totals.</p>
      </div>
    );
  const place = placeInClass(summary, view, spec);
  const t = view.totals;
  const f = (v: number) => v.toFixed(spec.dp);
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      <div className="space-y-3">
        <h2 className="type-h2">Class data</h2>
        {view.source === "sample" ? (
          <p className="rounded-[var(--ds-radius)] bg-[var(--ds-tint)] px-4 py-3 type-small font-semibold">
            Sample class. These class numbers were made up for practice. Real class totals show here once {CLASS_MIN} students have done this practical.
          </p>
        ) : (
          <p className="type-small text-muted-foreground">Totals from your class. No single student is shown.</p>
        )}
        <ModeNote summary={summary} />
      </div>

      <Section title={`${spec.label}${spec.unit ? ` (${spec.unit.trim()})` : ""}`}>
        <div className="flex min-w-0 flex-col gap-5">
          <p className="max-w-[65ch] type-small text-muted-foreground">{spec.meaning}</p>
          <ClassStrip totals={t} mine={summary.diff} unit="" dp={spec.dp} />
          <StatRow label="Class totals">
            <StatItem value={t.n} label={view.source === "sample" ? "sample students" : "students"} />
            <StatItem value={f(t.mean)} label="class mean" />
            <StatItem value={f(t.sd)} label="class SD" />
            <StatItem value={`${t.shareAbove}%`} label="scored above zero" />
            {summary.diff !== null ? <StatItem value={f(summary.diff)} label="your score" /> : null}
          </StatRow>
          {place ? (
            <p className="max-w-[65ch] type-body font-semibold">
              {place.text} {place.counted ? "" : "Your run is not counted in the class totals."}
            </p>
          ) : null}
          <RoughNote />
        </div>
      </Section>

      <Section title="Why only this score is compared">
        <p className="max-w-[65ch] type-small">
          Phones, laptops and touch screens all time a press a little differently, so raw times cannot be compared between students. Your score here is a difference between your own conditions, measured on one device, so the device cancels out.
        </p>
      </Section>

      <button type="button" className={`${primaryButton} self-start`} onClick={onNext}>
        Work out the statistics
      </button>
    </div>
  );
}
