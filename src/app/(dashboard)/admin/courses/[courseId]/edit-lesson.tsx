"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Pencil } from "lucide-react";
import { updateLesson } from "./actions";
import { loadLessonTask, type LessonTaskLoaded } from "./assignment-actions";
import { TaskBlock } from "./task-block";
import type { TaskSetup } from "@/lib/course/task-default";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type EditLessonInitial = {
  title: string;
  description: string;
  week: number;
};

type Loaded = Omit<LessonTaskLoaded, "setup" | "error"> & { setup: TaskSetup };

/**
 * Inline lesson editor (title, notes, week, and the "Task for students"
 * block) expanded in place under the lesson row. The video is managed
 * separately (replace on the row); this never touches it. The task is read
 * when the editor opens (Super Admin only), so its quiz answers are never
 * part of the page.
 */
export function EditLesson({
  lessonId,
  courseId,
  initial,
}: {
  lessonId: string;
  courseId: string;
  initial: EditLessonInitial;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [loading, startLoading] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [taskError, setTaskError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const [week, setWeek] = useState(initial.week);
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  function readTask() {
    setTaskError(null);
    startLoading(async () => {
      try {
        const r = await loadLessonTask(lessonId);
        if (r.error || !r.setup) {
          setTaskError(r.error ?? "Could not open the task. Try again.");
          return;
        }
        setLoaded({ ...r, setup: r.setup });
      } catch {
        setTaskError("Could not open the task. Check your internet and try again.");
      }
    });
  }

  function toggle() {
    const next = !open;
    setOpen(next);
    setError(null);
    setSaved(false);
    setNotice(null);
    if (next) readTask();
  }

  function change(setup: TaskSetup) {
    setLoaded((l) => (l ? { ...l, setup } : l));
    setSaved(false);
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (isPending) return;
    setError(null);
    setSaved(false);
    setNotice(null);
    startTransition(async () => {
      try {
        const result = await updateLesson(lessonId, courseId, { title, description, week, task: loaded?.setup ?? null });
        if (result.error) {
          setError(result.error);
          return;
        }
        setSaved(true);
        setNotice(result.notice ?? null);
        if (loaded) {
          setLoaded({ ...loaded, needsDbStep: Boolean(result.needsDbStep) || loaded.needsDbStep });
          readTask(); // fresh due time, live state and lock from the server
        }
        router.refresh();
      } catch {
        setError("Could not save. Try again.");
      }
    });
  }

  return (
    <div className="w-full sm:w-auto">
      <Button type="button" variant="outline" size="sm" onClick={toggle} aria-expanded={open}>
        <Pencil className="size-3.5" aria-hidden />
        {open ? "Close" : "Edit"}
      </Button>

      {open ? (
        <form onSubmit={save} className="mt-3 space-y-4 rounded-md border-2 border-border bg-muted/40 p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_5rem]">
            <div className="space-y-1.5">
              <Label htmlFor={`title-${lessonId}`}>Lesson title</Label>
              <Input
                id={`title-${lessonId}`}
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`week-${lessonId}`}>Week</Label>
              <Input
                id={`week-${lessonId}`}
                type="number"
                min={1}
                value={week}
                onChange={(e) => setWeek(Number(e.target.value) || 1)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`desc-${lessonId}`}>Lesson notes (optional)</Label>
            <Textarea
              id={`desc-${lessonId}`}
              rows={2}
              placeholder="Shown to students under the video."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {loaded ? (
            <TaskBlock
              idBase={`task-${lessonId}`}
              value={loaded.setup}
              onChange={change}
              live={Boolean(loaded.live)}
              exists={Boolean(loaded.exists)}
              lockedKind={loaded.hasHandIns ? loaded.setup.kind : null}
              needsDbStep={Boolean(loaded.needsDbStep)}
              lectureOpen={loaded.lectureOpen ?? null}
            />
          ) : taskError ? (
            <div role="alert" className="flex flex-wrap items-center gap-2 rounded-md border-2 border-border bg-card p-3 text-small">
              <span className="text-status-alert-fg">{taskError}</span>
              <Button type="button" variant="outline" size="sm" onClick={readTask} disabled={loading}>
                Try again
              </Button>
            </div>
          ) : (
            <div aria-busy="true" aria-label="Opening the task" className="space-y-2 rounded-md border-2 border-border bg-card p-4">
              <div className="h-4 w-36 animate-pulse rounded bg-muted motion-reduce:animate-none" />
              <div className="grid gap-2 sm:grid-cols-2">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-14 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
                ))}
              </div>
            </div>
          )}

          {error ? (
            <p role="alert" className="text-small text-status-alert-fg">
              {error}
            </p>
          ) : null}
          {notice ? (
            <p role="status" className="rounded-md bg-status-pending-bg px-3 py-2 text-caption font-semibold text-status-pending-fg">
              {notice}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" size="sm" disabled={isPending || saved || (!loaded && !taskError)}>
              {isPending ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
              {isPending ? "Saving…" : saved ? "Saved" : "Save changes"}
            </Button>
            {saved ? (
              <span className="flex items-center gap-1.5 text-caption text-status-success-fg">
                <CheckCircle2 className="size-3.5" aria-hidden />
                Saved.
              </span>
            ) : null}
          </div>
        </form>
      ) : null}
    </div>
  );
}
