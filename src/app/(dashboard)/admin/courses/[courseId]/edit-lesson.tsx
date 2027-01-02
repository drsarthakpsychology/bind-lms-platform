"use client";

import { Bone } from "@/components/ds/loading";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PendingRing, SavedMark, SaveError, useSaveState } from "@/components/ds/save";
import { updateLesson } from "./actions";
import { loadLessonTask, type LessonTaskLoaded } from "./assignment-actions";
import { TaskBlock } from "./task-block";
import type { TaskSetup } from "@/lib/course/task-default";

import { mergeSeen, mergedWords } from "@/lib/ops/merge";
import { cn } from "@/lib/utils";
import { Field, btn, control } from "../../_v2/kit";
import { OpensByItself } from "./opens-by-itself";
import { VideoUpload } from "./video-upload";

export type EditLessonInitial = {
  title: string;
  description: string;
  week: number;
};

type Loaded = Omit<LessonTaskLoaded, "setup" | "error"> & { setup: TaskSetup; /** As it was read: what the save is checked against. */ seen: TaskSetup };

const WORD: Record<keyof EditLessonInitial, string> = { title: "title", description: "notes", week: "week" };

/**
 * One lecture's editor, opened under its row: the title, week and notes, the
 * video, and the "Task for students" block, with one Save. The video saves by
 * itself when its upload finishes. The task is read when the editor opens
 * (Super Admin only), so its quiz answers are never part of the page.
 */
export function LectureEditor({
  lessonId,
  courseId,
  initial,
  hasVideo,
  opensAt = null,
  onClose,
}: {
  lessonId: string;
  courseId: string;
  initial: EditLessonInitial;
  hasVideo: boolean;
  /** It opens by itself at this time. */
  opensAt?: string | null;
  onClose: () => void;
}) {
  const router = useRouter();
  // Save answers on the tap: the label stays, a quiet ring only if the wait runs long, then Saved; a failure keeps every edit and says why.
  const saving = useSaveState();
  const isPending = saving.pending;
  const [loading, startLoading] = useTransition();
  const [taskError, setTaskError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const [week, setWeek] = useState(initial.week);
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  // The words as they stood when the editor opened: they go along with the save.
  const [seen, setSeen] = useState(initial);
  const [merged, setMerged] = useState<string | null>(null);
  // The week on the row can change by a drag while this editor is open: follow it unless the admin typed one here.
  const [seenWeek, setSeenWeek] = useState(initial.week);
  if (seenWeek !== initial.week) {
    setSeenWeek(initial.week);
    setSeen((s) => ({ ...s, week: initial.week }));
    if (week === seenWeek) setWeek(initial.week);
  }

  function readTask() {
    startLoading(async () => {
      try {
        const r = await loadLessonTask(lessonId);
        if (r.error || !r.setup) {
          setTaskError(r.error === "Not authorized." ? "Only a Super Admin can open the task." : r.error ?? "The task did not open.");
          return;
        }
        setTaskError(null);
        setLoaded({ ...r, setup: r.setup, seen: r.setup });
      } catch {
        setTaskError("The task did not open. Check your internet.");
      }
    });
  }
  // Read the task once, when the editor first shows.
  const readOnce = useRef(readTask);
  useEffect(() => {
    readOnce.current();
  }, []);

  const edited = () => setSaved(false);
  function change(setup: TaskSetup) {
    setLoaded((l) => (l ? { ...l, setup } : l));
    edited();
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (isPending) return;
    setSaved(false);
    setNotice(null);
    setMerged(null);
    const mine = { title, description, week };
    const got: { r?: Awaited<ReturnType<typeof updateLesson>> } = {};
    const ok = await saving.run(async () => (got.r = await updateLesson(lessonId, courseId, { title, description, week, task: loaded?.setup ?? null, seen: { ...seen, taskRev: loaded?.rev } })));
    const done = got.r;
    if (!ok || !done) {
      // Somebody else saved in between, or only a part was saved: the next Save starts from what stands there now.
      const now = done?.now ? { title: done.now.title, description: done.now.description ?? "", week: done.now.week ?? week } : null;
      const task = done?.task?.setup ? { ...done.task, setup: done.task.setup, seen: done.task.setup } : null;
      if (now) setSeen(now);
      if (done?.changed) {
        const words = now ? mergeSeen(seen, mine, now) : null;
        const block = task && loaded ? mergeSeen(loaded.seen, loaded.setup, task.setup) : null;
        if (words) {
          setTitle(words.value.title);
          setDescription(words.value.description);
          setWeek(words.value.week);
        }
        if (task && block) setLoaded({ ...task, setup: block.value });
        setMerged(mergedWords([...(words?.both ?? []).map((k) => WORD[k]), ...(block?.both.length ? ["the task"] : [])]));
        saving.reset();
      } else if (task) setLoaded((l) => (l ? { ...task, setup: l.setup } : l));
      return;
    }
    setSeen(mine);
    setSaved(true);
    setNotice(done.notice ?? null);
    if (loaded) {
      setLoaded({ ...loaded, needsDbStep: Boolean(done.needsDbStep) || loaded.needsDbStep });
      readTask(); // fresh due time, live state and lock from the server
    }
    router.refresh();
  }

  return (
    <form onSubmit={save} aria-label={`Edit ${initial.title}`} className="flex min-w-0 max-w-3xl flex-col gap-5">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_5.5rem] gap-3">
        <Field label="Title">
          <input type="text" required value={title} onChange={(e) => { setTitle(e.target.value); edited(); }} className={control} />
        </Field>
        <Field label="Week">
          <input type="number" min={1} inputMode="numeric" value={week} onChange={(e) => { setWeek(Number(e.target.value) || 1); edited(); }} className={control} />
        </Field>
      </div>

      <Field label="Notes under the video" hint="Students see this. Leave it empty for none.">
        <textarea rows={2} value={description} onChange={(e) => { setDescription(e.target.value); edited(); }} className={cn(control, "h-auto min-h-20 py-2 lg:pointer-fine:h-auto")} />
      </Field>

      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="type-small font-semibold">Video</span>
        <VideoUpload lessonId={lessonId} courseId={courseId} hasVideo={hasVideo} />
      </div>

      {hasVideo ? <OpensByItself lessonId={lessonId} courseId={courseId} opensAt={opensAt} /> : null}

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
        <div role="alert" className="flex min-w-0 flex-wrap items-center gap-2 type-small">
          <span className="text-status-alert-fg">{taskError} The title, week and notes can still be saved.</span>
          <button type="button" className={btn.quiet} onClick={readTask} disabled={loading}>
            Open the task again
          </button>
        </div>
      ) : (
        <div aria-busy="true" aria-label="Opening the task" className="space-y-2">
          <Bone className="block h-4 w-36 rounded" />
          <div className="grid gap-2 sm:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <Bone key={i} className="block h-14 rounded-md" />
            ))}
          </div>
        </div>
      )}

      <SaveError message={merged} />
      <SaveError message={saving.error ? `Not saved. Your edits are still here. ${saving.error}` : null} />
      {notice ? (
        <p role="status" className="rounded-md bg-status-pending-bg px-3 py-2 type-small font-semibold text-status-pending-fg">
          {notice}
        </p>
      ) : null}

      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <button type="submit" className={cn(btn.primary, "relative")} aria-busy={isPending || undefined} disabled={saved || (!loaded && !taskError)}>
          Save
          {saving.status === "slow" ? <PendingRing delayMs={0} className="absolute top-1/2 right-1 -translate-y-1/2" /> : null}
        </button>
        <button type="button" className={btn.quiet} onClick={onClose}>
          Close
        </button>
        {saved ? <SavedMark /> : null}
      </div>
    </form>
  );
}
