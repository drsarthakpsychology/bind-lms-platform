"use client";

import { useState, useTransition } from "react";
import { SAVE_FAILED } from "@/components/ds/save";
import { useRowPatches } from "@/components/admin/optimistic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Status, Tag, btn, control, nameLink, rowList, type Tone } from "../_v2/kit";
import { MoreMenu } from "../_v2/more-menu";
import { EarlierDecisions } from "@/components/clinic/earlier-decisions";
import type { TaskDecision } from "@/lib/app-api/contract";
import { acceptMany, acceptSubmission, askRedo, getSubmissionAudioUrl, getSubmissionFileUrl, rejectSubmission, reopenSubmission } from "./actions";
import { DECIDE } from "@/lib/admin/decision-words";
import { REDO_NOTES, REVIEW_STATE_LABELS } from "./review-words";

/** One student on the lecture's roster (or a hand-in from someone no longer on it), ready to show. */
export type LectureRowView = {
  studentId: string;
  name: string;
  email: string | null;
  rollNumber: string | null;
  cohorts: string[];
  submissionId: string | null;
  state: "not_done" | "sent" | "redo" | "accepted" | "rejected" | "returned";
  sentLabel: string | null;
  late: boolean;
  link: { url: string; handle: string | null } | null;
  text: string | null;
  note: string | null;
  hasAudio: boolean;
  audioPath: string | null;
  files: { id: string; name: string; format: string | null; storagePath: string }[];
  /** Sent before "Do it again". */
  earlierFiles?: { id: string; name: string; format: string | null; storagePath: string }[];
  earlier?: TaskDecision[];
  quiz: { right: number; total: number } | null;
  score: number | null;
  feedback: string | null;
  redoCount: number;
  reviewedLabel: string | null;
  flags: { kind: string; text: string }[];
};

const TONE: Record<LectureRowView["state"], Tone> = { not_done: "quiet", sent: "warn", redo: "info", accepted: "ok", rejected: "alert", returned: "quiet" };

type Panel = "accept" | "redo" | "reject" | "reopen" | null;

/**
 * The rows of one lecture's task. Super Admins get the actions (Accept with
 * marks and feedback, Send back with a note, Not accepted with a note,
 * Reopen an accepted one) and ticks for "Accept all ticked". View-only
 * admins see everything with no buttons; the server refuses them anyway.
 */
export function LectureReviewList({ rows, canWrite, maxMarks, notReady }: { rows: LectureRowView[]; canWrite: boolean; maxMarks: number | null; notReady: boolean }) {
  const router = useRouter();
  const [ticked, setTicked] = useState<Set<string>>(new Set());
  const [bulkMsg, setBulkMsg] = useState<{ text: string; bad: boolean } | null>(null);
  const [bulkPending, startBulk] = useTransition();
  // Ticked rows show Accepted at once; if the save fails they go back.
  const bulk = useRowPatches<true>(rows);
  const tickable = rows.filter((r) => r.state === "sent" && r.submissionId);

  const toggle = (id: string) =>
    setTicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  function acceptTicked() {
    if (bulkPending) return;
    const ids = [...ticked];
    bulk.set(ids, true);
    setBulkMsg({ text: `Accepting ${ids.length}...`, bad: false });
    startBulk(async () => {
      const r = await acceptMany(ids).catch(() => ({ error: SAVE_FAILED, accepted: 0, changed: 0 }));
      if (r.error) {
        bulk.drop(ids);
        setBulkMsg({ text: `Not accepted, the rows went back. ${r.error}`, bad: true });
      } else {
        bulk.settle(ids);
        setBulkMsg({ text: `Accepted ${r.accepted}.${r.changed ? ` ${r.changed} had changed since you opened the page and were left.` : ""}`, bad: false });
        setTicked(new Set());
        router.refresh();
      }
    });
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      {canWrite && tickable.length > 0 ? (
        <div className="sticky top-[var(--top-h)] z-[3] flex min-w-0 flex-wrap items-center gap-2 border-b border-[var(--ds-hairline)] bg-background py-2">
          <label className="inline-flex min-h-11 items-center gap-2 type-small font-semibold lg:pointer-fine:min-h-9">
            <input
              type="checkbox"
              className="size-4 accent-[var(--link)]"
              checked={ticked.size > 0 && tickable.every((r) => ticked.has(r.submissionId!))}
              onChange={(e) => setTicked(e.target.checked ? new Set(tickable.map((r) => r.submissionId!)) : new Set())}
            />
            Tick all to check on this page
          </label>
          <button type="button" className={btn.primary} disabled={!ticked.size || bulkPending} onClick={acceptTicked}>
            {bulkPending ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : null}
            Accept all ticked{ticked.size ? ` (${ticked.size})` : ""}
          </button>
          {bulkMsg ? (
            <span role={bulkMsg.bad ? "alert" : "status"} className={cn("type-small", bulkMsg.bad ? "text-status-alert-fg" : "text-muted-foreground")}>
              {bulkMsg.text}
            </span>
          ) : null}
        </div>
      ) : null}
      <ul className={cn(rowList, canWrite && tickable.length > 0 && "-mt-2 border-t-0")} aria-label="Students">
        {rows.map((r) => (
          <ReviewRowItem key={r.studentId} row={r} accepting={Boolean(r.submissionId && bulk.patches.has(r.submissionId))} canWrite={canWrite} maxMarks={maxMarks} notReady={notReady} ticked={r.submissionId ? ticked.has(r.submissionId) : false} onTick={r.state === "sent" && r.submissionId ? () => toggle(r.submissionId!) : null} />
        ))}
      </ul>
    </div>
  );
}

function ReviewRowItem({ row, accepting = false, canWrite, maxMarks, notReady, ticked, onTick }: { row: LectureRowView; accepting?: boolean; canWrite: boolean; maxMarks: number | null; notReady: boolean; ticked: boolean; onTick: (() => void) | null }) {
  const router = useRouter();
  const [panel, setPanel] = useState<Panel>(null);
  const [own, setState] = useState(row.state);
  const state: LectureRowView["state"] = accepting ? "accepted" : own;
  const [marks, setMarks] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [fileUrls, setFileUrls] = useState<Record<string, string>>({});
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [showText, setShowText] = useState(false);
  // A fresh server row (after refresh) wins over the optimistic one.
  const [seen, setSeen] = useState(row.state);
  if (seen !== row.state) {
    setSeen(row.state);
    setState(row.state);
  }

  const open = (p: Panel) => {
    setError(null);
    setPanel((cur) => (cur === p ? null : p));
    if (p !== "accept") setNote("");
  };

  function run(next: LectureRowView["state"], fn: () => Promise<{ error: string | null }>) {
    if (pending) return;
    const before = own;
    setError(null);
    setState(next); // the row answers at once; rolled back on an error
    start(async () => {
      const r = await fn();
      if (r.error) {
        setState(before);
        setError(r.error);
      } else {
        setPanel(null);
        setNote("");
        setMarks("");
        router.refresh();
      }
    });
  }

  const id = row.submissionId;
  const confirm = () => {
    if (!id) return;
    if (panel === "accept") run("accepted", () => acceptSubmission(id, { marks: marks === "" ? null : marks, feedback: note }));
    else if (panel === "redo") run("redo", () => askRedo(id, note));
    else if (panel === "reject") run("rejected", () => rejectSubmission(id, note));
    else if (panel === "reopen") run("redo", () => reopenSubmission(id, note));
  };

  async function preview(f: LectureRowView["files"][number]) {
    if (fileUrls[f.id]) return;
    const r = await getSubmissionFileUrl(f.storagePath);
    if (r.error || !r.url) setError(r.error ?? "The file would not open. Try again in a minute.");
    else setFileUrls((p) => ({ ...p, [f.id]: r.url! }));
  }
  async function listen() {
    if (!row.audioPath) return;
    const r = await getSubmissionAudioUrl(row.audioPath);
    if (r.error || !r.url) setError(r.error ?? "The recording would not open. Try again in a minute.");
    else setAudioUrl(r.url);
  }

  const noteNeeded = panel === "redo" || panel === "reject" || panel === "reopen";
  const longText = (row.text ?? "").length > 280;

  return (
    <li className="flex min-w-0 flex-col gap-2 py-3.5" aria-busy={pending || undefined}>
      <div className="flex min-w-0 items-start gap-3">
        {canWrite && onTick ? (
          <input type="checkbox" className="mt-1 size-4 shrink-0 accent-[var(--link)]" checked={ticked} onChange={onTick} aria-label={`Tick ${row.name}`} />
        ) : canWrite ? (
          <span className="size-4 shrink-0" aria-hidden />
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
            <Link href={`/admin/students/${row.studentId}`} className={cn(nameLink, "type-body")}>{row.name}</Link>
            {row.cohorts.map((c) => (
              <Tag key={c}>{c}</Tag>
            ))}
            {row.rollNumber ? <span className="type-caption text-muted-foreground">{row.rollNumber}</span> : null}
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 type-small text-muted-foreground">
            <Status tone={TONE[state]}>{REVIEW_STATE_LABELS[state]}</Status>
            {row.sentLabel ? <span className="type-num">Sent {row.sentLabel}</span> : null}
            {row.late && state !== "not_done" ? <Tag tone="warn">Sent late</Tag> : null}
            {row.redoCount ? <span>Asked again {row.redoCount === 1 ? "once" : `${row.redoCount} times`}</span> : null}
            {row.score !== null ? <span className="type-num">Marks {row.score}{maxMarks !== null ? ` / ${maxMarks}` : ""}</span> : null}
          </div>
          {row.link ? (
            <p className="flex min-w-0 flex-wrap items-baseline gap-x-2 type-small">
              <a href={row.link.url} target="_blank" rel="noopener noreferrer nofollow" className="min-w-0 font-semibold text-link underline underline-offset-4 [overflow-wrap:anywhere]">
                {row.link.url.replace(/^https:\/\/(www\.)?/, "")}
              </a>
              {row.link.handle ? <span className="text-muted-foreground">Name in link: {row.link.handle}</span> : null}
            </p>
          ) : null}
          {row.flags.length ? (
            <ul className="flex min-w-0 flex-wrap gap-1.5" aria-label="Flags">
              {row.flags.map((f) => (
                <li key={f.kind + f.text}>
                  <Tag tone={f.kind === "name_not_in_link" || f.kind === "link_not_checked" || f.kind === "off_roster" ? "quiet" : "warn"}>{f.text}</Tag>
                </li>
              ))}
            </ul>
          ) : null}
          {row.quiz ? <p className="type-small type-num">Quiz: {row.quiz.right} of {row.quiz.total} right</p> : null}
          {row.text ? (
            <div className="min-w-0 type-small">
              <p className={cn("whitespace-pre-wrap rounded-md bg-[var(--ds-tint)] px-3 py-2 [overflow-wrap:anywhere]", !showText && longText && "line-clamp-4")}>{row.text}</p>
              {longText ? (
                <button type="button" className="mt-1 min-h-9 font-semibold text-link underline-offset-4 hover:underline" onClick={() => setShowText((v) => !v)} aria-expanded={showText}>
                  {showText ? "Show less" : "Read all"}
                </button>
              ) : null}
            </div>
          ) : null}
          {row.note ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">Their note: {row.note}</p> : null}
          {row.files.length ? (
            <ul className="flex min-w-0 flex-col gap-1.5">
              {row.files.map((f) => {
                const img = ["png", "jpg", "jpeg", "webp"].includes(f.format ?? "");
                const url = fileUrls[f.id];
                return (
                  <li key={f.id} className="flex min-w-0 flex-col gap-1.5">
                    <span className="flex min-w-0 items-center gap-2 type-small">
                      <span className="min-w-0 truncate">{f.name}</span>
                      {url ? (
                        <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-link underline underline-offset-4">Open</a>
                      ) : (
                        <button type="button" className={btn.ghost} onClick={() => preview(f)}>
                          <FileText aria-hidden /> {f.format === "pdf" || img ? "Preview" : "Get link"}
                        </button>
                      )}
                    </span>
                    {url && f.format === "pdf" ? <iframe src={`${url}#toolbar=0`} title={f.name} className="h-72 w-full rounded-md border border-[var(--ds-card-line)]" /> : null}
                    {/* eslint-disable-next-line @next/next/no-img-element -- signed URL */}
                    {url && img ? <img src={url} alt={f.name} className="max-h-80 rounded-md border border-[var(--ds-card-line)] object-contain" /> : null}
                  </li>
                );
              })}
            </ul>
          ) : null}
          {row.hasAudio ? (
            audioUrl ? (
              <audio controls src={audioUrl} className="w-full max-w-md" />
            ) : (
              <button type="button" className={cn(btn.quiet, "self-start")} onClick={listen}>
                Listen to recording
              </button>
            )
          ) : null}
          {row.feedback ? (
            <p className="type-small [overflow-wrap:anywhere]">
              <span className="font-semibold">Feedback{row.reviewedLabel ? ` (${row.reviewedLabel})` : ""}: </span>
              {row.feedback}
            </p>
          ) : null}

          {row.earlierFiles?.length ? (
            <details className="min-w-0">
              <summary className="inline-flex min-h-11 cursor-pointer items-center type-small font-semibold text-muted-foreground">Earlier try ({row.earlierFiles.length === 1 ? "1 file" : `${row.earlierFiles.length} files`})</summary>
              <ul className="flex min-w-0 flex-col gap-1">
                {row.earlierFiles.map((f) => (
                  <li key={f.id} className="flex min-w-0 items-center gap-2 type-small">
                    <span className="min-w-0 truncate">{f.name}</span>
                    {fileUrls[f.id] ? (
                      <a href={fileUrls[f.id]} target="_blank" rel="noopener noreferrer" className="font-semibold text-link underline underline-offset-4">Open</a>
                    ) : (
                      <button type="button" className={btn.ghost} onClick={() => preview(f)}>Get link</button>
                    )}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
          <EarlierDecisions list={row.earlier} />

          {canWrite && id && (state === "sent" || state === "accepted" || state === "rejected") ? (
            <div className="flex min-w-0 flex-wrap items-center gap-2 pt-1">
              {state === "sent" || (pending && panel !== "reopen") ? (
                <>
                  <button type="button" className={panel === "accept" ? btn.ink : btn.quiet} aria-expanded={panel === "accept"} onClick={() => open("accept")} disabled={pending}>
                    Accept
                  </button>
                  <button type="button" className={panel === "redo" ? btn.ink : btn.quiet} aria-expanded={panel === "redo"} onClick={() => open("redo")} disabled={pending || notReady} title={notReady ? "Needs a database update first" : undefined}>
                    {DECIDE.sendBack}
                  </button>
                  <MoreMenu label="More answers" disabled={pending || notReady} items={[{ label: "Not accepted", meta: "You write why next.", danger: true, onSelect: () => open("reject") }]} />
                </>
              ) : (
                <button type="button" className={panel === "reopen" ? btn.ink : btn.quiet} aria-expanded={panel === "reopen"} onClick={() => open("reopen")} disabled={pending || notReady}>
                  Reopen
                </button>
              )}
            </div>
          ) : null}

          {canWrite && panel ? (
            <div className="flex min-w-0 flex-col gap-2 rounded-md border border-[var(--ds-card-line)] p-3">
              {panel === "accept" && maxMarks !== null ? (
                <label className="flex min-w-0 flex-col gap-1 type-small font-semibold">
                  Marks (0 to {maxMarks}, optional)
                  <input type="number" inputMode="numeric" min={0} max={maxMarks} step={1} value={marks} onChange={(e) => setMarks(e.target.value)} className={cn(control, "w-28")} />
                </label>
              ) : null}
              {panel === "redo" || panel === "reopen" ? (
                <div className="flex min-w-0 flex-wrap gap-1.5" role="group" aria-label="Quick notes">
                  {REDO_NOTES.map((n) => (
                    <button key={n} type="button" className={cn(btn.quiet, "h-auto min-h-11 whitespace-normal py-1.5 text-left lg:pointer-fine:min-h-9", note === n && "border-foreground")} aria-pressed={note === n} onClick={() => setNote(n)}>
                      {n}
                    </button>
                  ))}
                </div>
              ) : null}
              <label className="flex min-w-0 flex-col gap-1 type-small font-semibold">
                {panel === "accept" ? "Feedback for the student (optional)" : "Note for the student"}
                <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={2000} className={cn(control, "h-auto py-2")} />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" className={btn.primary} onClick={confirm} disabled={pending || (noteNeeded && !note.trim())}>
                  {pending ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : null}
                  {panel === "accept" ? "Accept" : panel === "redo" ? "Send back with this note" : panel === "reject" ? "Mark not accepted" : "Reopen and ask again"}
                </button>
                <button type="button" className={btn.ghost} onClick={() => setPanel(null)} disabled={pending}>
                  Cancel
                </button>
              </div>
            </div>
          ) : null}
          {error ? (
            <p role="alert" className="type-small font-semibold text-status-alert-fg">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </li>
  );
}
