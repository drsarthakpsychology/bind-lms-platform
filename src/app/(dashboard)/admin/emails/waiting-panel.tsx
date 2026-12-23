"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import type { BouncedPerson, WaitingSummary } from "@/lib/email/waiting";
import { correctAddressAction, sendWaitingEmailsAction } from "./waiting-actions";
import { Block, Empty, Notice, btn, control, nameLink, rowList } from "../_v2/kit";

const OFFLINE = "Could not reach the server. Check your internet, then try again.";

/** What one press of the button did, in plain words. */
export function runWords(r: { sent: number; failed: number; left: number }): string {
  const parts = [`${r.sent} sent.`];
  if (r.failed) parts.push(`${r.failed} did not send, see Failed.`);
  if (r.left) parts.push(`${r.left} still waiting. They go tomorrow, or press Send again.`);
  return parts.join(" ");
}

/** Messages, Waiting: how many emails today has left, what waits, one button, and addresses that do not work. */
export function WaitingPanel({ data, canWrite }: { data: WaitingSummary; canWrite: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [note, setNote] = React.useState<{ ok: boolean; text: string } | null>(null);
  const send = async () => {
    if (busy) return;
    setBusy(true);
    setNote(null);
    const r = await sendWaitingEmailsAction().catch(() => ({ error: OFFLINE, sent: 0, failed: 0, left: data.waiting }));
    setBusy(false);
    setNote(r.error ? { ok: false, text: r.error } : { ok: true, text: runWords(r) });
    router.refresh();
  };
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-6)]">
      <section className="flex min-w-0 flex-col items-start gap-3">
        <p className="type-h2 type-num">
          {data.left} of {data.limit} left today
        </p>
        <p className="type-body">
          {data.waiting ? `${data.waiting} email${data.waiting === 1 ? "" : "s"} waiting.` : "No emails waiting."}
          {data.kinds.length ? <span className="text-muted-foreground"> {data.kinds.map((k) => `${k.label} ${k.count}`).join(", ")}.</span> : null}
        </p>
        {!data.configured ? <Notice>Email is not set up on this site.</Notice> : null}
        {canWrite && data.waiting ? (
          <button type="button" className={btn.primary} onClick={send} disabled={busy || !data.configured || data.left === 0}>
            {busy ? <Loader2 className="animate-spin" aria-hidden /> : null} Send waiting emails
          </button>
        ) : null}
        {data.waiting && data.left === 0 ? <p className="type-small text-muted-foreground">Today&apos;s emails are used up. The rest go tomorrow morning.</p> : null}
        {note ? note.ok ? <p role="status" className="type-small font-semibold">{note.text}</p> : <Notice tone="alert">{note.text}</Notice> : null}
      </section>
      <Block title="Addresses that do not work" count={data.bounced.length || undefined}>
        {data.bounced.length ? (
          <ul className={rowList}>
            {data.bounced.map((p) => (
              <BouncedRow key={p.userId} p={p} canWrite={canWrite} />
            ))}
          </ul>
        ) : (
          <Empty>Every address works.</Empty>
        )}
      </Block>
    </div>
  );
}

function BouncedRow({ p, canWrite }: { p: BouncedPerson; canWrite: boolean }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [email, setEmail] = React.useState(p.email);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const r = await correctAddressAction(p.userId, email).catch(() => ({ error: OFFLINE }));
    setBusy(false);
    setError(r.error);
    if (!r.error) router.refresh();
  };
  return (
    <li className="flex min-w-0 flex-col gap-2 py-3">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <span className="min-w-0 type-small [overflow-wrap:anywhere]">
          <Link href={`/admin/students/${p.userId}`} className={nameLink}>{p.name}</Link>
          <span className="block text-muted-foreground">{p.email}. {p.why === "spam" ? "They marked our email as spam." : "Emails come back from this address."}</span>
        </span>
        {canWrite && !open ? (
          <button type="button" className={btn.quiet} onClick={() => setOpen(true)} aria-label={`Correct the address of ${p.name}`}>Correct address</button>
        ) : null}
      </div>
      {open ? (
        <form onSubmit={save} className="flex min-w-0 flex-wrap items-end gap-2">
          <label className="flex min-w-0 flex-1 basis-60 flex-col gap-1.5">
            <span className="type-small font-semibold">New email, also their login</span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={control} aria-invalid={Boolean(error)} autoComplete="off" />
          </label>
          <button type="submit" className={btn.quiet} disabled={busy}>{busy ? <Loader2 className="animate-spin" aria-hidden /> : null} Save</button>
          <button type="button" className={btn.ghost} onClick={() => setOpen(false)}>Cancel</button>
          {error ? <p role="alert" className="basis-full type-small text-status-alert-fg">{error}</p> : null}
        </form>
      ) : null}
    </li>
  );
}
