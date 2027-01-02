"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useGoUp } from "@/components/navigation/way-back";
import { UnsentWords } from "@/components/admin/unsent-words";
import { QueueNav } from "@/components/admin/queue-nav";
import { openFile } from "@/lib/open-file";
import { useDraft } from "@/lib/hooks/use-draft";
import { cn } from "@/lib/utils";
import { Empty, Field, Status, btn, control, link } from "../_v2/kit";
import { MoreMenu } from "../_v2/more-menu";
import { DECIDE } from "@/lib/admin/decision-words";
import { EarlierDecisions } from "@/components/clinic/earlier-decisions";
import type { TaskDecision } from "@/lib/app-api/contract";
import { acceptSubmission, askRedo, getSubmissionAudioUrl, getSubmissionFileUrl, rejectSubmission, reopenSubmission } from "./actions";
import { REDO_NOTES } from "./review-words";

/**
 * Checking one hand-in. The work fills the page (a PDF or picture opens by
 * itself, so there is nothing to press before reading); the decision sits in
 * a bar fixed to the bottom. Accept is the main button and moves straight to
 * the next hand-in that is still waiting. "Send back" and "Not accepted"
 * need a note for the student, and say so beside the box instead of failing.
 */

type FileRef = { id: string; name: string; path: string; format: string | null };
type St = "pending_review" | "approved" | "returned" | "redo" | "rejected";
const WORDS: Record<St, { label: string; tone: "ok" | "warn" | "alert" | "info" }> = {
  pending_review: { label: "To check", tone: "warn" },
  approved: { label: "Accepted", tone: "ok" },
  returned: { label: "Graded", tone: "ok" },
  redo: { label: "Sent back", tone: "info" },
  rejected: { label: "Not accepted", tone: "alert" },
};
const previewable = (f: FileRef) => f.format === "pdf" || ["png", "jpg", "jpeg", "webp"].includes(f.format ?? "");

export function ReviewOne({
  id,
  viewerId,
  status,
  text,
  details = null,
  linkUrl,
  note,
  audioPath,
  files,
  earlierFiles = [],
  earlier = [],
  score,
  feedback,
  redoCount,
  canWrite,
  listHref = "/admin/submissions?status=pending",
  prevHref,
  nextHref,
  nextWaitingHref,
  position,
  total,
  left,
}: {
  id: string;
  /** Who is signed in: a draft belongs to one admin, also on a shared computer. */
  viewerId: string;
  status: St;
  text: string | null;
  /** The mark when the text may name a patient. */
  details?: string | null;
  linkUrl: string | null;
  note: string | null;
  audioPath: string | null;
  files: FileRef[];
  /** Sent before "Do it again". */
  earlierFiles?: FileRef[];
  /** Decisions before the one that stands. */
  earlier?: TaskDecision[];
  score: number | null;
  feedback: string | null;
  redoCount: number;
  canWrite: boolean;
  /** The list this was opened from, with its filters. */
  listHref?: string;
  prevHref: string | null;
  nextHref: string | null;
  /** The next hand-in still waiting for a check (where a decision goes next). */
  nextWaitingHref: string | null;
  position: number;
  total: number;
  left?: string;
}) {
  const router = useRouter();
  const goUp = useGoUp();
  const [shown, setShown] = React.useState<St>(status);
  // Kept on this device until the decision is saved. Work sent again is a new check, so it starts with no old note.
  // When the saved note or marks changed since (another phone, another admin), the saved ones show and the draft is offered.
  const startedFrom = JSON.stringify([feedback ?? "", score]);
  const noteDraft = useDraft(`admin-review-note:${viewerId}:${id}:${redoCount}`, feedback ?? "", { startedFrom });
  const { value: words, setValue: setWords, clear: clearWords } = noteDraft;
  const marksDraft = useDraft(`admin-review-marks:${viewerId}:${id}:${redoCount}`, score?.toString() ?? "", { startedFrom });
  const { value: marks, setValue: setMarks, clear: clearMarks } = marksDraft;
  const [busy, setBusy] = React.useState<null | "accept" | "redo" | "reject" | "reopen">(null);
  const [error, setError] = React.useState<string | null>(null);
  const noteBox = React.useRef<HTMLTextAreaElement>(null);
  // "Not accepted" closes the task for the student, so it alone asks once, inside the bar.
  const [sure, setSure] = React.useState(false);

  /* The work: signed links are asked for once, when the page opens. */
  const [urls, setUrls] = React.useState<Record<string, string>>({});
  const [audio, setAudio] = React.useState<string | null>(null);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const asked = React.useRef(false);
  React.useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    void (async () => {
      const got = await Promise.all(files.map(async (f) => [f.id, await getSubmissionFileUrl(f.path).catch(() => ({ url: null, error: "x" }))] as const));
      const ok: Record<string, string> = {};
      for (const [fid, r] of got) if (r.url) ok[fid] = r.url;
      setUrls(ok);
      if (got.some(([, r]) => !r.url)) setFileError("A file did not open. Reload the page; if it still does not open, ask the student to send it again.");
      if (audioPath) {
        const a = await getSubmissionAudioUrl(audioPath).catch(() => ({ url: null, error: "x" }));
        if (a.url) setAudio(a.url);
        else setFileError("The recording did not open. Reload the page to try once more.");
      }
    })();
  }, [files, audioPath]);

  const waiting = shown === "pending_review";

  async function openAgain() {
    if (busy) return;
    const noteText = words.trim();
    if (!noteText || noteText === feedback?.trim()) {
      setError("Write what to do now. The student sees this note.");
      noteBox.current?.focus();
      return;
    }
    setError(null);
    setBusy("reopen");
    const res = await reopenSubmission(id, noteText).catch(() => ({ error: "Check your internet and press the button again." }));
    setBusy(null);
    if (res.error) return setError(`Not saved. ${res.error}`);
    setShown("redo");
    clearWords();
    clearMarks();
    toast.success("Opened again. The student is asked to do it again.");
    router.refresh();
  }

  async function seeEarlier(f: FileRef) {
    await openFile(async () => {
      const r = await getSubmissionFileUrl(f.path).catch(() => ({ url: null, error: "x" }));
      if (!r.url) setFileError("This file did not open. Try again in a minute.");
      return r.url;
    });
  }

  async function decide(kind: "accept" | "redo" | "reject") {
    if (busy) return;
    const noteText = words.trim();
    if (kind !== "accept" && !noteText) {
      setError(kind === "redo" ? "Write what to change first. The student sees this note." : "Write why first. The student sees this note.");
      noteBox.current?.focus();
      return;
    }
    if (kind === "reject" && !sure) {
      setError(null);
      return setSure(true);
    }
    setSure(false);
    setError(null);
    setBusy(kind);
    const next: St = kind === "accept" ? "approved" : kind === "redo" ? "redo" : "rejected";
    setShown(next);
    const res = await (kind === "accept" ? acceptSubmission(id, { marks: marks === "" ? null : marks, feedback: noteText || null }) : kind === "redo" ? askRedo(id, noteText) : rejectSubmission(id, noteText)).catch(() => ({ error: "Check your internet and press the button again." }));
    setBusy(null);
    if (res.error) {
      setShown("pending_review");
      setError(`Not saved. ${res.error}`);
      return;
    }
    clearWords();
    clearMarks();
    toast.success(kind === "accept" ? "Accepted." : kind === "redo" ? "Sent back." : "Marked not accepted.");
    // The next one takes this one's place, so Back is always the list. After the last one: the list.
    if (nextWaitingHref) router.replace(nextWaitingHref);
    else goUp(listHref);
  }

  const nothing = !text && !linkUrl && !files.length && !audioPath;
  return (
    <>
      <article className="flex min-w-0 flex-col gap-[var(--ds-5)]">
        <p className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <Status tone={WORDS[shown].tone}>{WORDS[shown].label}</Status>
          {redoCount ? <span className="type-small text-muted-foreground">Sent again {redoCount === 1 ? "once" : `${redoCount} times`}</span> : null}
          {!waiting && score !== null ? <span className="type-small text-muted-foreground type-num">Marks: {score}</span> : null}
        </p>

        {linkUrl ? (
          <a href={linkUrl} target="_blank" rel="noopener noreferrer nofollow" className={cn(link, "inline-flex min-h-11 items-center type-body [overflow-wrap:anywhere]")}>
            {linkUrl}
          </a>
        ) : null}
        {details ? <p className="type-small font-semibold text-status-alert-fg">{details}</p> : null}
        {text ? <p className="type-reading whitespace-pre-wrap [overflow-wrap:anywhere]">{text}</p> : null}
        {note ? (
          <p className="border-l-2 border-[var(--ds-card-line)] pl-3 type-small [overflow-wrap:anywhere]">
            <span className="font-semibold">Their note: </span>
            {note}
          </p>
        ) : null}

        {files.map((f) => (
          <figure key={f.id} className="flex min-w-0 flex-col gap-1.5">
            <figcaption className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 type-small">
              <span className="font-semibold [overflow-wrap:anywhere]">{f.name}</span>
              {urls[f.id] ? (
                <a href={urls[f.id]} target="_blank" rel="noopener noreferrer" className={link}>
                  Open in a new tab
                </a>
              ) : null}
            </figcaption>
            {urls[f.id] && previewable(f) ? (
              f.format === "pdf" ? (
                <iframe src={`${urls[f.id]}#toolbar=0`} title={f.name} className="h-[70vh] min-h-80 w-full rounded-md border border-[var(--ds-card-line)] bg-background" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- signed URL, can't use next/image
                <img src={urls[f.id]} alt={f.name} className="max-h-[70vh] w-full rounded-md border border-[var(--ds-card-line)] object-contain" />
              )
            ) : null}
          </figure>
        ))}
        {audio ? <audio controls src={audio} className="w-full" /> : null}
        {fileError ? (
          <p role="alert" className="type-small text-status-alert-fg">
            {fileError}
          </p>
        ) : null}
        {nothing ? <Empty>Nothing was sent with this hand-in.</Empty> : null}

        {!waiting && feedback ? (
          <p className="border-l-2 border-link pl-3 type-small [overflow-wrap:anywhere]">
            <span className="font-semibold">Your note: </span>
            {feedback}
          </p>
        ) : null}

        {earlierFiles.length ? (
          <details className="min-w-0">
            <summary className="inline-flex min-h-11 cursor-pointer items-center type-small font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">Earlier try ({earlierFiles.length === 1 ? "1 file" : `${earlierFiles.length} files`})</summary>
            <ul className="flex min-w-0 flex-col gap-1 pb-2">
              {earlierFiles.map((f) => (
                <li key={f.id}>
                  <button type="button" className={cn(link, "min-h-11 text-left type-small [overflow-wrap:anywhere]")} onClick={() => void seeEarlier(f)}>
                    {f.name}
                  </button>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
        <EarlierDecisions list={earlier} />

        {canWrite && (shown === "rejected" || shown === "approved") ? (
          <Field label="Open it again" hint="Write what the student should do now. They can send it again.">
            <textarea ref={noteBox} rows={2} maxLength={2000} value={words === (feedback ?? "") ? "" : words} onChange={(e) => { setWords(e.target.value); if (error) setError(null); }} className={cn(control, "h-auto min-h-16 py-2 text-base md:text-sm lg:pointer-fine:h-auto")} />
          </Field>
        ) : null}
        {canWrite && waiting ? (
          <div className="flex min-w-0 flex-col gap-3">
            <UnsentWords title="Your unsent words" parts={[{ draft: noteDraft }, { draft: marksDraft, label: "Marks" }]} />
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_6rem] gap-3">
              <Field label="Note for the student" hint="Optional when you accept. Needed to send back, and for not accepted.">
                <textarea ref={noteBox} rows={3} maxLength={2000} value={words} onChange={(e) => { setWords(e.target.value); if (error) setError(null); }} className={cn(control, "h-auto min-h-24 py-2 text-base md:text-sm lg:pointer-fine:h-auto")} />
              </Field>
              <Field label="Marks">
                <input type="number" inputMode="numeric" min={0} step={1} value={marks} onChange={(e) => setMarks(e.target.value)} className={control} />
              </Field>
            </div>
            <div role="group" aria-label="Quick notes" className="flex min-w-0 flex-wrap gap-1.5">
              {REDO_NOTES.map((n) => (
                <button key={n} type="button" aria-pressed={words === n} onClick={() => { setWords(n); setError(null); }} className={cn(btn.quiet, "h-auto min-h-11 max-w-full shrink justify-start whitespace-normal py-1.5 text-left lg:pointer-fine:h-auto lg:pointer-fine:min-h-9", words === n && "border-foreground")}>
                  {n}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {!canWrite && waiting ? <p className="type-small text-muted-foreground">View only. A Super Admin checks work.</p> : null}
      </article>

      <QueueNav
        prevHref={prevHref}
        nextHref={nextHref}
        position={position}
        total={total}
        left={left}
        note={
          error ? (
            <p role="alert" className="type-small font-semibold text-status-alert-fg">
              {error}
            </p>
          ) : null
        }
      >
        {canWrite && waiting && sure ? (
          <>
            <span className="type-small font-semibold">The student is told and cannot send it again, unless you open it again.</span>
            <button type="button" className={btn.danger} disabled={busy !== null} onClick={() => void decide("reject")}>
              Yes, not accepted
            </button>
            <button type="button" className={btn.quiet} onClick={() => setSure(false)}>
              Back
            </button>
          </>
        ) : canWrite && waiting ? (
          <>
            <button type="button" className={btn.primary} disabled={busy !== null} aria-busy={busy === "accept" || undefined} onClick={() => void decide("accept")}>
              {nextWaitingHref ? "Accept and next" : "Accept"}
            </button>
            <button type="button" className={btn.quiet} disabled={busy !== null} onClick={() => void decide("redo")}>
              {DECIDE.sendBack}
            </button>
            <MoreMenu label="More answers" disabled={busy !== null} items={[{ label: "Not accepted", meta: "Closes the task. Write why in the note first.", danger: true, onSelect: () => decide("reject") }]} />
          </>
        ) : canWrite && (shown === "rejected" || shown === "approved") ? (
          <button type="button" className={btn.quiet} disabled={busy !== null} aria-busy={busy === "reopen" || undefined} onClick={() => void openAgain()}>
            {busy === "reopen" ? "Opening" : "Open it again"}
          </button>
        ) : null}
      </QueueNav>
    </>
  );
}
