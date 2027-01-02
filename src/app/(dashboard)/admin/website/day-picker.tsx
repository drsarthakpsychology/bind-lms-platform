"use client";

import * as React from "react";
import { siteDay } from "@/lib/app-api/contract-site";
import { cn } from "@/lib/utils";
import { btn } from "../_v2/kit";

const HEAD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const two = (n: number) => String(n).padStart(2, "0");

/** One month of days, Monday first. A day before `from` or after `to` cannot be pressed. */
export function DayPicker({ label, value, from, to, onChange, className }: { className?: string;  label: string; value: string | null; from: string; /** The last day, for a day that is over: it opens on this month. */ to?: string; onChange: (day: string) => void }) {
  const [month, setMonth] = React.useState((value && value > from ? value : (to ?? from)).slice(0, 7));
  const [y, m] = month.split("-").map(Number) as [number, number];
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const move = (by: number) => {
    const d = new Date(Date.UTC(y, m - 1 + by, 1));
    setMonth(`${d.getUTCFullYear()}-${two(d.getUTCMonth() + 1)}`);
  };
  return (
    <div role="group" aria-label={label} className={cn("flex w-full min-w-0 max-w-sm flex-col gap-2", className)}>
      <span className="flex items-center justify-between gap-2">
        <button type="button" className={btn.ghost} aria-label="Month before" disabled={month <= from.slice(0, 7)} onClick={() => move(-1)}>
          ‹
        </button>
        <span aria-live="polite" className="type-small font-semibold">{siteDay(`${month}-01`).slice(2)}</span>
        <button type="button" className={btn.ghost} aria-label="Next month" disabled={Boolean(to && month >= to.slice(0, 7))} onClick={() => move(1)}>
          ›
        </button>
      </span>
      <div className="grid grid-cols-7 gap-1">
        {HEAD.map((h) => (
          <span key={h} aria-hidden className="text-center type-caption text-muted-foreground">
            {h}
          </span>
        ))}
        {Array.from({ length: days }, (_, i) => {
          const day = `${month}-${two(i + 1)}`;
          const on = day === value;
          return (
            <button
              key={day}
              type="button"
              aria-label={siteDay(day)}
              aria-pressed={on}
              disabled={day < from || Boolean(to && day > to)}
              onClick={() => onChange(day)}
              style={i ? undefined : { gridColumnStart: lead + 1 }}
              className={cn("min-h-11 min-w-0 rounded-md type-small type-num outline-none hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-35", on && "bg-foreground font-bold text-background hover:bg-foreground")}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
