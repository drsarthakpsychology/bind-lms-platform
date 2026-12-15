"use client";

import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp } from "lucide-react";
import { moveLesson } from "./actions";
import { cn } from "@/lib/utils";
import { PendingRing, SaveError, useSaveState } from "@/components/ds/save";

/**
 * Swap a lesson one slot up/down in its course (reorders the student path).
 * Disabled at the edges of the course's order. The arrow answers on the tap
 * (pressed, and a quiet ring if the wait runs long); a second tap while it
 * moves sends nothing; a failure is said beside it.
 */
export function MoveLessonButton({
  lessonId,
  courseId,
  direction,
  disabled,
  label,
}: {
  lessonId: string;
  courseId: string;
  direction: "up" | "down";
  disabled: boolean;
  label: string;
}) {
  const router = useRouter();
  const save = useSaveState();

  async function move() {
    if (disabled || save.pending) return;
    if (await save.run(() => moveLesson(lessonId, courseId, direction))) router.refresh();
  }

  const Icon = direction === "up" ? ChevronUp : ChevronDown;

  return (
    <>
      <button
        type="button"
        onClick={move}
        disabled={disabled}
        aria-busy={save.pending || undefined}
        aria-label={label}
        title={label}
        className={cn(
          "relative inline-flex size-8 items-center justify-center rounded-md border-2 border-border bg-background text-muted-foreground",
          "transition-transform duration-fast ease-snappy hover:bg-accent hover:text-accent-foreground active:translate-y-px",
          "focus-visible:ring-[3px] focus-visible:ring-ring/60 disabled:pointer-events-none disabled:opacity-40",
          save.pending && "translate-y-px bg-accent text-accent-foreground",
        )}
      >
        {save.status === "slow" ? <PendingRing delayMs={0} /> : <Icon className="size-4" aria-hidden />}
      </button>
      <SaveError message={save.error ? `Not moved. ${save.error}` : null} />
    </>
  );
}
