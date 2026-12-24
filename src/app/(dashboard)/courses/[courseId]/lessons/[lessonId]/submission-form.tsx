"use client";

import React, { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Loader2,
  Plus,
  UploadCloud,
  X,
} from "lucide-react";
import { prepareSubmissionUpload, submitWithFiles, unsubmitAssignment } from "./actions";
import { haptic } from "@/lib/haptics";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useUiV2 } from "@/components/ds/v2";
import { SuccessMark } from "@/components/ds/motion";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { openFile } from "@/lib/open-file";
import { useDraft } from "@/lib/hooks/use-draft";

type SubmissionState = {
  status: "submitted" | "returned" | "approved";
  submittedAt: string;
  isLate: boolean;
  note: string | null;
  files: { id: string; originalName: string; storagePath: string }[];
};

/**
 * A link to re-open the student's OWN submitted file. Ownership is enforced
 * server-side by /api/media/submissions/:fileId; the signed URL lets them
 * download their own work (round-13 decision: own submissions aren't locked).
 */
function OwnFileLink({ fileId, name }: { fileId: string; name: string }) {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const v2 = useUiV2();

  async function open() {
    if (loading) return;
    setLoading(true);
    setErr(null);
    try {
      const opened = await openFile(async () => {
        const res = await fetch(`/api/media/submissions/${fileId}`);
        return res.ok ? ((await res.json()) as { url: string }).url : null;
      });
      if (!opened) setErr("Couldn't open this file.");
    } catch {
      setErr("Couldn't open this file.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={open}
        disabled={loading}
        className={v2 ? "inline-flex min-h-11 items-center gap-2 text-left text-link underline-offset-2 [overflow-wrap:anywhere] hover:underline disabled:opacity-50" : "inline-flex items-center gap-1 text-link underline-offset-2 hover:underline disabled:opacity-50"}
      >
        <Download className={v2 ? "size-4 shrink-0" : "size-3.5"} aria-hidden />
        {name}
      </button>
      {err && <span className="text-status-alert-fg">{err}</span>}
    </span>
  );
}

/**
 * Student assignment submission. Large drop zone (click anywhere to browse),
 * selected-files list with remove, optional note, one Submit button. After
 * submitting: "Submitted on …", files listed, and an Unsubmit and edit action
 * (while the submission is pending). Late submissions are flagged.
 */
export function SubmissionForm({
  assignmentId,
  viewerId,
  dueAt,
  allowLate,
  maxFiles,
  maxFileMb,
  existing,
}: {
  assignmentId: string;
  /** The signed-in student: the note being written is kept on this device under their own name only. */
  viewerId: string;
  dueAt: string | null;
  allowLate: boolean;
  maxFiles: number;
  maxFileMb: number;
  existing: SubmissionState | null;
}) {
  const router = useRouter();
  // New design: plain surfaces with a hairline instead of boxes; the drop zone stays a target.
  const v2 = useUiV2();
  const inputRef = useRef<HTMLInputElement>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [picked, setPicked] = useState<File[]>([]);
  // The note is kept on this device as it is typed, until a send that saved.
  const noteDraft = useDraft(`task-note:${viewerId}:${assignmentId}`);
  const note = noteDraft.value;
  const setNote = noteDraft.setValue;
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The hand-in just went through on this screen: the done band lands once (not on later visits).
  const [justSent, setJustSent] = useState(false);

  // pastDue is computed once on the client (Date.now() isn't allowed during
  // render, so it's initialised lazily in state).
  const [pastDue] = useState(() =>
    dueAt ? Date.now() > new Date(dueAt).getTime() : false,
  );

  const submission = existing;
  const isReturned = submission?.status === "returned";
  const isApproved = submission?.status === "approved";
  const isSubmitted = Boolean(submission);

  // Can the student still submit/edit?
  const canSubmit =
    !isApproved &&
    !isReturned &&
    (!pastDue || allowLate) &&
    (picked.length > 0 || (submission && !submission.files.length && !submission.note));

  // Focus management for keyboard users
  React.useEffect(() => {
    // Not on a phone: it would open the keyboard over the page.
    const touch = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
    if (noteRef.current && !submitting && !touch) {
      noteRef.current.focus();
    }
  }, [submitting, isSubmitted, canSubmit]);

  const ALLOWED_EXTS = new Set(["pdf", "docx"]);

  function addFiles(list: FileList | File[]) {
    const files = Array.from(list);
    // Reject any file whose extension isn't an accepted submission type.
    const bad = files.filter((f) => {
      const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
      return !ALLOWED_EXTS.has(ext);
    });
    const good = files.filter((f) => {
      const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
      return ALLOWED_EXTS.has(ext);
    });
    if (bad.length) {
      setError("Only PDF and DOCX files can be attached to this submission.");
      return;
    }
    const remaining = maxFiles - picked.length;
    const accepted = good.slice(0, Math.max(0, remaining));
    const next = [...picked, ...accepted];
    setPicked(next);
    if (good.length > remaining) {
      setError(`You can attach up to ${maxFiles} files.`);
    } else {
      setError(null);
    }
  }

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [picked, maxFiles],
  );

  async function handleSubmit() {
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setError(null);

    const uploads: { path: string; name: string }[] = [];
    try {
      // Upload each picked file to the submissions bucket.
      for (const f of picked) {
        const signed = await prepareSubmissionUpload(assignmentId, f.name);
        if (!signed.ok) {
          setError(signed.error);
          setSubmitting(false);
          return;
        }
        const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/upload/sign/${signed.path}?token=${signed.token}`;
        const xhr = new XMLHttpRequest();
        const result = await new Promise<{ ok: boolean }>((resolve) => {
          xhr.open("POST", url);
          xhr.onload = () => resolve({ ok: xhr.status >= 200 && xhr.status < 300 });
          xhr.onerror = () => resolve({ ok: false });
          const form = new FormData();
          form.append("file", f);
          xhr.send(form);
        });
        if (!result.ok) {
          setError("One of your files failed to upload. Try again.");
          setSubmitting(false);
          return;
        }
        uploads.push({ path: signed.path, name: f.name });
      }

      const result = await submitWithFiles(assignmentId, note, uploads);
      if (result.error) {
        setError(result.error);
        setSubmitting(false);
        return;
      }
      haptic("success");
      setPicked([]);
      noteDraft.clear();
      setJustSent(true);
      // Free the buttons: the page stays mounted when it refreshes into the submitted state, and Unsubmit must work there.
      setSubmitting(false);
      router.refresh();
    } catch {
      setError("Could not submit. Try again.");
      setSubmitting(false);
    }
  }

  async function handleUnsubmit() {
    setSubmitting(true);
    setError(null);
    // A dropped connection rejects: say so and free the buttons (they stayed locked).
    const result = await unsubmitAssignment(assignmentId).catch(() => ({ error: "Could not take it back. Check your connection and try again." }));
    setSubmitting(false);
    setJustSent(false);
    if (result.error) setError(result.error);
    else router.refresh();
  }

  // Locked states (graded / returned).
  if (isReturned || isApproved) {
    return (
      <div className={v2 ? "space-y-3 border-t border-[var(--ds-hairline)] pt-4" : "space-y-3 rounded-md border-2 border-border bg-secondary/60 p-4"}>
        <div className="flex items-center gap-2">
          <Badge variant={isApproved ? "graded" : "pending"}>
            {isApproved ? (
              <CheckCircle2 className="size-3" aria-hidden />
            ) : (
              <Clock className="size-3" aria-hidden />
            )}
            {isApproved ? "Graded" : "Returned for revision"}
          </Badge>
        </div>
        <p className="text-small text-foreground">
          {isApproved
            ? "Your instructor has graded this submission."
            : "Your instructor returned this submission. You'll be able to resubmit if they reopen it."}
        </p>
      </div>
    );
  }

  // Already submitted: show the submitted state + unsubmit.
  if (isSubmitted && !canSubmit) {
    return (
      <div className={v2 ? "space-y-4 border-t border-[var(--ds-hairline)] pt-4" : "space-y-3 rounded-lg border-2 border-border bg-card p-4"}>
        {v2 && justSent ? (
          <div role="status" data-handed-in className="ds-success flex min-w-0 items-center gap-3">
            <SuccessMark size={32} />
            <p className="type-body font-semibold">Handed in</p>
          </div>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge variant="pending">
              <Clock className="size-3" aria-hidden />
              Submitted
            </Badge>
            {submission?.isLate && <Badge variant="pending">Late</Badge>}
          </div>
          <span className="text-caption text-muted-foreground">
            Submitted on{" "}
            {new Date(submission!.submittedAt).toLocaleString("en-IN", {
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
              timeZone: "Asia/Kolkata",
            })}
          </span>
        </div>

        {submission?.note && (
          <p className={v2 ? "whitespace-pre-wrap break-words border-l-2 border-[var(--ds-card-line)] pl-3 type-body" : "whitespace-pre-wrap break-words rounded-md border-2 border-border bg-muted/50 p-3 text-small"}>
            {submission.note}
          </p>
        )}

        {submission?.files && submission.files.length > 0 && (
          <ul className="space-y-1.5">
            {submission.files.map((f) => (
              <li key={f.id} className="text-small text-foreground">
                <OwnFileLink fileId={f.id} name={f.originalName} />
              </li>
            ))}
          </ul>
        )}

        <Button type="button" variant="outline" size="sm" onClick={handleUnsubmit} disabled={submitting}>
          {submitting && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
          Unsubmit and edit
        </Button>
        {/* Why Unsubmit did not go through (it used to fail without a word here). */}
        {error && (
          <p role="alert" className="text-caption text-status-alert-fg">
            {error}
          </p>
        )}
      </div>
    );
  }

  // Submission zone.
  return (
    <div className="space-y-4">
      {/* Late notice */}
      {pastDue && allowLate && (
        <p className="text-caption text-status-pending-fg">
          This is past the due date. Your submission will be marked late.
        </p>
      )}
      {pastDue && !allowLate && (
        <p className="text-caption text-status-alert-fg">
          The due date has passed. Contact your instructor if you need an extension.
        </p>
      )}

      {/* Only when submissions are still open. A phone has nothing to drag: one button. */}
      {(!pastDue || allowLate) && (
        <>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.docx"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <div className="hidden flex-col gap-1.5 pointer-coarse:flex">
          <Button type="button" variant="outline" size="lg" className="w-full" onClick={() => inputRef.current?.click()}>
            <Plus className="size-4" aria-hidden /> {picked.length ? "Add more files" : "Add files"}
          </Button>
          <p className="text-caption text-muted-foreground">
            PDF or Word. Up to {maxFiles} files, {maxFileMb} MB each
          </p>
        </div>
        <div
          role="button"
          tabIndex={0}
          aria-label="Drop files here or browse"
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={
            "pointer-coarse:hidden " +
            (v2 ? "rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-transparent px-4 py-8 " : "rounded-md border-2 border-border bg-muted/40 px-6 py-10 ") +
            "flex cursor-pointer flex-col items-center justify-center gap-2 border-dashed text-center transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 " +
            (dragOver ? "border-primary bg-accent" : "")
          }
        >
          <UploadCloud className="size-8 text-muted-foreground" aria-hidden />
          <p className="text-small font-medium text-foreground">
            Drag files here or <span className="text-link">browse</span>
          </p>
          <p className="text-caption text-muted-foreground">
            PDF or Word. Up to {maxFiles} files, {maxFileMb} MB each
          </p>
        </div>
        </>
      )}

      {/* Selected files list */}
      {picked.length > 0 && (
        <ul className="space-y-1.5">
          {picked.map((f, i) => (
            <li key={i} className={v2 ? "flex min-h-12 items-center justify-between gap-2 border-b border-[var(--ds-hairline)] text-small" : "flex items-center justify-between gap-2 rounded-md border-2 border-border bg-card px-3 py-2 text-small"}>
              <span className={v2 ? "min-w-0 text-foreground [overflow-wrap:anywhere]" : "truncate text-foreground"}>{f.name}</span>
              <button
                type="button"
                onClick={() => setPicked((prev) => prev.filter((_, idx) => idx !== i))}
                aria-label={`Remove ${f.name}`}
                className={v2 ? "-mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-muted-foreground hover:text-foreground" : "text-muted-foreground hover:text-foreground"}
              >
                <X className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p role="alert" className="text-caption text-status-alert-fg">
          {error}
        </p>
      )}

      {/* Note */}
      <div className="space-y-1.5">
        <label htmlFor="submission-note" className="text-small font-medium text-foreground">
          Add a note for your instructor <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <Textarea
          ref={noteRef}
          id="submission-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          placeholder="Anything you want them to know about your submission…"
        />
      </div>

      <Button
        type="button"
        onClick={handleSubmit}
        disabled={!canSubmit || submitting || justSent || (!pastDue && picked.length === 0)}
      >
        {submitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {submitting ? "Submitting…" : "Submit assignment"}
      </Button>
    </div>
  );
}
