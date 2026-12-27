"use client";

import * as React from "react";
import { Send } from "lucide-react";

import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { byName } from "@/lib/admin/find";
import { cn } from "@/lib/utils";
import { controlV2 } from "./filter-bar";

/**
 * The shared "message those who have not done X" sheet. Give it the people
 * and a first draft; it shows who will get it, lets the admin change the words
 * or untick someone, and sends through the notification sender the product
 * already has (the bell inside VIBHA and the phone notice, with an email copy
 * if ticked). It writes nothing itself: `notify` is the existing server action
 * (`sendNotificationAction` in admin/emails/notify-actions.ts).
 *
 * The list is frozen when the sheet opens, so a live screen refreshing behind
 * it cannot change who gets the message between reading and pressing Send.
 */

export type RemindPerson = { id: string; name: string | null; detail?: string | null };

/** The shape of the existing notification action (structural, so this file does not import server code). */
export type RemindNotify = (input: { userIds: string[]; title: string; html: string; alsoEmail: boolean }) => Promise<{ error: string | null; created: number; emailed: number; emailFailed: number }>;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Plain typed text to the simple formatted message the sender takes: a blank line starts a new paragraph. */
export function textToHtml(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

const people = (n: number) => `${n} ${n === 1 ? "student" : "students"}`;

/** "Asha, Dev, Meera and 29 more" */
export function nameLine(list: readonly RemindPerson[], max = 3): string {
  const names = list.map((p) => p.name?.trim() || "Student");
  if (names.length <= max) return names.join(", ");
  return `${names.slice(0, max).join(", ")} and ${names.length - max} more`;
}

export type RemindSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Who it is for, in the admin's words: "not marked in", "have not chosen OPD days". */
  who: string;
  audience: readonly RemindPerson[];
  defaultTitle: string;
  defaultText: string;
  notify: RemindNotify;
};

export function RemindSheet(props: RemindSheetProps) {
  return (
    <MobileBottomSheet open={props.open} onOpenChange={props.onOpenChange} title="Send a message" description={`To students who ${props.who}.`} className="mx-auto max-w-xl">
      {/* Mounted fresh each time it opens: the draft and the frozen list start clean. */}
      {props.open ? <Body {...props} /> : null}
    </MobileBottomSheet>
  );
}

const fieldLabel = "type-small font-semibold";

function Body({ onOpenChange, audience, defaultTitle, defaultText, notify }: RemindSheetProps) {
  const id = React.useId();
  const [list] = React.useState(() => [...audience].sort(byName));
  const [off, setOff] = React.useState<Set<string>>(new Set());
  const [title, setTitle] = React.useState(defaultTitle);
  const [text, setText] = React.useState(defaultText);
  const [alsoEmail, setAlsoEmail] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const [sent, setSent] = React.useState<{ n: number; emailed: number; emailFailed: number; asked: number; names: RemindPerson[]; alsoEmail: boolean } | null>(null);
  const lock = React.useRef(false);

  const to = list.filter((p) => !off.has(p.id));
  const ready = to.length > 0 && title.trim() !== "" && text.trim() !== "";

  const send = async () => {
    if (lock.current || !ready) return;
    lock.current = true;
    setBusy(true);
    setErr(null);
    const r = await notify({ userIds: to.map((p) => p.id), title: title.trim(), html: textToHtml(text), alsoEmail }).catch(() => ({ error: "Could not reach the server. Nothing was sent. Try again.", created: 0, emailed: 0, emailFailed: 0 }));
    lock.current = false;
    setBusy(false);
    if (r.error) return setErr(r.error);
    setSent({ n: r.created, emailed: r.emailed, emailFailed: r.emailFailed, asked: to.length, names: to, alsoEmail });
  };

  if (sent) {
    return (
      <div className="flex min-w-0 flex-col gap-3 pb-2">
        <p role="status" className="type-body font-semibold">
          Sent to {people(sent.n)}.
        </p>
        {sent.n < sent.asked ? <p className="type-small text-muted-foreground">{sent.asked - sent.n} did not get it (blocked accounts, or test mode is on).</p> : null}
        {sent.alsoEmail ? (
          <p className={cn("type-small", sent.emailFailed ? "text-status-alert-fg" : "text-muted-foreground")}>
            Emailed {sent.emailed}.{sent.emailFailed ? ` ${sent.emailFailed} emails did not send: see Messages, Failed.` : ""}
          </p>
        ) : null}
        <details className="min-w-0 type-small">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-link outline-none focus-visible:ring-2 focus-visible:ring-ring">Who it went to</summary>
          <ul className="max-h-48 overflow-y-auto border-y border-[var(--ds-hairline)] py-1">
            {sent.names.map((p) => (
              <li key={p.id} className="py-1 [overflow-wrap:anywhere]">
                {p.name?.trim() || "Student"}
              </li>
            ))}
          </ul>
        </details>
        <button type="button" onClick={() => onOpenChange(false)} className="inline-flex h-11 items-center justify-center self-start rounded-md border border-foreground bg-foreground px-4 type-small font-semibold text-background outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring">
          Done
        </button>
      </div>
    );
  }

  if (!list.length) {
    return <p className="pb-2 type-small text-muted-foreground">No one to message.</p>;
  }

  return (
    <form
      className="flex min-w-0 flex-col gap-4 pb-2"
      onSubmit={(e) => {
        e.preventDefault();
        void send();
      }}
    >
      <details className="min-w-0">
        <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-x-2 type-small outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="font-semibold type-num">Goes to {people(to.length)}</span>
          <span className="min-w-0 text-muted-foreground [overflow-wrap:anywhere]">{to.length ? nameLine(to) : "Tick at least one."}</span>
          <span className="font-semibold text-link">Change</span>
        </summary>
        <ul aria-label="Who gets it" className="max-h-56 overflow-y-auto border-y border-[var(--ds-hairline)]">
          {list.map((p) => (
            <li key={p.id}>
              <label className="flex min-h-11 min-w-0 cursor-pointer items-center gap-3 type-small">
                <input
                  type="checkbox"
                  className="size-4 shrink-0"
                  checked={!off.has(p.id)}
                  onChange={() =>
                    setOff((s) => {
                      const n = new Set(s);
                      if (n.has(p.id)) n.delete(p.id);
                      else n.add(p.id);
                      return n;
                    })
                  }
                />
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{p.name?.trim() || "Student"}</span>
                {p.detail ? <span className="shrink-0 text-muted-foreground">{p.detail}</span> : null}
              </label>
            </li>
          ))}
        </ul>
      </details>

      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={`${id}-t`} className={fieldLabel}>
          Title
        </label>
        <input id={`${id}-t`} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} className={cn(controlV2, "text-base md:text-sm")} />
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={`${id}-m`} className={fieldLabel}>
          Message
        </label>
        <textarea id={`${id}-m`} value={text} onChange={(e) => setText(e.target.value)} rows={5} maxLength={1200} className={cn(controlV2, "h-auto min-h-28 resize-y py-2 text-base leading-relaxed md:text-sm lg:pointer-fine:h-auto")} />
      </div>

      <label className="flex min-h-11 min-w-0 cursor-pointer items-start gap-3 type-small">
        <input type="checkbox" className="mt-0.5 size-4 shrink-0" checked={alsoEmail} onChange={(e) => setAlsoEmail(e.target.checked)} />
        <span className="min-w-0">
          <span className="block font-semibold">Also email it</span>
          <span className="block text-muted-foreground">It always goes to the bell inside VIBHA and to the phone app. Emails count toward the daily email limit.</span>
        </span>
      </label>

      {err ? (
        <p role="alert" className="rounded-md bg-status-alert-bg px-3 py-2.5 type-small text-status-alert-fg [overflow-wrap:anywhere]">
          {err}
        </p>
      ) : null}

      <div className="flex min-w-0 flex-wrap gap-2">
        <button
          type="submit"
          disabled={busy || !ready}
          aria-busy={busy}
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-md border-[1.5px] border-foreground bg-primary px-4 type-small font-bold text-primary-foreground outline-none hover:brightness-95 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-4"
        >
          <Send aria-hidden /> {busy ? "Sending..." : `Send to ${people(to.length)}`}
        </button>
        <button type="button" disabled={busy} onClick={() => onOpenChange(false)} className="inline-flex h-11 items-center justify-center rounded-md px-3 type-small font-semibold outline-none hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-45">
          Cancel
        </button>
      </div>
    </form>
  );
}
