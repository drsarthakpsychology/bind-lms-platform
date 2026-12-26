"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { btn } from "../../_v2/kit";
import { watchedLine } from "@/lib/admin/watched-line";
import { deleteLesson, lessonWatchers } from "./actions";

/**
 * Delete a lecture. This is the one place in the lecture list that asks
 * first: the video, handouts, task and watch progress go with it and cannot
 * be brought back. It says how many students have watched it, and Delete
 * waits until that number is on the screen.
 */
export function DeleteLessonDialog({ lessonId, courseId, title, onClose }: { lessonId: string; courseId: string; title: string; onClose: () => void }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // undefined: still counting. null: could not count.
  const [watched, setWatched] = useState<number | null | undefined>(undefined);
  const [round, setRound] = useState(0);
  useEffect(() => {
    let live = true;
    lessonWatchers(lessonId)
      .catch(() => null)
      .then((n) => {
        if (live) setWatched(n);
      });
    return () => {
      live = false;
    };
  }, [lessonId, round]);

  function handleDelete() {
    if (typeof watched !== "number") return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await deleteLesson(lessonId, courseId, watched);
        // Somebody watched it since: the new number is shown, and he decides again.
        if (typeof result.watched === "number") return setWatched(result.watched);
        if (result.error) return setError(result.error);
        onClose();
        router.refresh();
      } catch {
        setError("Not deleted. Check your internet and try again.");
      }
    });
  }

  return (
    <Dialog open onOpenChange={(o) => !o && !isPending && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete this lecture?</DialogTitle>
          <DialogDescription className="[overflow-wrap:anywhere]">
            {title}. Its video, handouts, task and student watch progress are deleted too. This cannot be undone. A lecture with student hand-ins is not deleted: set it to Hidden instead.
          </DialogDescription>
        </DialogHeader>
        <p aria-live="polite" className="type-small font-semibold">
          {watched === undefined ? "Checking who has watched it" : watched === null ? "Could not check who has watched it, so it cannot be deleted yet." : watchedLine(watched)}
        </p>
        {error ? (
          <p role="alert" className="type-small text-status-alert-fg">
            {error}
          </p>
        ) : null}
        <DialogFooter>
          <button type="button" className={btn.quiet} onClick={onClose} disabled={isPending}>
            Keep it
          </button>
          {watched === null ? (
            <button
              type="button"
              className={btn.quiet}
              onClick={() => {
                setWatched(undefined);
                setRound((n) => n + 1);
              }}
            >
              Try again
            </button>
          ) : (
            <button type="button" className={btn.danger} onClick={handleDelete} disabled={isPending || watched === undefined}>
              {isPending ? "Deleting" : "Delete lecture"}
            </button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
