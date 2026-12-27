"use client";

import * as React from "react";
import { fromIstInput, istInputValue } from "@/lib/course/task-default";
import { timeWords } from "@/lib/times";
import { cn } from "@/lib/utils";
import { DayPicker } from "../../website/day-picker";

const two = (n: number) => String(n).padStart(2, "0");
const HOURS = Array.from({ length: 24 }, (_, i) => (i + 5) % 24);
const MINUTES = [0, 15, 30, 45];
const word = (h: number, m = 0) => timeWords(`${two(h)}:${two(m)}`);
const cell = "min-h-11 min-w-0 rounded-md type-small type-num outline-none hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring";
const chosen = "bg-foreground font-bold text-background hover:bg-foreground";

/** A day and a time in India, with our own calendar. Gives an ISO time once a day is chosen (7 pm until an hour is pressed). */
export function WhenPicker({ label, value, onChange }: { label: string; value: string | null; onChange: (iso: string | null) => void }) {
  const [today] = React.useState(() => istInputValue(new Date().toISOString()).slice(0, 10));
  const local = istInputValue(value);
  const day = local.slice(0, 10) || null;
  const hour = local ? Number(local.slice(11, 13)) : 19;
  const minute = local ? Number(local.slice(14, 16)) : 0;
  const give = (d: string | null, h: number, m: number) => d && onChange(fromIstInput(`${d}T${two(h)}:${two(m)}`));
  return (
    <div role="group" aria-label={label} className="flex w-full min-w-0 max-w-sm flex-col gap-3">
      <DayPicker label="Day" value={day} from={today} onChange={(d) => give(d, hour, minute)} />
      {day ? (
        <>
          <div role="group" aria-label="Hour" className="grid grid-cols-6 gap-1">
            {HOURS.map((h) => (
              <button key={h} type="button" aria-pressed={h === hour} onClick={() => give(day, h, minute)} className={cn(cell, h === hour && chosen)}>
                {word(h)}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Minutes" className="grid grid-cols-4 gap-1">
            {MINUTES.map((m) => (
              <button key={m} type="button" aria-pressed={m === minute} onClick={() => give(day, hour, m)} className={cn(cell, m === minute && chosen)}>
                {word(hour, m)}
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
