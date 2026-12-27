"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CircleAlert, Upload } from "lucide-react";
import { createLessonWithVideo, setLessonStatus, type CreateLessonState } from "./actions";
import { useVideoUploader } from "./upload-client";
import { UnfinishedUploads, UploadProgress, VIDEO_ACCEPT, lectureUploadDeps } from "./video-upload";
import { BUILT_IN_TASK_DEFAULT, DB_STEP_LINE, formatDueIST, setupFromDefault, type TaskDefault, type TaskSetup } from "@/lib/course/task-default";
import { WhenPicker } from "./when-picker";
import { TaskBlock } from "./task-block";
import { defaultSummary } from "./task-default-summary";
import { ALL_COHORTS } from "@/lib/cohorts/rules";
import { cn } from "@/lib/utils";

import { Field, btn, control } from "../../_v2/kit";

const initialState: CreateLessonState = { error: null, notice: null };

/** The compact summary choices for the task block, before the admin customises. */
const TASK_MODES = [
  { value: "default", label: "Use course default task" },
  { value: "none", label: "No task" },
  { value: "custom", label: "Customise task" },
] as const;

/** When students can watch the new lecture. */
const OPENS = [
  { value: "soon", label: "Coming soon", hint: "Students see the name with a lock. You open it later." },
  { value: "now", label: "When it is ready", hint: "The video is prepared for some hours, then it opens by itself." },
  { value: "at", label: "At a day and time", hint: "It stays hidden and opens by itself, once the video is ready." },
  { value: "hidden", label: "Not yet", hint: "Students do not see it until you open it." },
] as const;
type Opens = (typeof OPENS)[number]["value"];

export function LessonForm({
  courseId,
  nextOrderIndex,
  defaultWeek = 1,
  cohorts = [],
  initialCohort = null,
  taskDefault = BUILT_IN_TASK_DEFAULT,
}: {
  courseId: string;
  nextOrderIndex: number;
  defaultWeek?: number;
  /** This course's running cohorts. Empty = nothing to pick (old rules). */
  cohorts?: { id: string; name: string }[];
  /** Pre-picked cohort (the only one, or ?cohort= in the link). */
  initialCohort?: string | null;
  /** What the "Task for students" block starts from (the course page's Default task). */
  taskDefault?: TaskDefault;
}) {
  const boundAction = createLessonWithVideo.bind(null, courseId);
  const [state, formAction, pending] = useActionState(boundAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const wasPending = useRef(false);

  // Upload: picking a new file stops the earlier one; Cancel, Try again and a
  // leave-page warning live in the uploader (upload-client.ts).
  const uploader = useVideoUploader(lectureUploadDeps(courseId), undefined, courseId);
  const upload = uploader.state;
  const resetUpload = uploader.reset;
  const uploadStatus = upload.phase;
  const videoPath = upload.phase === "done" ? upload.key : null;
  const fileName = upload.phase === "idle" ? null : upload.fileName;
  const [task, setTask] = useState<TaskSetup>(() => setupFromDefault(taskDefault));
  const [taskMode, setTaskMode] = useState<"default" | "none" | "custom">("default");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [week, setWeek] = useState<number>(defaultWeek);
  const [shareWith, setShareWith] = useState<string>(initialCohort ?? "");
  const [opens, setOpens] = useState<Opens>("soon");
  const [opensAt, setOpensAt] = useState<string | null>(null);
  const needsCohort = cohorts.length > 0;

  // The task keeps its shape whichever summary option is picked, so the JSON
  // sent to the server never changes: "default" resets to the course default,
  // "none" just turns it off, and "custom" keeps whatever the builder holds.
  function chooseTaskMode(m: "default" | "none" | "custom") {
    setTaskMode(m);
    if (m === "default") setTask(setupFromDefault(taskDefault));
    else if (m === "none") setTask((t) => ({ ...t, on: false }));
  }

  useEffect(() => {
    if (wasPending.current && !pending && !state.error) {
      formRef.current?.reset();
      resetUpload();
      setTask(setupFromDefault(taskDefault));
      setTaskMode("default");
      setTitle("");
      setDescription("");
      setWeek(defaultWeek);
      setShareWith(initialCohort ?? "");
      setOpens("soon");
      setOpensAt(null);
    }
    wasPending.current = pending;
  }, [pending, state.error, defaultWeek, initialCohort, resetUpload, taskDefault]);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // the same file can be picked again later
    if (!file) return;
    void uploader.start(file);
  }

  const canSubmit = uploadStatus === "done" && !pending && (!needsCohort || Boolean(shareWith)) && (opens !== "at" || Boolean(opensAt));
  const shareName = shareWith === ALL_COHORTS ? "all batches" : cohorts.find((c) => c.id === shareWith)?.name;

  const choices = [...cohorts.map((c) => ({ value: c.id, label: c.name, hint: `Only ${c.name} can watch it.` })), ...(cohorts.length > 1 ? [{ value: ALL_COHORTS, label: "All batches", hint: "Every running batch can watch it." }] : [])];
  const missing = uploadStatus !== "done" ? "Choose the video first. The button wakes up when it has uploaded." : needsCohort && !shareWith ? "Pick who this recording is for." : opens === "at" && !opensAt ? "Pick the day and time it opens." : null;

  return (
    <form ref={formRef} action={formAction} className="flex min-w-0 flex-col gap-5">
      <input type="hidden" name="videoPath" value={videoPath ?? ""} />
      {/* A new lecture goes to the end of the course; drag it or use Move to afterwards. */}
      <input type="hidden" name="orderIndex" value={nextOrderIndex} />

      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="type-small font-semibold">Video</span>
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <label className={cn(fileName ? btn.quiet : btn.ink, "cursor-pointer focus-within:ring-2 focus-within:ring-ring")}>
            <Upload aria-hidden />
            {fileName ? "Choose a different file" : "Upload a video file"}
            <input type="file" accept={VIDEO_ACCEPT} className="sr-only" onChange={handleFile} />
          </label>
          {fileName ? <span className="min-w-0 type-small text-muted-foreground [overflow-wrap:anywhere]">{fileName}</span> : <span className="type-small text-muted-foreground">MP4 or MOV. It uploads while you fill in the rest.</span>}
        </div>
        {uploadStatus === "idle" ? <UnfinishedUploads list={uploader.unfinished ?? []} onDrop={uploader.drop} /> : null}
        <UploadProgress state={upload} onCancel={uploader.cancel} onRetry={uploader.retry} onPause={uploader.pause} note={uploader.note} />
      </div>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_5.5rem] gap-3">
        <Field label="Title">
          <input id="title" name="title" type="text" required placeholder="Psychiatric interviewing basics" value={title} onChange={(e) => setTitle(e.target.value)} className={control} />
        </Field>
        <Field label="Week">
          <input id="week" name="week" type="number" min={1} inputMode="numeric" value={week} onChange={(e) => setWeek(Number(e.target.value) || 1)} className={control} />
        </Field>
      </div>

      <Field label="Notes under the video" hint="Students see this. Leave it empty for none.">
        <textarea id="description" name="description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={cn(control, "h-auto min-h-20 py-2 lg:pointer-fine:h-auto")} />
      </Field>

      {needsCohort ? (
        <fieldset className="flex min-w-0 flex-col gap-1.5">
          <legend className="type-small font-semibold">Who is this recording for?</legend>
          <div className="mt-1.5 flex min-w-0 flex-wrap gap-2">
            {choices.map((o) => (
              <label
                key={o.value}
                title={o.hint}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3.5 type-small font-semibold transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring lg:pointer-fine:min-h-9",
                  shareWith === o.value ? "border-foreground bg-foreground text-background" : "border-[var(--ds-card-line)] bg-background hover:border-foreground/60",
                )}
              >
                <input type="radio" name="shareWith" value={o.value} required checked={shareWith === o.value} onChange={() => setShareWith(o.value)} className="sr-only" />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <fieldset className="flex min-w-0 flex-col gap-1.5">
        <legend className="type-small font-semibold">When can students watch it?</legend>
        <div className="mt-1.5 flex min-w-0 flex-wrap gap-2">
          {OPENS.map((o) => (
            <label
              key={o.value}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3.5 type-small font-semibold transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring lg:pointer-fine:min-h-9",
                opens === o.value ? "border-foreground bg-foreground text-background" : "border-[var(--ds-card-line)] bg-background hover:border-foreground/60",
              )}
            >
              <input type="radio" name="opens" value={o.value} checked={opens === o.value} onChange={() => setOpens(o.value)} className="sr-only" />
              {o.label}
            </label>
          ))}
        </div>
        {opens === "at" ? (
          <WhenPicker label="Day and time it opens, India time" value={opensAt} onChange={setOpensAt} />
        ) : null}
        <p className="type-caption text-muted-foreground">{OPENS.find((o) => o.value === opens)!.hint}</p>
        <input type="hidden" name="opensAt" value={opens === "at" ? (opensAt ?? "") : ""} />
      </fieldset>

      {/* The whole block travels as one JSON field; the server checks it
          before anything is saved. */}
      <input type="hidden" name="task" value={JSON.stringify(task)} />

      <fieldset className="flex min-w-0 flex-col gap-1.5">
        <legend className="type-small font-semibold">Task for students</legend>
        <div className="mt-1.5 flex min-w-0 flex-wrap gap-2">
          {TASK_MODES.map((o) => (
            <label
              key={o.value}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3.5 type-small font-semibold transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring lg:pointer-fine:min-h-9",
                taskMode === o.value ? "border-foreground bg-foreground text-background" : "border-[var(--ds-card-line)] bg-background hover:border-foreground/60",
              )}
            >
              <input type="radio" name="taskMode" value={o.value} checked={taskMode === o.value} onChange={() => chooseTaskMode(o.value)} className="sr-only" />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>

      {taskMode === "custom" ? (
        <TaskBlock idBase="new-task" value={task} onChange={setTask} />
      ) : (
        <p className="type-caption text-muted-foreground">
          {taskMode === "none" ? "Students only watch." : defaultSummary(taskDefault)}
        </p>
      )}

      {state.notice && !pending && (
        <AddedLessonNotice key={state.lessonId ?? state.notice} courseId={courseId} state={state} />
      )}

      {state.error && (
        <p role="alert" className="rounded-md bg-status-alert-bg px-3 py-2.5 type-small text-status-alert-fg">
          The lecture was not added. {state.error}
        </p>
      )}

      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <button type="submit" className={btn.primary} disabled={!canSubmit}>
          {pending ? "Adding" : needsCohort && shareName ? `Add lecture for ${shareName}` : "Add lecture"}
        </button>
        {missing && !pending ? <span className="min-w-0 type-small text-muted-foreground">{missing}</span> : null}
      </div>
    </form>
  );
}

const OPENS_WHEN_READY = "Being prepared, ready in some hours. It opens by itself then.";

/** Plain answer to "can students watch it now?" after Add lesson. */
export function visibilityLine(status: CreateLessonState["lessonStatus"]): string {
  if (status === "unlocked") return "Students can watch it now.";
  if (status === "live") return "Students see it as Coming soon. They cannot watch it yet.";
  if (status === "hidden") return "It is hidden. Students cannot see it yet.";
  return "Check its status in the list before telling students.";
}

function AddedLessonNotice({ courseId, state }: { courseId: string; state: CreateLessonState }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState(state.lessonStatus ?? null);
  const [error, setError] = useState<string | null>(null);
  const lessonId = state.lessonId;
  const [waits, setWaits] = useState(Boolean(state.opensAt));
  const canUnlock = !waits && Boolean(lessonId) && (status === "live" || status === "hidden");

  function unlock() {
    if (!lessonId || isPending) return;
    setError(null);
    // The notice turns to "unlocked" on the tap; if the save fails it goes back and says why.
    const before = status;
    setStatus("unlocked");
    startTransition(async () => {
      try {
        const res = await setLessonStatus(lessonId, courseId, "unlocked");
        if (res.error) {
          setStatus(before);
          setError(`Still locked. ${res.error}`);
        } else {
          if (res.waits) {
            setStatus(before);
            setWaits(true);
          }
          router.refresh();
        }
      } catch {
        setStatus(before);
        setError("Still locked. Check your internet, then press the button again.");
      }
    });
  }

  const open = status === "unlocked";
  const [comesLater] = useState(() => Boolean(state.opensAt) && Date.parse(state.opensAt!) > Date.now() + 60_000);
  return (
    <div
      role="status"
      className={cn(
        "space-y-2 rounded-md px-3 py-2.5",
        open ? "bg-status-success-bg text-status-success-fg" : "bg-status-pending-bg text-status-pending-fg",
      )}
    >
      <p className="flex items-start gap-2 type-small font-semibold">
        {open ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden /> : <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />}
        <span>
          {state.notice} {waits && !open ? (comesLater ? `It opens by itself on ${formatDueIST(state.opensAt!)}, once the video is ready.` : state.notice?.includes(OPENS_WHEN_READY) ? "" : OPENS_WHEN_READY) : visibilityLine(status)}
        </span>
      </p>
      {state.taskNotice || state.taskNeedsDbStep ? (
        <p className="text-caption font-semibold">{state.taskNotice ?? DB_STEP_LINE}</p>
      ) : null}
      {canUnlock ? (
        <button type="button" className={btn.ink} onClick={unlock} disabled={isPending}>
          {isPending ? "Opening" : "Open it for students now"}
        </button>
      ) : null}
      {error ? <p role="alert" className="text-caption font-semibold text-status-alert-fg">{error}</p> : null}
    </div>
  );
}
