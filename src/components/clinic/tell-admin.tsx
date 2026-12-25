"use client";

import * as React from "react";

import { labelClass, quietButton } from "@/components/ds/parts";
import { cn } from "@/lib/utils";
import { FORM_WORDS } from "./away-cal";

/** Sends the admin a private note through Doubts and concerns (the subject is filled in: "OPD form problem"). */
export type TellAdminSend = (text: string) => Promise<{ error: string | null }>;

/**
 * "Problem filling this? Tell the admin": a small link under the OPD form. It
 * opens one box; Send files a private concern for the admin (the existing
 * Doubts system), so it works even inside the must-fill pop-up.
 */
export function TellAdmin({ send, words = FORM_WORDS.problem }: { send: TellAdminSend; /** The link that opens the box. */ words?: string }) {
  const id = React.useId();
  const [open, setOpen] = React.useState(false);
  const [text, setText] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  async function go() {
    if (text.trim().length < 3) return setMsg({ ok: false, text: FORM_WORDS.problemShort });
    setBusy(true);
    setMsg(null);
    const r = await send(text.trim()).catch(() => ({ error: "Could not send. Check your connection and try again." }));
    setBusy(false);
    if (r.error) return setMsg({ ok: false, text: r.error });
    setText("");
    setOpen(false);
    setMsg({ ok: true, text: FORM_WORDS.problemSent });
  }
  return (
    <div className="flex min-w-0 flex-col gap-2" data-testid="opd-tell-admin">
      {!open ? (
        <button type="button" className="w-fit text-left type-small font-semibold text-link underline-offset-4 hover:underline" onClick={() => setOpen(true)} data-testid="opd-tell-admin-open">
          {words}
        </button>
      ) : (
        <div className="flex min-w-0 flex-col gap-2">
          <label htmlFor={`${id}-t`} className={labelClass}>
            {FORM_WORDS.problemLabel}
          </label>
          <textarea id={`${id}-t`} value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={2000} className="min-h-24 w-full rounded-[6px] border border-[var(--ds-card-line)] bg-background px-3 py-2 type-body" data-testid="opd-tell-admin-text" />
          <div className="flex min-w-0 flex-wrap gap-2">
            <button type="button" className={quietButton} disabled={busy} onClick={() => void go()} data-testid="opd-tell-admin-send">
              {busy ? "Sending" : FORM_WORDS.problemSend}
            </button>
            <button type="button" className={cn(quietButton, "border-transparent")} disabled={busy} onClick={() => setOpen(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {msg ? (
        <p role={msg.ok ? "status" : "alert"} className={cn("type-small", msg.ok ? "text-status-success-fg" : "text-status-alert-fg")}>
          {msg.text}
        </p>
      ) : null}
    </div>
  );
}
