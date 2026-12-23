"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

import { countWords, wordProblem } from "@/lib/course/words";
import { DetailsFound } from "@/components/forms/details-found";
import type { PatientDetail } from "@/lib/privacy/patient-details";
import { fieldClass, labelClass, primaryButton, textButton } from "@/components/ds/parts";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/haptics";
import { submitTextAssignment } from "./actions";
import { wouldBeLate } from "@/lib/course/task-words";
import { OFFLINE, type SendHooks } from "@/lib/course/task-send";
import { useDraft } from "@/lib/hooks/use-draft";

/** Where an unsent written answer is kept on this device: one per student, per task. */
export const taskDraftKey = (viewerId: string, assignmentId: string) => `task-text:${viewerId}:${assignmentId}`;

/** "Aim for 200 to 400 words", "At least 200 words", "Up to 400 words", or null. */
export function limitLine(minWords: number | null, maxWords: number | null): string | null {
  if (minWords && maxWords) return `Aim for ${minWords} to ${maxWords} words.`;
  if (minWords) return `At least ${minWords} words.`;
  if (maxWords) return `Up to ${maxWords} words.`;
  return null;
}

/**
 * A written answer: one text area with a live word count and the same
 * word-limit sentence the server gives. After sending, the answer stays
 * readable, with "Change answer" while the task allows it.
 *
 * What the student types is kept on this device as they type (per student, per
 * task), comes back when they return, and is removed only after a send that
 * saved. A failed send, a closed tab or a reload never loses it.
 */
export function TaskTextForm({
  assignmentId,
  viewerId,
  sentText,
  canChange,
  startOpen,
  final,
  minWords,
  maxWords,
  dueAt,
  hooks,
  label = "Your answer",
}: {
  assignmentId: string;
  /** The signed-in student, so a shared computer never shows one student's draft to another. */
  viewerId: string;
  sentText: string | null;
  canChange: boolean;
  startOpen?: boolean;
  /**
   * The task is finished for good (accepted or rejected): any draft left on the device is removed.
   * Never set for a task that is only closed for now (due time passed, sent once, returned): an admin
   * can reopen those, so the draft stays stored, unseen, and comes back when the task can be sent again.
   */
  final?: boolean;
  minWords: number | null;
  maxWords: number | null;
  dueAt: string | null;
  hooks: SendHooks;
  label?: string;
}) {
  const id = React.useId();
  const areaRef = React.useRef<HTMLTextAreaElement>(null);
  const draft = useDraft(taskDraftKey(viewerId, assignmentId));
  // Typed here, or brought back from an earlier visit: the draft wins. Otherwise the box starts from what was sent.
  const [touched, setTouched] = React.useState(false);
  const value = touched || draft.value ? draft.value : (sentText ?? "");
  const unsent = draft.restored && Boolean(draft.value.trim()) && draft.value.trim() !== (sentText ?? "").trim();
  const [editing, setEditing] = React.useState(!sentText || Boolean(startOpen));
  const [sending, setSending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [patient, setPatient] = React.useState<PatientDetail[] | null>(null);
  const [nudge, setNudge] = React.useState(0);
  // Sent back to do again, with unsent changes from an earlier visit: the sent answer shows first and the changes are offered, as everywhere else.
  const [resumed, setResumed] = React.useState(false);
  const parked = Boolean(startOpen) && Boolean(sentText) && unsent && !touched && !resumed && !sending;

  // Only a task that is finished for good drops its draft. A closed one keeps it for when it reopens.
  const { restored, value: kept, clear } = draft;
  React.useEffect(() => {
    if (final && restored && kept) clear();
  }, [final, restored, kept, clear]);

  const words = countWords(value);
  const problem = value.trim() ? wordProblem(value, { minWords, maxWords }) : null;
  const overMax = maxWords ? words > maxWords : false;
  const limits = limitLine(minWords, maxWords);

  async function send(e?: React.FormEvent, falseAlarm = false) {
    e?.preventDefault();
    if (sending) return;
    const text = value.trim();
    const stop = !text ? "Write your answer before sending." : wordProblem(text, { minWords, maxWords });
    if (stop) {
      setError(stop);
      setNudge((n) => n + 1);
      haptic("warning");
      areaRef.current?.focus();
      return;
    }
    haptic("tap");
    setError(null);
    setPatient(null);
    setSending(true);
    setEditing(false);
    hooks.begin({ state: "sent", isLate: wouldBeLate(dueAt, Date.now()), text });
    let failure: string | null = null;
    try {
      const fd = new FormData();
      fd.set("textContent", text);
      if (falseAlarm) fd.set("falseAlarm", "1");
      const r = await submitTextAssignment(assignmentId, { error: null }, fd);
      failure = r.error;
      if (r.patient) setPatient(r.patient);
    } catch {
      failure = OFFLINE;
    }
    setSending(false);
    if (failure) {
      hooks.fail();
      setEditing(true);
      setError(failure);
      setNudge((n) => n + 1);
      haptic("warning");
      return;
    }
    haptic("success");
    // Saved: the draft has done its job.
    draft.clear();
    setTouched(false);
    hooks.done();
  }

  if (parked || (!editing && (sentText || sending))) {
    const shown = sentText ?? value;
    const waiting = parked || (!sending && canChange && unsent);
    return (
      <div className="flex min-w-0 flex-col gap-2">
        <p className="type-small text-muted-foreground">Your answer</p>
        <p className={cn("whitespace-pre-wrap border-l-2 border-[var(--ds-card-line)] pl-3 type-reading [overflow-wrap:anywhere]", sending && "opacity-70")}>{shown}</p>
        {sending ? (
          <p className="inline-flex items-center gap-1.5 type-small text-muted-foreground">
            <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> Sending
          </p>
        ) : canChange || parked ? (
          <button
            type="button"
            className={cn(textButton, "self-start")}
            onClick={() => {
              setError(null);
              setResumed(true);
              setEditing(true);
              requestAnimationFrame(() => areaRef.current?.focus());
            }}
          >
            {waiting ? "Carry on with your changes" : "Change answer"}
          </button>
        ) : null}
        {waiting ? <p className="type-small text-muted-foreground">You have changes you have not sent yet. They are kept on this device.</p> : null}
        {parked ? (
          <button
            type="button"
            className={cn(textButton, "self-start")}
            onClick={() => {
              draft.clear();
              setError(null);
              setEditing(true);
            }}
          >
            Start from what I sent
          </button>
        ) : null}
      </div>
    );
  }

  const message = error ?? null;
  return (
    <form onSubmit={(e) => void send(e)} noValidate className="flex min-w-0 flex-col gap-2">
      <label htmlFor={`${id}-text`} className={labelClass}>
        {label}
      </label>
      <textarea
        ref={areaRef}
        id={`${id}-text`}
        name="textContent"
        rows={8}
        value={value}
        onChange={(e) => {
          setTouched(true);
          draft.setValue(e.target.value);
          setError(null);
          setPatient(null);
        }}
        aria-invalid={message || overMax ? true : undefined}
        aria-describedby={`${id}-count`}
        className={cn(fieldClass, "min-h-44 resize-y leading-relaxed")}
      />
      <div id={`${id}-count`} className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p aria-live="polite" className={cn("type-small type-num", overMax ? "font-semibold text-status-alert-fg" : "text-muted-foreground")}>
          {words === 1 ? "1 word" : `${words} words`}
          {limits && !problem ? <span className="text-muted-foreground">. {limits}</span> : null}
        </p>
        {unsent ? <p className="type-small text-muted-foreground">Kept on this device until you send.</p> : null}
      </div>
      {patient ? (
        <DetailsFound found={patient} busy={sending} onFalseAlarm={() => void send(undefined, true)} />
      ) : message ? (
        <p key={nudge} role="alert" className="ds-nudge type-small text-status-alert-fg [overflow-wrap:anywhere]">
          {message}
        </p>
      ) : problem ? (
        <p className={cn("type-small [overflow-wrap:anywhere]", overMax ? "text-status-alert-fg" : "text-muted-foreground")}>{problem}</p>
      ) : null}
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <button type="submit" className={cn(primaryButton, "max-sm:w-full")} aria-busy={sending || undefined}>
          {sending ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : null}
          {sending ? "Sending" : sentText ? "Send again" : "Send"}
        </button>
        {sentText && !startOpen ? (
          <button
            type="button"
            className={textButton}
            onClick={() => {
              draft.clear();
              setTouched(false);
              setEditing(false);
              setError(null);
            }}
          >
            Keep what I sent
          </button>
        ) : null}
      </div>
    </form>
  );
}
