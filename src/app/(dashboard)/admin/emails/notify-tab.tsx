"use client";

import * as React from "react";
import { Bell, Loader2, Mail, Send } from "lucide-react";
import { RichEditor } from "@/components/admin/rich-editor";
import { RecipientPicker } from "./recipient-picker";
import { sendNotificationAction } from "./notify-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sanitizeRich } from "@/lib/email/rich-html";
import type { NotifyBatch } from "@/lib/notify/send";
import { cn } from "@/lib/utils";
import { Ask } from "../_v2/ask";
import { Empty, Notice, table } from "../_v2/kit";

const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/**
 * Messages → Notifications. Write a short note like a chat, or format it, pick
 * students (or a whole cohort), and it lands on their bell. Tick "Also email
 * it" to send the same message by email. Below: what was sent and how many
 * opened it.
 */
export function NotifyTab({ batches, ready, canWrite, initialTo = [], initialTitle = "", initialText = "", v2 = false }: { batches: NotifyBatch[]; ready: boolean; canWrite: boolean; initialTo?: string[]; /** A title to start with, from the page that opened this. */ initialTitle?: string; /** A first draft of the message, plain text. */ initialText?: string; /** Admin v2: no own title, hairlines instead of boxes, sent list as a table. */ v2?: boolean }) {
  const [title, setTitle] = React.useState(initialTitle);
  // Plain text from the address: escaped, so it can never bring its own tags.
  const [draft, setDraft] = React.useState(() => (initialText.trim() ? `<p>${initialText.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>` : ""));
  const [html, setHtml] = React.useState(draft);
  const [key, setKey] = React.useState(0);
  const [alsoEmail, setAlsoEmail] = React.useState(false);
  const [selected, setSelected] = React.useState<Set<string>>(() => new Set(initialTo));
  const [busy, setBusy] = React.useState(false);
  const [asking, setAsking] = React.useState(false);
  /** "Batch 2", when the ticked students are exactly one whole batch. */
  const [group, setGroup] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<{ ok: boolean; text: string } | null>(null);
  const hasText = html.replace(/<[^>]*>/g, "").trim().length > 0;
  const preview = React.useDeferredValue(sanitizeRich(html));

  /** More than one student: say who and what first. A sent message cannot be taken back. */
  function press() {
    if (busy) return;
    if (selected.size > 1) setAsking(true);
    else void send();
  }

  async function send() {
    if (busy) return;
    setAsking(false);
    setBusy(true);
    setResult(null);
    const r = await sendNotificationAction({ recipientEmails: [...selected], title, html, alsoEmail }).catch(() => null);
    if (!r) {
      setBusy(false);
      return setResult({ ok: false, text: "No answer from the server. Look under Sent below before you send it again." });
    }
    setBusy(false);
    if (r.error) setResult({ ok: false, text: r.error });
    else {
      setResult({ ok: true, text: `Sent to ${r.created} student${r.created === 1 ? "" : "s"}.${alsoEmail ? ` Emailed ${r.emailed}${r.emailQueued ? `, ${r.emailQueued} waiting for tomorrow` : ""}${r.emailFailed ? `, ${r.emailFailed} emails failed (see Failed)` : ""}.` : ""}` });
      setTitle("");
      setDraft("");
      setHtml("");
      setKey((k) => k + 1);
      setSelected(new Set());
    }
  }

  return (
    <div className={v2 ? "flex min-w-0 flex-col gap-6" : "space-y-6 p-4 sm:p-6"}>
      {v2 ? (
        <p className="max-w-[72ch] type-small text-muted-foreground">A message on the student&apos;s bell inside VIBHA. They open it, read it and close it; you see how many opened it.</p>
      ) : (
        <header>
          <h1 className="text-h1">Notifications</h1>
          <p className="mt-1 text-small text-muted-foreground">A message on the student&apos;s bell inside VIBHA. They open it, read it and close it; you see how many opened it.</p>
        </header>
      )}
      {!ready ? (
        v2 ? (
          <Notice tone="alert">One database update is needed before students can receive these: run 2026_11_admin_redesign.sql in Supabase, SQL Editor.</Notice>
        ) : (
          <p role="alert" className="rounded-xl border-2 border-destructive bg-status-alert-bg p-3 text-sm font-semibold text-status-alert-fg">
            One database update is needed before students can receive these: run <code>2026_11_admin_redesign.sql</code> in Supabase → SQL Editor.
          </p>
        )
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="min-w-0 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="notify-title">Title</Label>
            <Input id="notify-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} placeholder="e.g. Live session moved to 7 pm today" />
          </div>
          <div className="space-y-1.5">
            <span className="text-sm font-semibold">Message</span>
            <RichEditor key={key} initialHtml={draft} onChange={setHtml} minHeight="9rem" placeholder="Type it like a chat. Use the buttons for bold, lists or links." ariaLabel="Notification message" />
          </div>
          <label className={v2 ? "flex min-h-11 items-start gap-3 py-1 type-small" : "flex items-start gap-2 rounded-xl border-2 border-foreground/15 bg-card p-3 text-sm"}>
            <input type="checkbox" className="mt-0.5 size-4 accent-primary" checked={alsoEmail} onChange={(e) => setAlsoEmail(e.target.checked)} />
            <span>
              <span className="flex items-center gap-1.5 font-bold"><Mail className="size-4" aria-hidden /> Also email it</span>
              <span className={v2 ? "block text-muted-foreground" : "text-caption text-muted-foreground"}>Same message by email, with a link back to it. Counts toward the daily email limit.</span>
            </span>
          </label>
          <div className={v2 ? "border-t border-[var(--ds-hairline)] pt-4" : "rounded-xl border-2 border-foreground/15 bg-card p-4"}>
            <h2 className={v2 ? "mb-3 type-h3" : "mb-3 text-small font-bold"}>Who gets it</h2>
            <RecipientPicker selected={selected} onChange={setSelected} onGroup={setGroup} />
          </div>
          {canWrite ? (
            <Button onClick={press} disabled={busy || !title.trim() || !hasText || selected.size === 0}>
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
              {selected.size ? `Send to ${selected.size} ${selected.size === 1 ? "student" : "students"}` : "Send"}
            </Button>
          ) : (
            <p className={v2 ? "type-small text-muted-foreground" : "text-caption text-muted-foreground"}>View Admins can read but not send.</p>
          )}
          <Ask
            open={asking}
            title={`Send to ${selected.size} students?`}
            body={`"${title.trim()}" goes to ${group ? `everyone in ${group}` : `the ${selected.size} students you ticked`}${alsoEmail ? ", by email too" : ""}. It starts: "${html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim().slice(0, 90)}". It cannot be taken back.`}
            confirm={`Send to ${selected.size}`}
            busy={busy}
            onConfirm={() => void send()}
            onClose={() => setAsking(false)}
          />
          {result ? (
            <p role="status" className={cn("rounded-xl border-2 p-3 text-sm font-semibold", result.ok ? "border-foreground bg-status-success-bg" : "border-destructive bg-status-alert-bg text-status-alert-fg")}>{result.text}</p>
          ) : null}
        </div>

        <aside className="space-y-2">
          <span className="text-sm font-semibold">What the student sees</span>
          <div data-keep={v2 ? "" : undefined} className={v2 ? "rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card p-4" : "rounded-2xl border-2 border-foreground bg-card p-4 hard-shadow-sm"}>
            <p className="flex items-center gap-2 text-caption font-bold text-link"><Bell className="size-4" aria-hidden /> VIBHA · now</p>
            <p className="mt-1 font-bold break-words">{title || "Your title"}</p>
            {preview ? (
              <div className="mt-2 text-sm leading-relaxed break-words [&_a]:font-bold [&_a]:text-link [&_a]:underline [&_h2]:font-bold [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5" dangerouslySetInnerHTML={{ __html: preview }} />
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">Your message…</p>
            )}
          </div>
        </aside>
      </div>

      {v2 ? (
        <section aria-label="Sent notifications" className="flex min-w-0 flex-col gap-2">
          <h2 className="type-h3">Sent</h2>
          {batches.length ? (
            <table className={table.root}>
              <thead>
                <tr>
                  <th scope="col" className={table.th}>Notification</th>
                  <th scope="col" className={cn(table.th, "text-right")}>Opened</th>
                </tr>
              </thead>
              <tbody>
                {batches.map((b) => (
                  <tr key={b.batchId} className={table.tr}>
                    <td className={table.td}>
                      <span className="block font-semibold [overflow-wrap:anywhere]">{b.title}</span>
                      <span className="block text-muted-foreground">{when(b.sentAt)} · {b.type === "nudge" ? "Nudge" : "Message"}</span>
                    </td>
                    <td className={cn(table.td, table.num)}>{b.opened} of {b.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <Empty>Nothing sent yet.</Empty>
          )}
        </section>
      ) : (
      <section aria-label="Sent notifications" className="space-y-2">
        <h2 className="text-h3 font-bold">Sent</h2>
        {batches.length ? (
          <ul className="divide-y-2 divide-foreground/10 overflow-hidden rounded-2xl border-2 border-foreground bg-card">
            {batches.map((b) => (
              <li key={b.batchId} className="flex items-center gap-3 px-4 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">{b.title}</span>
                  <span className="block text-caption text-muted-foreground">{when(b.sentAt)} · {b.type === "nudge" ? "Nudge" : "Message"}</span>
                </span>
                <span className="text-right text-sm tabular-nums">
                  <span className="block font-bold">{b.opened}/{b.total}</span>
                  <span className="block text-caption text-muted-foreground">opened</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border-2 border-dashed border-foreground/30 p-5 text-sm text-muted-foreground">Nothing sent yet.</p>
        )}
      </section>
      )}
    </div>
  );
}
