"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { btn } from "../../_v2/kit";
import { deleteLesson } from "./actions";

/**
 * Delete a lecture. This is the one place in the lecture list that asks
 * first: the video, handouts, task and watch progress go with it and cannot
 * be brought back.
 */
export function DeleteLessonDialog({ lessonId, courseId, title, onClose }: { lessonId: string; courseId: string; title: string; onClose: () => void }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleDelete() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await deleteLesson(lessonId, courseId);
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
        {error ? (
          <p role="alert" className="type-small text-status-alert-fg">
            {error}
          </p>
        ) : null}
        <DialogFooter>
          <button type="button" className={btn.quiet} onClick={onClose} disabled={isPending}>
            Keep it
          </button>
          <button type="button" className={btn.danger} onClick={handleDelete} disabled={isPending}>
            {isPending ? "Deleting" : "Delete lecture"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
