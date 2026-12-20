"use client";

import * as React from "react";

import { localDate } from "@/lib/clinic/time";
import { cn } from "@/lib/utils";
import { WEEKDAYS_SHORT, dayShort } from "./format";
import { monthsOf } from "./date-grid";

/**
 * My whole OPD schedule once it is published (owner, 20 Dec 2026): every OPD
 * day in a small month calendar, then the same days as a list. Days already
 * done are marked. Read only.
 */

export type ScheduleDay = { date: string; batch: "morning" | "evening"; done: boolean };

const BATCH = { morning: "Morning", evening: "Evening" } as const;

export function OpdScheduleCalendar({ days, today: given }: { days: readonly ScheduleDay[]; /** India date; defaults to today. */ today?: string }) {
  const [now] = React.useState(() => localDate(Date.now()));
  const today = given ?? now;
  if (!days.length) return null;
  const sorted = [...days].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const byDate = new Map(sorted.map((d) => [d.date, d]));
  const months = monthsOf(sorted[0]!.date, sorted[sorted.length - 1]!.date);
  return (
    <section aria-labelledby="opd-whole-t" className="flex min-w-0 flex-col gap-4">
      <h2 id="opd-whole-t" className="type-h3">
        All your OPD days
      </h2>
      <div className="grid min-w-0 grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2">
        {months.map((mo) => (
          <div key={mo.key} className="flex min-w-0 flex-col gap-1.5">
            <p className="type-small font-semibold">{mo.label}</p>
            <table className="w-full max-w-[22rem] table-fixed border-collapse" aria-label={mo.label}>
              <thead>
                <tr>
                  {WEEKDAYS_SHORT.map((w) => (
                    <th key={w} scope="col" className="pb-1 text-center type-caption font-medium text-muted-foreground">
                      <abbr title={w} className="no-underline">
                        {w.slice(0, 2)}
                      </abbr>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {mo.weeks.map((wk, i) => (
                  <tr key={i}>
                    {wk.map((c, j) => {
                      if (!c) return <td key={j} />;
                      const d = byDate.get(c.date);
                      return (
                        <td key={c.date} className="p-px text-center">
                          <span
                            aria-label={d ? `${dayShort(c.date)}, ${BATCH[d.batch].toLowerCase()}${d.done ? ", done" : ""}` : undefined}
                            aria-hidden={d ? undefined : true}
                            className={cn(
                              "inline-flex h-9 w-full items-center justify-center rounded-md type-small type-num",
                              d ? (d.done || d.date < today ? "border-[1.5px] border-foreground font-semibold text-muted-foreground" : "bg-foreground font-semibold text-background") : "text-muted-foreground/50",
                              c.date === today && "ring-2 ring-ring",
                            )}
                          >
                            {c.day}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
      <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
        {sorted.map((d) => (
          <li key={`${d.date}-${d.batch}`} className="flex min-h-11 min-w-0 items-center justify-between gap-3 py-2 type-small">
            <span className="font-semibold">{dayShort(d.date)}</span>
            <span className="text-muted-foreground">
              {BATCH[d.batch]}
              {d.done ? ", done" : d.date < today ? ", over" : ""}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
