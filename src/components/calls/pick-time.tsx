"use client";

import * as React from "react";

import { chipClass, chipRow } from "@/components/ds/parts";
import type { CallDay } from "@/lib/app-api/contract";
import { clockWords, dayWords } from "@/lib/calls/words";
import { cn } from "@/lib/utils";

/** A free time: the day first, then the times of that day. */
export function PickTime({ days, today, value, onChange, label, error, id }: { days: readonly CallDay[]; today: string; value: string; onChange: (startsAt: string) => void; label: string; error?: string; id: string }) {
  const [seen, setSeen] = React.useState<string | null>(null);
  const day = days.find((d) => d.date === seen) ?? days.find((d) => d.times.some((t) => t.startsAt === value)) ?? days[0];
  if (!day) return null;
  return (
    <fieldset className="flex min-w-0 flex-col gap-4" aria-describedby={error ? `${id}-e` : undefined}>
      <legend className="mb-3 type-h3">{label}</legend>
      <div role="group" aria-label="Day" className={cn(chipRow, "flex-wrap")}>
        {days.map((d) => (
          <button key={d.date} type="button" aria-pressed={d === day} className={cn(chipClass(d === day), "min-h-11")} onClick={() => setSeen(d.date)}>
            {dayWords(d.date, today)}
          </button>
        ))}
      </div>
      <div role="radiogroup" aria-label={`Free times, ${dayWords(day.date, today)}`} className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {day.times.map((t) => (
          <label key={t.startsAt} className="relative flex min-h-12 cursor-pointer items-center justify-center rounded-[var(--ds-radius,10px)] border-[1.5px] border-[var(--ds-card-line)] bg-card px-2 type-body font-semibold type-num has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-2 has-focus-visible:ring-ring">
            <input type="radio" name={id} value={t.startsAt} checked={t.startsAt === value} onChange={() => onChange(t.startsAt)} className="sr-only" />
            {clockWords(t.time)}
          </label>
        ))}
      </div>
      {error ? (
        <p id={`${id}-e`} role="alert" className="type-small font-semibold text-status-alert-fg">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
