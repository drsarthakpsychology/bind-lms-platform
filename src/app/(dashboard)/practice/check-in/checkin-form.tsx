"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

const LEVELS = [1, 2, 3, 4, 5];
/** What 1 and 5 mean on each scale, always on screen (a bare number is a guess). */
const ENDS = {
  workload: ["Light", "Very heavy"],
  energy: ["Running on empty", "Plenty left"],
  preparedness: ["Not ready", "Ready"],
} as const;

interface Props {
  weekLabel: string;
  initial?: { workload: number; energy: number; preparedness: number; freeLine?: string };
}

/**
 * Weekly check-in: 30 seconds, non-clinical, aggregate-only for admin.
 * Slider tap for each of workload / energy / preparedness, one free line.
 */
export function CheckinForm({ weekLabel, initial }: Props) {
  const [workload, setWorkload] = React.useState<number | null>(initial?.workload ?? null);
  const [energy, setEnergy] = React.useState<number | null>(initial?.energy ?? null);
  const [preparedness, setPreparedness] = React.useState<number | null>(initial?.preparedness ?? null);
  const [freeLine, setFreeLine] = React.useState(initial?.freeLine ?? "");
  const [busy, setBusy] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // After a save, focus goes to the line that says what happened (saved, or
  // why not). It used to go to the text box, which popped the phone keyboard
  // open right after Save.
  const outcomeRef = React.useRef<HTMLParagraphElement>(null);
  const prevBusyRef = React.useRef(false);
  React.useEffect(() => {
    const wasBusy = prevBusyRef.current;
    prevBusyRef.current = busy;
    if (wasBusy && !busy) outcomeRef.current?.focus();
  }, [busy]);

  const complete = workload !== null && energy !== null && preparedness !== null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !complete) return;
    setBusy(true);
    setError(null);
    haptic("tap");
    try {
      const res = await fetch("/api/practice/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workload, energy, preparedness, freeLine: freeLine.trim() || undefined, weekLabel }),
      });
      if (!res.ok) {
        setError("That did not save. Your answers are still here. Try again.");
        return;
      }
      setSaved(true);
      haptic("success");
    } catch {
      setError("Connection lost. Your answers are still here. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <Row label="Workload" hint="How heavy has the week been?">
        <Slider label="Workload" ends={ENDS.workload} value={workload} onChange={setWorkload} disabled={saved} />
      </Row>
      <Row label="Energy" hint="How much do you have left?">
        <Slider label="Energy" ends={ENDS.energy} value={energy} onChange={setEnergy} disabled={saved} />
      </Row>
      <Row label="Preparedness" hint="Ready for what's next?">
        <Slider label="Preparedness" ends={ENDS.preparedness} value={preparedness} onChange={setPreparedness} disabled={saved} />
      </Row>

      <div>
        <label htmlFor="free-line" className="text-small font-medium">Anything to add? (optional)</label>
        <input
          id="free-line"
          value={freeLine}
          onChange={(e) => setFreeLine(e.target.value)}
          maxLength={500}
          placeholder="One honest line about the week."
          className="mt-1 min-h-11 w-full rounded-md border-2 border-border bg-background px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Who sees this, said before Save (it used to show only afterwards). */}
      <p className="text-caption text-muted-foreground">Faculty see the class trend only, never who said what.</p>
      {error ? (
        <p ref={outcomeRef} tabIndex={-1} className="rounded-md text-small font-semibold text-status-alert-fg outline-none focus-visible:ring-2 focus-visible:ring-ring" role="alert">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p ref={outcomeRef} tabIndex={-1} role="status" className="flex items-center gap-2 rounded-md border-2 border-foreground bg-status-success-bg px-3 py-2.5 text-small font-semibold text-status-success-fg outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Check className="size-4 shrink-0" aria-hidden /> Saved. See you next week.
        </p>
      ) : (
        <button
          type="submit"
          disabled={busy || !complete}
          className="min-h-11 w-full rounded-md border-2 border-border bg-primary px-4 py-2.5 text-small font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px active:hard-shadow-none disabled:opacity-50"
        >
          {busy ? "Saving" : complete ? "Save check-in" : "Answer all three to save"}
        </button>
      )}
    </form>
  );
}

function Row({ label, hint, children }: { label: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border-2 border-border bg-card p-4">
      <p className="text-small font-medium">{label}</p>
      <p className="text-caption text-muted-foreground">{hint}</p>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function Slider({ label, ends, value, onChange, disabled = false }: { label: string; ends: readonly [string, string]; value: number | null; onChange: (n: number) => void; disabled?: boolean }) {
  return (
    <div role="group" aria-label={`${label}: 1 is ${ends[0]}, 5 is ${ends[1]}`}>
      <div className="grid grid-cols-5 gap-2">
        {LEVELS.map((n) => (
          <button
            key={n}
            type="button"
            disabled={disabled}
            onClick={() => { onChange(n); haptic("tap"); }}
            aria-pressed={value === n}
            className={cn(
              "min-h-11 rounded-md border-2 px-1 py-2 text-base tabular-nums transition-transform active:translate-y-px disabled:cursor-default",
              value === n ? "border-foreground bg-primary font-bold text-primary-foreground" : "border-border bg-background font-medium text-muted-foreground",
            )}
          >
            {n}
          </button>
        ))}
      </div>
      <p className="mt-1.5 flex justify-between gap-3 text-caption text-muted-foreground" aria-hidden>
        <span>{ends[0]}</span>
        <span className="text-right">{ends[1]}</span>
      </p>
    </div>
  );
}
