"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CircleAlert, Loader2, Pause, Play, RotateCcw, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  prepareVideoUpload,
  attachVideoToLesson,
  startVideoUpload,
  signVideoUploadParts,
  listVideoUploadParts,
  finishVideoUpload,
  cancelVideoUpload,
  videoUploadArrived,
} from "./actions";
import { checkVideoFile } from "@/lib/media/video-check";
import { formatBytes, percentOf, progressLabel, useVideoUploader, type UploadDeps, type UploaderState } from "./upload-client";
import { forgetUpload, type Unfinished } from "./upload-memory";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";

/** File endings too: some Android phones and Windows do not know the kind of a MOV file. */
export const VIDEO_ACCEPT = "video/mp4,video/quicktime,video/webm,video/x-matroska,.mp4,.m4v,.mov,.webm,.mkv";

/**
 * The server steps for a lecture upload in this course. Large files go in
 * parts that can resume; every link is signed on the server after its Super
 * Admin check and lasts minutes, not hours.
 */
export function lectureUploadDeps(courseId: string): UploadDeps {
  return {
    check: (file) => checkVideoFile(file.name, file.size, async (at, length) => new Uint8Array(await file.slice(at, at + length).arrayBuffer())),
    prepare: (name, size) => prepareVideoUpload(courseId, name, size),
    parts: {
      start: (file) => startVideoUpload(courseId, file.name, file.size, file.type),
      signParts: (key, uploadId, nums) => signVideoUploadParts(courseId, key, uploadId, nums),
      listParts: (key, uploadId) => listVideoUploadParts(courseId, key, uploadId),
      finish: (key, uploadId, count) => finishVideoUpload(courseId, key, uploadId, count),
      cancel: (key, uploadId) => cancelVideoUpload(courseId, key, uploadId),
      exists: (key) => videoUploadArrived(courseId, key),
    },
  };
}

/**
 * Upload or replace one lesson's video.
 *
 * Replacing asks first. Students keep the old video until the new file has
 * fully arrived and is saved to the lesson; a failed or cancelled replace
 * leaves the old video, and the lesson's status, exactly as they were.
 */
export function VideoUpload({
  lessonId,
  courseId,
  hasVideo,
}: {
  lessonId: string;
  courseId: string;
  hasVideo: boolean;
}) {
  const router = useRouter();
  const [confirmFile, setConfirmFile] = useState<File | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();

  // One attach at a time: a second tap on Try again while it runs sends nothing.
  const attaching = useRef(false);
  function save(key: string) {
    if (attaching.current) return;
    attaching.current = true;
    setSaveError(null);
    startSaving(async () => {
      try {
        const res = await attachVideoToLesson(lessonId, courseId, key);
        if (res.error) {
          setSaveError(res.error);
          return;
        }
        setSavedKey(key);
        setSavedNote(res.notice ?? null);
        forgetUpload(courseId, key);
        router.refresh();
      } catch {
        setSaveError("The video uploaded, but it could not be saved to the lesson. Press Try again.");
      } finally {
        attaching.current = false;
      }
    });
  }

  const uploader = useVideoUploader(lectureUploadDeps(courseId), (key) => save(key), courseId);
  const { state } = uploader;
  const busy = state.phase === "uploading" || state.phase === "waiting" || isSaving;

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file later
    if (!file) return;
    setSaveError(null);
    setSavedKey(null);
    if (hasVideo) setConfirmFile(file);
    else void uploader.start(file);
  }

  function confirmReplace() {
    const file = confirmFile;
    setConfirmFile(null);
    if (file) void uploader.start(file);
  }

  const uploadedKey = state.phase === "done" ? state.key : null;
  const saved = uploadedKey !== null && savedKey === uploadedKey;

  return (
    <div className="flex w-full min-w-0 flex-col gap-1.5 sm:w-auto">
      <label
        className={cn(
          buttonVariants({ variant: "secondary", size: "sm" }),
          busy && "pointer-events-none opacity-50",
          "cursor-pointer self-start focus-within:ring-[3px] focus-within:ring-ring/60",
        )}
      >
        {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <Upload className="size-3.5" aria-hidden />}
        {state.phase === "uploading" ? "Uploading" : isSaving ? "Saving" : hasVideo ? "Replace video" : "Upload video"}
        <input type="file" accept={VIDEO_ACCEPT} className="sr-only" onChange={handleFile} disabled={busy} />
      </label>

      {state.phase === "idle" ? <UnfinishedUploads list={uploader.unfinished} onDrop={uploader.drop} /> : null}

      {state.phase === "done" ? (
        saved ? (
          <p role="status" className="flex items-center gap-1.5 text-caption text-status-success-fg">
            <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
            New video saved. {formatBytes(state.total)}.{savedNote ? ` ${savedNote}` : ""}
          </p>
        ) : saveError ? (
          <div className="flex flex-wrap items-center gap-2">
            <p role="alert" className="flex items-center gap-1.5 text-caption text-status-alert-fg">
              <CircleAlert className="size-3.5 shrink-0" aria-hidden />
              {saveError}
            </p>
            <Button type="button" variant="outline" size="sm" onClick={() => save(state.key)} disabled={isSaving}>
              <RotateCcw className="size-3.5" aria-hidden />
              Try again
            </Button>
          </div>
        ) : (
          <p role="status" className="text-caption text-muted-foreground">Saving the new video to the lesson.</p>
        )
      ) : (
        <UploadProgress
          state={state}
          onCancel={uploader.cancel}
          onRetry={uploader.retry}
          onPause={uploader.pause}
          note={uploader.note}
          stoppedText={hasVideo ? "Upload stopped. The old video is still in place." : "Upload stopped."}
          errorSuffix={hasVideo ? "The old video is still in place." : undefined}
        />
      )}

      <MobileBottomSheet
        open={confirmFile !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmFile(null);
        }}
        title="Replace this lesson's video?"
        description="Students keep watching the old video. The new one is uploaded and then prepared for some hours, and changes by itself when it is ready."
        footer={
          <div className="flex flex-col gap-2">
            <Button type="button" onClick={confirmReplace} className="w-full">
              <Upload className="size-4" aria-hidden />
              Replace video
            </Button>
            <Button type="button" variant="outline" onClick={() => setConfirmFile(null)} className="w-full">
              Keep the old video
            </Button>
          </div>
        }
      >
        {confirmFile ? (
          <p className="text-sm break-words">
            New file: <span className="font-semibold">{confirmFile.name}</span> ({formatBytes(confirmFile.size)})
          </p>
        ) : null}
      </MobileBottomSheet>
    </div>
  );
}

/** Uploads an earlier visit left unfinished: choose the same file and it goes on. */
export function UnfinishedUploads({ list, onDrop }: { list: Unfinished[]; onDrop: (u: Unfinished) => void }) {
  if (!list.length) return null;
  return (
    <ul className="flex min-w-0 flex-col gap-2">
      {list.map((u) => (
        <li key={u.session.key} className="flex min-w-0 flex-wrap items-center gap-2 rounded-md bg-status-pending-bg px-3 py-2">
          <p className="min-w-0 flex-1 basis-56 text-caption text-status-pending-fg [overflow-wrap:anywhere]">
            <span className="font-semibold">{u.name}</span> stopped at {percentOf(u.loaded, u.size)}%. Choose the same file again and it goes on from there.
          </p>
          <Button type="button" variant="outline" size="sm" onClick={() => onDrop(u)} aria-label={`Throw away ${u.name}`}>
            Throw away
          </Button>
        </li>
      ))}
    </ul>
  );
}

/**
 * Upload progress for a lecture: a percent bar with bytes, Pause and Cancel while it
 * runs, Try again after a failure. Shared by "Add lesson" and "Replace video".
 */
export function UploadProgress({
  state,
  onCancel,
  onRetry,
  onPause,
  note = null,
  doneText = "Upload complete.",
  stoppedText = "Upload stopped.",
  errorSuffix,
}: {
  state: UploaderState;
  onCancel: () => void;
  onRetry: () => void;
  onPause?: () => void;
  /** Said under the bar: some phones cannot play this file until its copies are made. */
  note?: string | null;
  doneText?: string;
  stoppedText?: string;
  errorSuffix?: string;
}) {
  if (state.phase === "idle") return null;
  if (state.phase === "refused") {
    return (
      <p role="alert" className="flex items-start gap-1.5 text-caption text-status-alert-fg">
        <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        <span>
          {state.error} Nothing was uploaded.{errorSuffix ? ` ${errorSuffix}` : ""}
        </span>
      </p>
    );
  }
  const noted = note ? <p className="text-caption text-status-pending-fg">{note}</p> : null;
  if (state.phase === "uploading" || state.phase === "paused" || state.phase === "waiting") {
    const pct = percentOf(state.loaded, state.total);
    return (
      <div className="w-full min-w-0 space-y-1.5 pt-1 sm:min-w-64">
        <Progress value={pct} aria-label="Upload progress" getValueLabel={(v) => `${v} percent uploaded`} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-caption font-semibold text-foreground">
            <span className="tabular-nums">{pct}%</span>
            <span className="font-normal text-muted-foreground"> · {progressLabel(state.loaded, state.total)}</span>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {state.phase === "paused" ? (
              <Button type="button" size="sm" onClick={onRetry}>
                <Play className="size-3.5" aria-hidden />
                Go on
              </Button>
            ) : onPause ? (
              <Button type="button" variant="outline" size="sm" onClick={onPause}>
                <Pause className="size-3.5" aria-hidden />
                Pause
              </Button>
            ) : null}
            <Button type="button" variant="outline" size="sm" onClick={onCancel}>
              <X className="size-3.5" aria-hidden />
              Cancel upload
            </Button>
          </div>
        </div>
        <p role="status" className="text-caption text-muted-foreground">
          {state.phase === "paused" ? "Paused. What is up stays up for 6 days." : state.phase === "waiting" ? "No internet right now. It goes on by itself." : "Keep this page open until it reaches 100%."}
        </p>
        {noted}
      </div>
    );
  }
  if (state.phase === "done") {
    return (
      <>
        <p role="status" className="flex items-center gap-1.5 text-caption text-status-success-fg">
          <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
          {doneText} {formatBytes(state.total)}.
        </p>
        {noted}
      </>
    );
  }
  if (state.phase === "cancelled") {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <p role="status" className="text-caption text-muted-foreground">{stoppedText}</p>
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          <RotateCcw className="size-3.5" aria-hidden />
          Start again
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <p role="alert" className="flex items-center gap-1.5 text-caption text-status-alert-fg">
        <CircleAlert className="size-3.5 shrink-0" aria-hidden />
        {state.error}
        {errorSuffix ? ` ${errorSuffix}` : ""}
      </p>
      {state.loaded > 0 ? (
        <p className="w-full text-caption text-muted-foreground">
          Kept so far: {progressLabel(state.loaded, state.total)}.
        </p>
      ) : null}
      <Button type="button" variant="outline" size="sm" onClick={onRetry}>
        <RotateCcw className="size-3.5" aria-hidden />
        Try again
      </Button>
    </div>
  );
}
