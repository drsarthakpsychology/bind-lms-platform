"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { SaveError, SavedMark, useSaveState } from "@/components/ds/save";
import { setLessonStatus } from "./actions";

export type LessonStatus = "hidden" | "live" | "unlocked";

const OPTIONS: { value: LessonStatus; label: string }[] = [
  { value: "hidden", label: "Hidden" },
  { value: "live", label: "Yet to be live" },
  { value: "unlocked", label: "Unlocked" },
];

/**
 * Three-way go-live control for a lesson row. Plain words, one tap to move a
 * lesson between hidden / locked-but-visible / fully open.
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
  // The tapped choice lights up at once; it falls back by itself if the save fails.
  const [shown, show] = useOptimistic(saved);

  function choose(next: LessonStatus) {
    if (next === shown || isPending) return;
    startTransition(async () => {
      show(next);
      const ok = await save.run(() => setLessonStatus(lessonId, courseId, next));
      if (ok) {
        startTransition(() => setSaved(next));
        router.refresh();
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        role="group"
        aria-label="Lesson status"
        className="inline-flex overflow-hidden rounded-md border-2 border-border"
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
                "duration-fast h-8 px-2.5 text-xs font-medium transition-colors ease-snappy",
                "border-r-2 border-border last:border-r-0 focus-visible:relative focus-visible:z-10 focus-visible:ring-[3px] focus-visible:ring-ring/60 disabled:pointer-events-none disabled:opacity-50",
                active
                  ? "bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {save.status === "saved" ? <SavedMark /> : null}
      <SaveError message={save.error} />
    </div>
  );
}
