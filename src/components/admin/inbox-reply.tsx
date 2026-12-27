"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Reply, Send, Sparkles } from "lucide-react";
import { draftDoubtAnswer, replyEmailFromInbox, replyFromInbox } from "@/app/(dashboard)/admin/inbox/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useDraft } from "@/lib/hooks/use-draft";
import { PendingRing, SaveError, SavedMark, useSaveState } from "@/components/ds/save";

/**
 * Inline reply box used by the Inbox and the student profile. Closed it is one
 * "Reply" button; open it is a text box + Send. Nothing is sent until the
 * admin presses Send. Doubts also get "Draft with AI": it only fills the box
 * (marked as an AI draft) for the admin to check and edit; AI never sends.
 *
 * Send answers on the tap: the box closes and "Sending" shows in its place,
 * then "Reply sent". If it fails the box opens again with the words still in
 * it and a plain line saying why. A second Send while one is going does nothing.
 */
export function InlineReply({
  target,
  id,
  viewerId,
  label,
  canWrite,
}: {
  target: "doubt" | "email";
  id: string;
  /** Who is signed in: a draft belongs to one admin, also on a shared computer. */
  viewerId: string;
  /** Who it goes to, for the screen-reader label ("Reply to Priya"). */
  label: string;
  canWrite: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  // Kept on this device until it is sent, one for each doubt or email (the doubt's own page shares it).
  const { value: text, setValue: setText, clear: clearText } = useDraft(`admin-reply:${viewerId}:${target}:${id}`);
  const { value: ai, setValue: setAi, clear: clearAi } = useDraft(`admin-reply-ai:${viewerId}:${target}:${id}`);
  const fromAi = ai === "1";
  const setFromAi = (on: boolean) => setAi(on ? "1" : "");
  /** One key until it arrived, so a reply that was saved while its answer got lost is not posted again. */
  const key = React.useRef<string | null>(null);
  const save = useSaveState();
  const pending = save.pending;
  const [drafting, startDraft] = React.useTransition();
  const boxId = `reply-${target}-${id}`;

  if (!canWrite) return null;
  if (!open) {
    return (
      <span className="inline-flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" className="pointer-coarse:min-h-11" onClick={() => !pending && setOpen(true)} aria-disabled={pending || undefined} aria-expanded={false}>
          <Reply aria-hidden /> Reply
        </Button>
        {pending ? (
          <span role="status" className="inline-flex items-center gap-1.5 type-small text-muted-foreground">
            <PendingRing delayMs={0} /> Sending
          </span>
        ) : save.status === "saved" ? (
          <SavedMark>Reply sent</SavedMark>
        ) : null}
      </span>
    );
  }

  return (
    <form
      id={boxId}
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (pending || !text.trim()) return;
        const sent = text;
        setOpen(false);
        const k = (key.current ??= crypto.randomUUID());
        void save
          .run(() => (target === "doubt" ? replyFromInbox(id, sent, k) : replyEmailFromInbox(id, sent)))
          .then((ok) => {
            if (!ok) return setOpen(true);
            key.current = null;
            clearText();
            clearAi();
            toast.success("Reply sent");
            router.refresh();
          });
      }}
    >
      <label htmlFor={`${boxId}-text`} className="sr-only">
        {label}
      </label>
      <Textarea
        id={`${boxId}-text`}
        rows={4}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write your reply"
        autoFocus
        aria-describedby={fromAi ? `${boxId}-ai` : undefined}
        className="min-h-28 text-base"
      />
      {fromAi ? (
        <p id={`${boxId}-ai`} className="flex items-center gap-1.5 text-caption text-muted-foreground" role="status">
          <Sparkles className="size-3.5 shrink-0" aria-hidden /> AI draft. Check the facts and edit it before you send.
        </p>
      ) : null}
      <SaveError message={save.status === "error" ? `Not sent. ${save.error}` : null} />
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm" className="pointer-coarse:min-h-11" disabled={pending || drafting || !text.trim()}>
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />} {pending ? "Sending…" : "Send reply"}
        </Button>
        {target === "doubt" ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="pointer-coarse:min-h-11"
            disabled={pending || drafting}
            onClick={() => {
              // No question first: the draft goes in, and Undo on the toast brings back what was written.
              const before = text;
              const wasAi = fromAi;
              startDraft(async () => {
                const r = await draftDoubtAnswer(id).catch(() => ({ error: "Could not reach the server. Your words are still here.", text: undefined }));
                if (r.error || !r.text) return void toast.error(r.error ?? "No draft came back. Write the reply yourself, or press Draft with AI again.");
                setText(r.text);
                setFromAi(true);
                if (before.trim()) toast("The draft replaced what you wrote.", { duration: 8000, action: { label: "Undo", onClick: () => { setText(before); setFromAi(wasAi); } } });
              });
            }}
          >
            {drafting ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />} {drafting ? "Drafting…" : "Draft with AI"}
          </Button>
        ) : null}
        <Button type="button" variant="ghost" size="sm" className="pointer-coarse:min-h-11" disabled={pending} onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
