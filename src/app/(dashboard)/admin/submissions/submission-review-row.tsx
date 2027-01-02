"use client";

import { useState } from "react";
import { SaveError } from "@/components/ds/save";
import { useOptimisticSave } from "@/components/admin/optimistic";
import { CheckCircle2, ChevronDown, Clock, FileText, Loader2, Play } from "lucide-react";
import { approveSubmission, returnFeedback, getSubmissionAudioUrl, getSubmissionFileUrl } from "./actions";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

type ReviewFile = {
  id: string;
  originalName: string;
  storagePath: string;
  format: string | null;
};

/**
 * A submission row in the admin review queue. Clicking expands the detail:
 * the student's files (inline preview for PDF/images), their note, a Feedback
 * box, an optional Score, and one button: Accept, or Send feedback once something is written.
 */
export function SubmissionReviewRow({
  submissionId,
  studentName,
  studentEmail,
  courseTitle,
  lessonTitle,
  lessonHref = null,
  reviewHref = null,
  assignmentTitle,
  submittedAt,
  isLate,
  status,
  textContent,
  details = null,
  linkUrl = null,
  audioStoragePath,
  note,
  score,
  feedback,
  files,
  v2 = false,
}: {
  submissionId: string;
  studentName: string;
  studentEmail: string;
  courseTitle: string;
  lessonTitle: string;
  /** The lecture's task review (per-lecture view). */
  lessonHref?: string | null;
  /** This hand-in on a page of its own, with Next and Previous. */
  reviewHref?: string | null;
  assignmentTitle: string;
  submittedAt: string;
  isLate: boolean;
  status: "pending_review" | "approved" | "returned" | "redo" | "rejected";
  textContent: string | null;
  /** The mark when the text may name a patient. */
  details?: string | null;
  /** The checked post link of a link task (opens in a new tab). */
  linkUrl?: string | null;
  audioStoragePath: string | null;
  note: string | null;
  score: number | null;
  feedback: string | null;
  files: ReviewFile[];
  /** Admin v2: a plain row with a hairline, text wraps. */
  v2?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedbackDraft, setFeedbackDraft] = useState(feedback ?? "");
  const [scoreDraft, setScoreDraft] = useState(score?.toString() ?? "");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [fileUrls, setFileUrls] = useState<Record<string, string>>({});
  const [loadingFile, setLoadingFile] = useState<string | null>(null);

  // Approve and Return show their result on the tap; a failed save puts the row back and says why.
  const review = useOptimisticSave(status);
  const graded = review.shown !== "pending_review";
  const isPending = review.busy;

  function handleApprove() {
    setError(null);
    review.commit("approved", () => approveSubmission(submissionId));
  }

  function handleReturn() {
    setError(null);
    const parsedScore = scoreDraft === "" ? null : Number(scoreDraft);
    if (scoreDraft !== "" && (Number.isNaN(parsedScore) || parsedScore! < 0 || parsedScore! > 100)) {
      setError("Score must be a number between 0 and 100.");
      return;
    }
    review.commit("returned", () => returnFeedback(submissionId, feedbackDraft, parsedScore));
  }

  async function handleListen() {
    if (!audioStoragePath) return;
    setError(null);
    const result = await getSubmissionAudioUrl(audioStoragePath);
    if (result.error) {
      setError(result.error);
      return;
    }
    setAudioUrl(result.url);
  }

  async function handleFilePreview(f: ReviewFile) {
    if (fileUrls[f.id]) return;
    setLoadingFile(f.id);
    setError(null);
    const result = await getSubmissionFileUrl(f.storagePath);
    setLoadingFile(null);
    if (result.error) {
      setError(result.error);
      return;
    }
    setFileUrls((prev) => ({ ...prev, [f.id]: result.url! }));
  }

  return (
    <Card variant="flat" data-keep={v2 ? "" : undefined} className={v2 ? "gap-0 rounded-none border-0 border-b border-[var(--ds-hairline)] bg-transparent" : undefined}>
      {v2 ? (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="grid min-h-14 w-full min-w-0 grid-cols-[minmax(0,1fr)_1rem] items-center gap-x-3 gap-y-1 py-3 text-left outline-none transition-colors duration-[var(--ds-state)] hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring md:grid-cols-[minmax(0,1fr)_9rem_8rem_1rem] md:gap-x-4"
        >
          <span className="min-w-0">
            <span className="block type-body font-semibold [overflow-wrap:anywhere]">{assignmentTitle}</span>
            <span className="block type-small text-muted-foreground [overflow-wrap:anywhere]">
              {studentName} · {courseTitle} · {lessonTitle}
            </span>
            <span className="mt-1 flex flex-wrap items-center gap-x-3 type-small text-muted-foreground md:hidden">
              <span className="type-num">{submittedAt}</span>
              <V2Status status={review.shown} late={isLate} />
            </span>
          </span>
          <span className="hidden type-small text-muted-foreground type-num md:block">{submittedAt}</span>
          <span className="hidden md:block"><V2Status status={review.shown} late={isLate} /></span>
          <ChevronDown className={"size-4 text-muted-foreground transition-transform " + (open ? "rotate-180" : "")} aria-hidden />
        </button>
      ) : (
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full flex-wrap items-center gap-3 px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-small font-semibold text-foreground" title={studentEmail}>{studentName}</span>
          <span className="block truncate text-caption text-muted-foreground">
            {courseTitle} · {lessonTitle} · {assignmentTitle}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span className="text-caption text-muted-foreground">{submittedAt}</span>
          {isLate && <Badge variant="pending">Late</Badge>}
          <Badge variant={graded ? "graded" : "pending"}>
            {graded ? <CheckCircle2 className="size-3" aria-hidden /> : <Clock className="size-3" aria-hidden />}
            {STATUS_WORDS[review.shown]}
          </Badge>
          <ChevronDown className={"size-4 text-muted-foreground transition-transform " + (open ? "rotate-180" : "")} aria-hidden />
        </span>
      </button>
      )}

      {/* A failed save is said on the closed row too, not only inside it. */}
      {!open ? <SaveError message={review.error ? `Not saved, the row went back. ${review.error}` : null} className={v2 ? "pb-3" : "px-4 pb-3"} /> : null}

      {open && (
        <CardContent className={v2 ? "space-y-4 px-0 pt-2 pb-5" : "space-y-4 border-t-2 border-border"}>
          {reviewHref ? (
            <a href={reviewHref} className="mr-4 inline-flex min-h-9 items-center text-small font-semibold text-link underline underline-offset-4">
              Open on a full page
            </a>
          ) : null}
          {lessonHref ? (
            <a href={lessonHref} className="inline-flex min-h-9 items-center text-small font-semibold text-link underline underline-offset-4">
              Open this lecture&apos;s task review
            </a>
          ) : null}
          {linkUrl ? (
            <a href={linkUrl} target="_blank" rel="noopener noreferrer nofollow" className="block text-small font-semibold text-link underline underline-offset-4 [overflow-wrap:anywhere]">
              {linkUrl}
            </a>
          ) : null}
          {/* Student's submission */}
          {details ? <p className="text-small font-semibold text-status-alert-fg">{details}</p> : null}
          {textContent && (
            <div className="whitespace-pre-wrap rounded-md border-2 border-border bg-secondary/60 p-3 text-small text-foreground">
              {textContent}
            </div>
          )}
          {note && (
            <div className="rounded-md border-2 border-border bg-muted/50 p-3 text-small text-muted-foreground">
              <span className="font-semibold text-foreground">Note: </span>
              {note}
            </div>
          )}

          {/* Files */}
          {files.length > 0 && (
            <div className="space-y-2">
              <p className="text-small font-medium text-foreground">Files</p>
              {files.map((f) => {
                const isPreviewable = f.format === "pdf" || ["png", "jpg", "jpeg", "webp"].includes(f.format ?? "");
                return (
                  <div key={f.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 rounded-md border-2 border-border bg-card px-3 py-2 text-small">
                      <span className="truncate text-foreground">{f.originalName}</span>
                      {!fileUrls[f.id] && (
                        <Button type="button" variant="outline" size="xs" onClick={() => handleFilePreview(f)} disabled={loadingFile === f.id}>
                          {loadingFile === f.id ? <Loader2 className="size-3 animate-spin" aria-hidden /> : <FileText className="size-3" aria-hidden />}
                          {isPreviewable ? "Preview" : "Get link"}
                        </Button>
                      )}
                    </div>
                    {fileUrls[f.id] && isPreviewable && f.format === "pdf" && (
                      <iframe src={`${fileUrls[f.id]}#toolbar=0`} title={f.originalName} className="h-72 w-full rounded-md border-2 border-border bg-background" />
                    )}
                    {fileUrls[f.id] && isPreviewable && f.format !== "pdf" && (
                      // eslint-disable-next-line @next/next/no-img-element -- signed URL, can't use next/image
                      <img src={fileUrls[f.id]} alt={f.originalName} className="max-h-80 rounded-md border-2 border-border object-contain" />
                    )}
                    {fileUrls[f.id] && !isPreviewable && (
                      <a href={fileUrls[f.id]} download className="text-small text-link hover:underline">
                        Download {f.originalName}
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Audio */}
          {audioStoragePath && (
            <div>
              {audioUrl ? (
                <audio controls src={audioUrl} className="w-full" />
              ) : (
                <Button type="button" variant="outline" size="sm" onClick={handleListen}>
                  <Play className="size-3.5" aria-hidden />
                  Listen to recording
                </Button>
              )}
            </div>
          )}

          {/* Feedback + score */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_6rem]">
            <label className="block space-y-1.5">
              <span className="text-small font-medium">Feedback</span>
              <Textarea
                value={feedbackDraft}
                onChange={(e) => setFeedbackDraft(e.target.value)}
                rows={3}
                placeholder="What worked, what to revisit…"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-small font-medium">Score</span>
              <input
                type="number"
                min={0}
                max={100}
                value={scoreDraft}
                onChange={(e) => setScoreDraft(e.target.value)}
                placeholder="-"
                className="h-9 w-full rounded-md border-2 border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/60"
              />
            </label>
          </div>

          <SaveError message={review.error ? `Not saved, the row went back. ${review.error}` : null} />
          {error && (
            <p role="alert" className="text-caption text-status-alert-fg">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {review.shown === "pending_review" ? (
              <>
                {/* One button: nothing written yet accepts it as it is; anything written goes with it. */}
                <Button type="button" size="sm" className="min-h-11" onClick={feedbackDraft.trim() || scoreDraft.trim() ? handleReturn : handleApprove} disabled={isPending}>
                  {isPending && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
                  {feedbackDraft.trim() || scoreDraft.trim() ? "Send feedback" : "Accept"}
                </Button>
              </>
            ) : (
              <span className="text-caption text-muted-foreground">
                {review.shown === "returned" ? "Feedback returned to student." : `${STATUS_WORDS[review.shown]}.`}
                {score !== null && ` Marks: ${score}.`}
              </span>
            )}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

const STATUS_WORDS: Record<string, string> = { pending_review: "To check", approved: "Accepted", returned: "Graded", redo: "Sent back", rejected: "Not accepted" };

/** Admin v2 status: a dot plus words, never colour alone. */
function V2Status({ status, late }: { status: string; late: boolean }) {
  const dot = status === "pending_review" ? "bg-status-warn" : status === "rejected" ? "bg-status-alert-fg" : status === "redo" ? "bg-link" : "bg-status-ok";
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5 type-small font-medium text-foreground">
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <span aria-hidden className={"size-2 shrink-0 rounded-full " + dot} />
        {STATUS_WORDS[status] ?? status}
      </span>
      {late ? <span className="whitespace-nowrap text-status-alert-fg">· Sent late</span> : null}
    </span>
  );
}
