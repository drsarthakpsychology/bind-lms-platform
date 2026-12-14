"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { WEEKDAYS_SHORT } from "./format";

/**
 * A month grid over a period. Only the dates in `open` can be tapped (the
 * OPD dates); every other day is greyed. Tapping toggles a date. At `max`
 * marked dates, more taps are refused and `onLimit` is called.
 */

const MONTH_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;

type Cell = { date: string; day: number } | null;

/** The months between two dates, each as weeks of seven cells (Sunday first). */
export function monthsOf(start: string, end: string): { key: string; label: string; weeks: Cell[][] }[] {
  const [sy, sm] = start.split("-").map(Number) as [number, number];
  const [ey, em] = end.split("-").map(Number) as [number, number];
  const out: { key: string; label: string; weeks: Cell[][] }[] = [];
  let y = sy;
  let m = sm;
  for (let guard = 0; (y < ey || (y === ey && m <= em)) && guard < 14; guard++) {
    const first = new Date(Date.UTC(y, m - 1, 1, 12)).getUTCDay();
    const days = new Date(Date.UTC(y, m, 0, 12)).getUTCDate();
    const cells: Cell[] = Array.from({ length: first }, () => null);
    for (let d = 1; d <= days; d++) cells.push({ date: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, day: d });
    while (cells.length % 7) cells.push(null);
    const weeks: Cell[][] = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    out.push({ key: `${y}-${m}`, label: `${MONTH_LONG[m - 1]} ${y}`, weeks });
    m++;
    if (m > 12) {
      m = 1;
      y++;
    }
  }
  return out;
}

export function DateGrid({
  start,
  end,
  open,
  value,
  onChange,
  max,
  onLimit,
  disabled = false,
  label,
}: {
  start: string;
  end: string;
  open: readonly string[];
  value: readonly string[];
  onChange: (next: string[]) => void;
  max: number;
  onLimit?: () => void;
  disabled?: boolean;
  /** The group name for screen readers. */
  label: string;
}) {
  const months = React.useMemo(() => monthsOf(start, end), [start, end]);
  const openSet = React.useMemo(() => new Set(open), [open]);
  const picked = new Set(value);

  function toggle(date: string) {
    if (picked.has(date)) {
      onChange(value.filter((d) => d !== date));
      return;
    }
    if (value.length >= max) {
      onLimit?.();
      return;
    }
    onChange([...value, date].sort());
  }

  return (
    <div role="group" aria-label={label} className="grid min-w-0 grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2">
      {months.map((mo) => (
        <div key={mo.key} className="flex min-w-0 flex-col gap-1.5">
          <p className="type-small font-semibold">{mo.label}</p>
          <table className="w-full max-w-[22rem] table-fixed border-collapse">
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
                    const can = openSet.has(c.date) && c.date >= start && c.date <= end;
                    const on = picked.has(c.date);
                    return (
                      <td key={c.date} className="p-px text-center">
                        {can ? (
                          <button
                            type="button"
                            aria-pressed={on}
                            aria-label={`${c.day} ${mo.label}${on ? ", away" : ""}`}
                            disabled={disabled}
                            onClick={() => toggle(c.date)}
                            className={cn(
                              "ds-press inline-flex h-11 w-full items-center justify-center rounded-md border-[1.5px] type-small font-semibold type-num outline-hidden transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-60",
                              on ? "border-foreground bg-foreground text-background" : "border-[var(--ds-card-line)] hover:border-foreground",
                            )}
                          >
                            {c.day}
                          </button>
                        ) : (
                          <span aria-hidden className="inline-flex h-11 w-full items-center justify-center type-small text-muted-foreground/50 type-num">
                            {c.day}
                          </span>
                        )}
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
  );
}
