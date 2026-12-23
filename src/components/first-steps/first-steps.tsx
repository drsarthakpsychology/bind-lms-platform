import { cn } from "@/lib/utils";

/** The first sign-in, in order. Each covers the page until it is done; this one line says where the student is in all of them. */
export const FIRST_STEPS = ["Your details", "Your photo", "Your OPD days"] as const;

/** "1 of 3. Your details, Your photo, Your OPD days". `opd` false: a student with no OPD has only the first two. */
export function FirstSteps({ now, opd = true }: { now: 1 | 2 | 3; opd?: boolean }) {
  const steps = opd ? FIRST_STEPS : FIRST_STEPS.slice(0, 2);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p className="type-small font-semibold type-num">
        {now} of {steps.length}
      </p>
      <ol aria-label="Before you start" className="grid min-w-0 gap-2" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((s, i) => (
          <li key={s} aria-current={i + 1 === now ? "step" : undefined} className="flex min-w-0 flex-col gap-1">
            <span aria-hidden className={cn("h-1.5 rounded-full", i + 1 <= now ? "bg-[var(--link)]" : "bg-[var(--ds-hairline)]")} />
            <span className={cn("type-caption [overflow-wrap:anywhere]", i + 1 === now ? "font-bold" : "text-muted-foreground")}>
              {s}
              {i + 1 < now ? <span className="sr-only">, done</span> : null}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
