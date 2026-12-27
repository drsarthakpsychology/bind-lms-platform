"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { SaveError, SavedMark, useSaveState } from "@/components/ds/save";
import { setLessonStatus } from "./actions";

export type LessonStatus = "hidden" | "live" | "unlocked";

const OPTIONS: { value: LessonStatus; label: string }[] = [
  { value: "hidden", label: "Hidden" },
  { value: "live", label: "Coming soon" },
  { value: "unlocked", label: "Open" },
];

/**
 * Three-way go-live control for a lecture row. Plain words, one tap to move a
 * lecture between hidden / locked-but-visible / fully open. The other two
 * choices stay beside it, so a slip is one tap to put back.
 */
export function LessonStatusToggle({
  lessonId,
  courseId,
  status,
}: {
  lessonId: string;
  courseId: string;
  status: LessonStatus;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const save = useSaveState();
  // What the server has: the prop, or the last choice it accepted until the refreshed page arrives.
  const [saved, setSaved] = useState(status);
  const [seen, setSeen] = useState(status);
  if (seen !== status) {
    setSeen(status);
    setSaved(status);
  }
  // It cannot open yet: said beside the buttons until the next choice.
  const [waits, setWaits] = useState<string | null>(null);
  // The tapped choice lights up at once; it falls back by itself if the save fails.
  const [shown, show] = useOptimistic(saved);

  function choose(next: LessonStatus) {
    if (next === shown || isPending) return;
    startTransition(async () => {
      show(next);
      let wait: string | undefined;
      const ok = await save.run(async () => {
        const r = await setLessonStatus(lessonId, courseId, next);
        wait = r.waits;
        return r;
      });
      if (ok) {
        startTransition(() => {
          setWaits(wait ?? null);
          if (!wait) setSaved(next);
        });
        router.refresh();
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        role="group"
        aria-label="Who can see this lecture"
        className="inline-flex overflow-hidden rounded-md border border-[var(--ds-card-line)]"
      >
        {OPTIONS.map((option) => {
          const active = option.value === shown;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              aria-busy={(isPending && active) || undefined}
              onClick={() => choose(option.value)}
              className={cn(
                "h-11 px-3 type-caption font-semibold whitespace-nowrap outline-none transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] lg:pointer-fine:h-9 lg:px-2.5",
                "border-r border-[var(--ds-card-line)] last:border-r-0 focus-visible:relative focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring",
                active ? "bg-foreground text-background" : "bg-background text-muted-foreground hover:bg-[var(--ds-tint)] hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {save.status === "saved" && !waits ? <SavedMark /> : null}
      {waits ? (
        <p role="status" className="min-w-0 basis-full type-caption text-muted-foreground">
          {waits}
        </p>
      ) : null}
      <SaveError message={save.error} />
    </div>
  );
}
