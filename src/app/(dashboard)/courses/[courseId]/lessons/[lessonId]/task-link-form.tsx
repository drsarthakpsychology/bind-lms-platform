"use client";

import * as React from "react";
import { Check, ClipboardPaste, ExternalLink, Loader2 } from "lucide-react";

import { checkPostLink, type PostLinkKind } from "@/lib/course/post-link";
import { fieldClass, labelClass, primaryButton, quietButton, textButton } from "@/components/ds/parts";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/haptics";
import { submitLinkAssignment } from "./actions";
import { wouldBeLate } from "@/lib/course/task-words";
import { OFFLINE, type SendHooks } from "@/lib/course/task-send";

/** The link as a short line to read: host and path, no https. */
export function shortLink(url: string): string {
  return url.replace(/^https?:\/\//i, "").replace(/^www\./i, "");
}

/**
 * A post link for a LinkedIn or external link task: paste, a live check with
 * the same messages the server gives, Send. After sending, the link as a row
 * that opens in a new tab, and "Change link" while the task allows it.
 *
 * The typed link is kept when a send fails, with the server's sentence under it.
 */
export function TaskLinkForm({
  assignmentId,
  kind,
  sentLink,
  canChange,
  startOpen,
  dueAt,
  hooks,
  label = "Paste your post link",
}: {
  assignmentId: string;
  kind: PostLinkKind;
  /** The link already sent (or being sent), else null. */
  sentLink: string | null;
  /** The server lets the student change it now. */
  canChange: boolean;
  /** Show the field even though a link was sent (Do it again). */
  startOpen?: boolean;
  dueAt: string | null;
  hooks: SendHooks;
  label?: string;
}) {
  const id = React.useId();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [value, setValue] = React.useState(startOpen && sentLink ? sentLink : "");
  const [editing, setEditing] = React.useState(!sentLink || Boolean(startOpen));
  const [sending, setSending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [pasteHint, setPasteHint] = React.useState<string | null>(null);
  const [nudge, setNudge] = React.useState(0);

  const trimmed = value.trim();
  const check = trimmed ? checkPostLink(trimmed, kind) : null;
  // The server's sentence wins until the student changes the link.
  const message = error ?? (check && !check.ok ? check.message : null);

  async function paste() {
    haptic("tap");
    setPasteHint(null);
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setValue(text.trim());
        setError(null);
      }
      inputRef.current?.focus();
    } catch {
      setPasteHint("Press and hold in the box, then choose Paste.");
      inputRef.current?.focus();
    }
  }

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    if (sending) return;
    const c = checkPostLink(trimmed, kind);
    if (!c.ok) {
      setError(c.message);
      setNudge((n) => n + 1);
      haptic("warning");
      inputRef.current?.focus();
      return;
    }
    haptic("tap");
    setError(null);
    setSending(true);
    setEditing(false);
    hooks.begin({ state: "sent", isLate: wouldBeLate(dueAt, Date.now()), linkUrl: c.url });
    let failure: string | null = null;
    try {
      const r = await submitLinkAssignment(assignmentId, c.url);
      failure = r.error;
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
    hooks.done();
  }

  if (!editing && sentLink) {
    return (
      <div className="flex min-w-0 flex-col gap-2">
        <a
          href={sentLink}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="ds-press group/link -mx-2 flex min-h-14 min-w-0 items-center gap-3 rounded-lg px-2 outline-hidden hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="type-small text-muted-foreground">Your link</span>
            <span className="type-body font-semibold text-link [overflow-wrap:anywhere]">{shortLink(sentLink)}</span>
          </span>
          {sending ? <Loader2 className="size-5 shrink-0 animate-spin text-muted-foreground motion-reduce:animate-none" aria-label="Sending" /> : <ExternalLink className="size-5 shrink-0 text-muted-foreground" aria-hidden />}
        </a>
        {canChange && !sending ? (
          <button
            type="button"
            className={cn(textButton, "self-start")}
            onClick={() => {
              setValue(sentLink);
              setError(null);
              setEditing(true);
              requestAnimationFrame(() => inputRef.current?.focus());
            }}
          >
            Change link
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={send} noValidate className="flex min-w-0 flex-col gap-2">
      <label htmlFor={`${id}-link`} className={labelClass}>
        {label}
      </label>
      <div className="flex min-w-0 gap-2">
        <input
          ref={inputRef}
          id={`${id}-link`}
          name="link"
          type="url"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="send"
          placeholder={kind === "linkedin" ? "https://www.linkedin.com/posts/..." : "https://..."}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
          aria-invalid={message ? true : undefined}
          aria-describedby={message || pasteHint ? `${id}-msg` : undefined}
          className={cn(fieldClass, "flex-1")}
        />
        <button type="button" onClick={paste} className={cn(quietButton, "min-h-12 shrink-0")} aria-label="Paste from clipboard">
          <ClipboardPaste aria-hidden />
          <span className="max-sm:sr-only">Paste</span>
        </button>
      </div>
      <div id={`${id}-msg`} aria-live="polite" className="min-h-5">
        {message ? (
          <p key={nudge} role="alert" className="ds-nudge type-small text-status-alert-fg [overflow-wrap:anywhere]">
            {message}
          </p>
        ) : check?.ok ? (
          <p className="inline-flex items-center gap-1.5 type-small text-muted-foreground">
            <Check className="size-4 text-status-ok" aria-hidden /> Ready to send
          </p>
        ) : pasteHint ? (
          <p className="type-small text-muted-foreground">{pasteHint}</p>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <button type="submit" className={cn(primaryButton, "max-sm:w-full")} aria-busy={sending || undefined}>
          {sending ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : null}
          {sending ? "Sending" : sentLink ? "Send new link" : "Send"}
        </button>
        {sentLink && !startOpen ? (
          <button
            type="button"
            className={textButton}
            onClick={() => {
              setEditing(false);
              setError(null);
            }}
          >
            Keep the old link
          </button>
        ) : null}
      </div>
    </form>
  );
}
