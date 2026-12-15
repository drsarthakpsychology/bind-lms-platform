"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CircleAlert, Loader2, RotateCcw, Upload, X } from "lucide-react";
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
import { formatBytes, percentOf, progressLabel, useVideoUploader, type UploadDeps, type UploaderState } from "./upload-client";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";

const ACCEPT = "video/mp4,video/quicktime,video/webm,video/x-matroska";

/**
 * The server steps for a lecture upload in this course. Large files go in
 * parts that can resume; every link is signed on the server after its Super
 * Admin check and lasts minutes, not hours.
 */
export function lectureUploadDeps(courseId: string): UploadDeps {
  return {
    prepare: (name) => prepareVideoUpload(courseId, name),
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
        router.refresh();
      } catch {
        setSaveError("The video uploaded, but it could not be saved to the lesson. Press Try again.");
      } finally {
        attaching.current = false;
      }
    });
  }

  const uploader = useVideoUploader(lectureUploadDeps(courseId), (key) => save(key));
  const { state } = uploader;
  const busy = state.phase === "uploading" || isSaving;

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
        <input type="file" accept={ACCEPT} className="sr-only" onChange={handleFile} disabled={busy} />
      </label>

      {state.phase === "done" ? (
        saved ? (
          <p role="status" className="flex items-center gap-1.5 text-caption text-status-success-fg">
            <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
            New video saved. {formatBytes(state.total)}.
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
        description="Students keep watching the old video until the new one has fully uploaded."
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

/**
 * Upload progress for a lecture: a percent bar with bytes, Cancel while it
 * runs, Try again after a failure. Shared by "Add lesson" and "Replace video".
 */
export function UploadProgress({
  state,
  onCancel,
  onRetry,
  doneText = "Upload complete.",
  stoppedText = "Upload stopped.",
  errorSuffix,
}: {
  state: UploaderState;
  onCancel: () => void;
  onRetry: () => void;
  doneText?: string;
  stoppedText?: string;
  errorSuffix?: string;
}) {
  if (state.phase === "idle") return null;
  if (state.phase === "uploading") {
    const pct = percentOf(state.loaded, state.total);
    return (
      <div className="w-full min-w-0 space-y-1.5 pt-1 sm:min-w-64">
        <Progress value={pct} aria-label="Upload progress" getValueLabel={(v) => `${v} percent uploaded`} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-caption font-semibold text-foreground">
            <span className="tabular-nums">{pct}%</span>
            <span className="font-normal text-muted-foreground"> · {progressLabel(state.loaded, state.total)}</span>
          </p>
          <Button type="button" variant="outline" size="sm" onClick={onCancel}>
            <X className="size-3.5" aria-hidden />
            Cancel upload
          </Button>
        </div>
        <p className="text-caption text-muted-foreground">Keep this page open until it reaches 100%.</p>
      </div>
    );
  }
  if (state.phase === "done") {
    return (
      <p role="status" className="flex items-center gap-1.5 text-caption text-status-success-fg">
        <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
        {doneText} {formatBytes(state.total)}.
      </p>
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
