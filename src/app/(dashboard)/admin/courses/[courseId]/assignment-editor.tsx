"use client";

import { Bone } from "@/components/ds/loading";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Trash2, X } from "lucide-react";
import { PendingRing, SavedMark, SaveError, useSaveState } from "@/components/ds/save";
import { deleteAssignment, loadLessonTask, saveLessonTask, type LessonTaskLoaded } from "./assignment-actions";
import { mergeSeen, mergedWords } from "@/lib/ops/merge";
import { TaskBlock } from "./task-block";
import { TASK_KIND_LABELS } from "@/lib/course/task";
import { formatDueIST, type TaskSetup } from "@/lib/course/task-default";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";

/** What the lecture page passes in (kept as before so the page needs no change). */
export type EditableAssignment = {
  id: string;
  title: string;
  instructions: string | null;
  due_at: string | null;
  allow_late: boolean;
  is_published: boolean;
  max_files: number;
  max_file_mb: number;
  accepted_formats: string[];
  submissionCount: number;
};

type Loaded = Omit<LessonTaskLoaded, "setup" | "error"> & { setup: TaskSetup; /** As it was read: what the save is checked against. */ seen: TaskSetup };

/**
 * The lecture page's task card for a Super Admin. It uses the same "Task for
 * students" block as the course page (same kinds, defaults, due time, quiz
 * and lock), read when it opens, so the quiz answers are never in the page.
 * The page shows it only to Super Admins; the actions check again.
 */
export function AssignmentEditor({
  courseId,
  lessonId,
  assignment,
}: {
  courseId: string;
  lessonId: string;
  assignment: EditableAssignment | null;
}) {
  const router = useRouter();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [merged, setMerged] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  // Save task closes the editor at once and shows the new task; a failure opens it again with every edit kept and says why.
  const saveState = useSaveState();
  const saving = saveState.pending;
  const [loading, startLoad] = useTransition();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, startDelete] = useTransition();

  function read() {
    setLoadError(null);
    startLoad(async () => {
      try {
        const r = await loadLessonTask(lessonId);
        if (r.error || !r.setup) setLoadError(r.error ?? "Could not open the task. Try again.");
        else setLoaded({ ...r, setup: r.setup, seen: r.setup });
      } catch {
        setLoadError("Could not open the task. Check your internet and try again.");
      }
    });
  }

  // Read once when the card appears (this chunk only loads for Super Admins).
  useEffect(() => {
    let gone = false;
    loadLessonTask(lessonId)
      .then((r) => {
        if (gone) return;
        if (r.error || !r.setup) setLoadError(r.error ?? "Could not open the task. Try again.");
        else setLoaded({ ...r, setup: r.setup, seen: r.setup });
      })
      .catch(() => {
        if (!gone) setLoadError("Could not open the task. Check your internet and try again.");
      });
    return () => {
      gone = true;
    };
  }, [lessonId]);

  async function save() {
    if (!loaded || saving) return;
    setError(null);
    setNotice(null);
    setMerged(null);
    setSaved(false);
    setEditing(false);
    const setup = loaded.setup;
    const got: { r?: Awaited<ReturnType<typeof saveLessonTask>> } = {};
    const ok = await saveState.run(async () => (got.r = await saveLessonTask(courseId, lessonId, "", setup, loaded.rev)));
    if (!ok) {
      const now = got.r?.now;
      if (now?.setup) {
        const at = { ...now, setup: now.setup, seen: now.setup };
        if (got.r?.changed) {
          const m = mergeSeen(loaded.seen, setup, now.setup);
          setLoaded({ ...at, setup: m.value });
          setMerged(mergedWords(m.both.length ? ["the same parts as you"] : []));
          saveState.reset();
        } else setLoaded({ ...at, setup });
      }
      setEditing(true);
      return;
    }
    setSaved(true);
    setNotice(got.r?.notice ?? null);
    read();
    router.refresh();
  }

  if (loadError && !loaded) {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-2 rounded-md border-2 border-border bg-card p-4 text-small">
        <span className="text-status-alert-fg">{loadError}</span>
        <Button type="button" variant="outline" size="sm" onClick={read} disabled={loading}>
          Try again
        </Button>
      </div>
    );
  }
  if (!loaded) {
    return (
      <div aria-busy="true" aria-label="Opening the task" className="space-y-2 rounded-md border-2 border-border bg-card p-4">
        <Bone className="block h-4 w-40 rounded" />
        <Bone className="block h-12 rounded-md" />
      </div>
    );
  }

  const s = loaded.setup;
  // While a first save runs, the task it sets up already shows.
  const hasTask = Boolean(loaded.exists) || (saving && s.on);
  const count = assignment?.submissionCount ?? 0;

  return (
    <div className="space-y-3 rounded-md border-2 border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h3 className="text-h3 leading-snug [overflow-wrap:anywhere]">{hasTask ? (assignment?.title ?? "Task") : "No task for this lecture"}</h3>
          {hasTask ? (
            <p className="flex flex-wrap items-center gap-2 text-caption text-muted-foreground">
              <Badge variant={loaded.live ? "published" : "draft"}>{`${loaded.live ? "Task live" : "Task hidden"}: ${TASK_KIND_LABELS[s.kind]}`}</Badge>
              {loaded.live && s.dueAt ? <span>Due {formatDueIST(s.dueAt)} India time</span> : null}
              {count > 0 ? <span>{count === 1 ? "One student has sent work." : `${count} students have sent work.`}</span> : null}
            </p>
          ) : null}
        </div>
        {!editing ? (
          <div className="flex shrink-0 items-center gap-1">
            <Button type="button" variant="outline" size="sm" disabled={saving} aria-busy={saving || undefined} onClick={() => { setEditing(true); setSaved(false); setError(null); saveState.reset(); }}>
              <Pencil className="size-3.5" aria-hidden />
              {hasTask ? "Edit task" : "Set up a task"}
              {saveState.status === "slow" ? <PendingRing delayMs={0} /> : null}
            </Button>
            {hasTask && assignment ? (
              <Button type="button" variant="ghost" size="icon-sm" aria-label="Delete task" onClick={() => setDeleteOpen(true)}>
                <Trash2 className="size-4" aria-hidden />
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      {!editing && hasTask && s.instructions ? (
        <div className="whitespace-pre-wrap rounded-md border-2 border-border bg-muted/50 p-3 text-small leading-relaxed">{s.instructions}</div>
      ) : null}

      {editing ? (
        <div className="space-y-3">
          <TaskBlock
            idBase={`page-task-${lessonId}`}
            value={s}
            onChange={(setup) => setLoaded((l) => (l ? { ...l, setup } : l))}
            live={Boolean(loaded.live)}
            exists={hasTask}
            lockedKind={loaded.hasHandIns ? s.kind : null}
            needsDbStep={Boolean(loaded.needsDbStep)}
              lectureOpen={loaded.lectureOpen ?? null}
          />
          <SaveError message={merged} />
          <SaveError message={saveState.error ? `Not saved. Your edits are still here. ${saveState.error}` : null} />
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" onClick={save} disabled={saving}>
              Save task
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => { setEditing(false); setError(null); setMerged(null); read(); }} disabled={saving}>
              <X className="size-3.5" aria-hidden />
              Cancel
            </Button>
          </div>
        </div>
      ) : null}

      {saved ? <SavedMark /> : null}
      {notice ? <p role="status" className="rounded-md bg-status-pending-bg px-3 py-2 text-caption font-semibold text-status-pending-fg">{notice}</p> : null}

      {assignment ? (
        <MobileBottomSheet
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          title="Delete this task?"
          description="This deletes the task and its settings. It cannot be undone. A task with student hand-ins is not deleted: choose No task instead."
          footer={
            <div className="flex flex-col gap-2">
              {error && deleteOpen ? <p role="alert" className="text-caption font-medium text-status-alert-fg">{error}</p> : null}
              <Button
                type="button"
                variant="destructive"
                className="w-full"
                disabled={deleting}
                onClick={() =>
                  !deleting &&
                  startDelete(async () => {
                    setError(null);
                    try {
                      const r = await deleteAssignment(courseId, lessonId, assignment.id);
                      if (r.error) return setError(`Not deleted. ${r.error}`);
                      setDeleteOpen(false);
                      read();
                      router.refresh();
                    } catch {
                      setError("Not deleted. Check your connection and try again.");
                    }
                  })
                }
              >
                {deleting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
                Delete task
              </Button>
              <Button type="button" variant="outline" className="w-full" onClick={() => setDeleteOpen(false)}>
                Cancel
              </Button>
            </div>
          }
        />
      ) : null}
    </div>
  );
}
