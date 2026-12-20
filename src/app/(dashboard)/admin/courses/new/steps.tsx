import { cn } from "@/lib/utils";

export const NEW_COURSE_STEPS = ["Name the course", "Add the first lecture and its video", "Publish when it is ready"] as const;

/** The three steps of New course, with the one you are on marked. */
export function NewCourseSteps({ at }: { at: 1 | 2 | 3 }) {
  return (
    <ol aria-label="New course steps" className="flex flex-col gap-2 border-y border-[var(--ds-hairline)] py-4 sm:flex-row sm:gap-6" data-testid="new-course-steps">
      {NEW_COURSE_STEPS.map((label, i) => {
        const n = i + 1;
        const now = n === at;
        return (
          <li key={label} aria-current={now ? "step" : undefined} className={cn("flex items-center gap-2 type-small", now ? "font-semibold text-foreground" : "text-muted-foreground")}>
            <span className={cn("inline-flex size-6 shrink-0 items-center justify-center rounded-full border text-xs", now ? "border-foreground bg-primary text-primary-foreground" : n < at ? "border-foreground" : "border-[var(--ds-card-line)]")} aria-hidden>
              {n < at ? "✓" : n}
            </span>
            {label}
          </li>
        );
      })}
    </ol>
  );
}
