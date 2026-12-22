"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MoreHorizontal } from "lucide-react";
import { toast } from "sonner";

import { useOptimisticSave } from "@/components/admin/optimistic";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { btn } from "../_v2/kit";
import { setCoursePublished, deleteCourse } from "./actions";

/**
 * A course's own actions: publish or set to draft (one tap, shown at once,
 * with Undo on the toast, since it is put back just as easily), and Delete
 * behind a menu, which asks first because it cannot be undone.
 */
export function CourseActions({
  courseId,
  isPublished,
  showOpenBuilder = true,
  showOpen = showOpenBuilder,
}: {
  courseId: string;
  isPublished: boolean;
  /** False when already inside the course (after Delete it goes back to the list). */
  showOpenBuilder?: boolean;
  /** The "Open" link. The course list leaves it out: the course name already opens it. */
  showOpen?: boolean;
}) {
  const router = useRouter();
  const pub = useOptimisticSave(isPublished);
  const [isDeleting, startDelete] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [confirmVisibility, setConfirmVisibility] = useState<boolean | null>(null);

  function setPublished(next: boolean, undo = true) {
    pub.commit(
      next,
      () => setCoursePublished(courseId, next),
      {
        then: (ok) => {
          if (!ok) return;
          toast.success(next ? "Published. Students can see this course." : "Set to draft. Students cannot see this course.", undo ? { duration: 8000, action: { label: "Undo", onClick: () => setPublished(!next, false) } } : undefined);
        },
      },
    );
  }

  function confirmVisibilityChange() {
    const next = confirmVisibility;
    if (next === null) return;
    setConfirmVisibility(null);
    setPublished(next);
  }

  function handleDelete() {
    setError(null);
    startDelete(async () => {
      try {
        const result = await deleteCourse(courseId);
        if (result.error) return setError(result.error);
        setConfirming(false);
        toast.success("Course deleted.");
        if (showOpenBuilder) router.refresh();
        else router.push("/admin/courses");
      } catch {
        setError("Not deleted. Check your internet and try again.");
      }
    });
  }

  return (
    <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
      {showOpen ? (
        <Link href={`/admin/courses/${courseId}`} className={btn.quiet}>
          Open
        </Link>
      ) : null}

      <button type="button" className={pub.shown ? btn.quiet : btn.primary} onClick={() => setConfirmVisibility(!pub.shown)} aria-busy={pub.busy || undefined}>
        {pub.shown ? "Set to draft" : "Publish"}
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" aria-label="More for this course" className={cn(btn.ghost, "px-0")}>
            <MoreHorizontal aria-hidden />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            className="text-status-alert-fg focus:text-status-alert-fg"
            onSelect={() => {
              setError(null);
              setConfirming(true);
            }}
          >
            Delete course
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {pub.error ? (
        <p role="alert" className="w-full text-right type-small text-status-alert-fg">
          {pub.shown ? "Still published." : "Still a draft."} {pub.error}
        </p>
      ) : null}

      <Dialog open={confirmVisibility !== null} onOpenChange={(o) => !o && setConfirmVisibility(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{confirmVisibility ? "Publish this course?" : "Set this course to draft?"}</DialogTitle>
            <DialogDescription>
              {confirmVisibility
                ? "Students can see this course right away. You can set it to draft again later."
                : "Students cannot see this course until you publish it again."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button type="button" className={btn.quiet} onClick={() => setConfirmVisibility(null)}>
              Cancel
            </button>
            <button type="button" className={confirmVisibility ? btn.primary : btn.ink} onClick={confirmVisibilityChange}>
              {confirmVisibility ? "Publish" : "Set to draft"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirming} onOpenChange={(o) => !o && !isDeleting && setConfirming(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this course?</DialogTitle>
            <DialogDescription>Its lectures, videos, handouts and student watch progress are deleted too. This cannot be undone. A course with student hand-ins is not deleted: set it to draft instead.</DialogDescription>
          </DialogHeader>
          {error ? (
            <p role="alert" className="type-small text-status-alert-fg">
              {error}
            </p>
          ) : null}
          <DialogFooter>
            <button type="button" className={btn.quiet} onClick={() => setConfirming(false)} disabled={isDeleting}>
              Keep it
            </button>
            <button type="button" className={btn.danger} onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? "Deleting" : "Delete course"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
