"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setAssignmentPublished } from "./actions";
import { cn } from "@/lib/utils";

/**
 * The task's visibility to students, as a tag + one-tap toggle (Super Admin).
 * A task can never exist without the admin seeing whether it is live and
 * being able to flip it. Hiding keeps every hand-in.
 */
export function AssignmentToggle({
  lessonId,
  courseId,
  published,
  kindLabel,
}: {
  lessonId: string;
  courseId: string;
  published: boolean;
  /** "LinkedIn post", "Quiz", ... */
  kindLabel?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  // Answer the tap at once; the server confirms (or the tag flips back with a reason).
  const [shown, setShown] = useState(published);
  const [seen, setSeen] = useState(published);
  if (seen !== published) {
    setSeen(published);
    setShown(published);
  }

  function flip() {
    if (isPending) return;
    setError(null);
    const next = !shown;
    setShown(next);
    startTransition(async () => {
      try {
        const result = await setAssignmentPublished(lessonId, courseId, next);
        if (result.error) {
          setShown(!next);
          setError(`${next ? "Still hidden" : "Still live"}. ${result.error}`);
          // Some errors come after the change was saved (the due time failed): show the real state.
          router.refresh();
        } else router.refresh();
      } catch {
        setShown(!next);
        setError(`${next ? "Still hidden" : "Still live"}. Check your connection and try again.`);
      }
    });
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={flip}
        disabled={isPending}
        aria-pressed={shown}
        aria-label={shown ? `Task live${kindLabel ? `, ${kindLabel}` : ""}. Tap to hide it from students.` : `Task hidden${kindLabel ? `, ${kindLabel}` : ""}. Tap to show it to students.`}
        title={shown ? "Students can see this task. Tap to hide." : "Hidden from students. Tap to show."}
        className={cn(
          "inline-flex min-h-11 items-center gap-1.5 rounded type-small outline-none transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] hover:text-link focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none lg:pointer-fine:min-h-0",
          !shown && "text-muted-foreground",
        )}
      >
        <span aria-hidden className={cn("size-2 shrink-0 rounded-full", shown ? "bg-status-ok" : "bg-foreground/25")} />
        <span className="underline decoration-dotted underline-offset-4">{shown ? (kindLabel ? `Task live: ${kindLabel}` : "Task live") : kindLabel ? `Task hidden: ${kindLabel}` : "Task hidden"}</span>
      </button>
      {error ? (
        <span role="alert" className="type-caption text-status-alert-fg">
          {error}
        </span>
      ) : null}
    </span>
  );
}
