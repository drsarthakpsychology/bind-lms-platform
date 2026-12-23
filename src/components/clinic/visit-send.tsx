"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus } from "lucide-react";

import { StatusWord, labelClass, primaryButton, quietButton, textButton } from "@/components/ds/parts";
import type { ClinicMyVisitCases, ClinicOpdFileLink, ClinicOpdPaperUpload, ClinicVisitCase, ClinicVisitSendBody, ClinicVisitUploadBody } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { newId } from "./case-papers";
import { DetailsTick } from "./details-tick";
import { BATCH_LABEL, PATIENT_DETAILS, cases, dayLong } from "./format";
import { SENT_WORDS } from "@/lib/clinic/opd-day";
import { PdfHowTo } from "./pdf-how-to";
import { LOST, checkPdf, xhrPutWithHeaders, type PutFn } from "./paper-upload";

/**
 * My OPD day: how many cases I took and ONE PDF, sent together, once. The
 * upload IS the request for attendance: the admin approves it (the cases count
 * and I am present) or sends it back with what to fix; then the same form
 * opens again.
 */

type R<T> = { ok: true; data: T } | { ok: false; error: string };
export type VisitSendActions = {
  start: (assignmentId: string, body: ClinicVisitUploadBody) => Promise<R<ClinicOpdPaperUpload>>;
  send: (assignmentId: string, body: ClinicVisitSendBody) => Promise<R<ClinicVisitCase>>;
  link: (paperId: string) => Promise<R<ClinicOpdFileLink>>;
};

const STATE = { to_send: { text: "To send", tone: "ink" }, waiting: { text: "Waiting for approval", tone: "quiet" }, sent_back: { text: "Sent back", tone: "alert" }, accepted: { text: "Present", tone: "good" } } as const;

export function VisitSend({ data, actions, put = xhrPutWithHeaders, day }: { data: ClinicMyVisitCases; actions: VisitSendActions; put?: PutFn; /** The OPD day this was opened for: its form is the open one. */ day?: string }) {
  const todo = data.visits.filter((v) => v.state === "sent_back" || (v.state === "to_send" && v.canSend));
  // One day at a time: the day it was opened for, else the newest one owed. The others wait as one line each.
  const [picked, setPicked] = React.useState(day);
  const open = todo.find((v) => v.assignmentId === picked) ?? todo[0];
  const rest = data.visits.filter((v) => !todo.includes(v) && v.state !== "to_send");
  if (!todo.length && !rest.length) return <p className="border-y border-[var(--ds-hairline)] py-6 type-small text-muted-foreground">On your OPD day you send your cases here and ask for attendance.</p>;
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      {open ? <SendForm key={`${open.assignmentId}-${open.paperId ?? ""}`} v={open} maxBytes={data.maxBytes} actions={actions} put={put} /> : null}
      {todo.length > 1 ? (
        <section aria-labelledby="visits-owed" className="flex min-w-0 flex-col gap-2">
          <h2 id="visits-owed" className="type-h3">
            Other days to send
          </h2>
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {todo
              .filter((v) => v !== open)
              .map((v) => (
                <li key={v.assignmentId} className="flex min-h-14 min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
                  <span className="type-body font-semibold">{dayLine(v)}</span>
                  <button type="button" className={quietButton} aria-label={`Send cases for ${dayLine(v)}`} onClick={() => setPicked(v.assignmentId)}>
                    Send
                  </button>
                </li>
              ))}
          </ul>
        </section>
      ) : null}
      {rest.length ? (
        <section aria-labelledby="visits-sent" className="flex min-w-0 flex-col gap-2">
          <h2 id="visits-sent" className="type-h3">
            Sent
          </h2>
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {rest.map((v) => (
              <SentRow key={v.assignmentId} v={v} maxBytes={data.maxBytes} actions={actions} put={put} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

const dayLine = (v: ClinicVisitCase) => `${dayLong(v.date)}, ${BATCH_LABEL[v.batch].toLowerCase()}`;

function SentRow({ v, maxBytes, actions, put }: { v: ClinicVisitCase; maxBytes: number; actions: VisitSendActions; put: PutFn }) {
  const [change, setChange] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const st = STATE[v.state];
  if (change) {
    return (
      <li className="py-3">
        <SendForm v={v} maxBytes={maxBytes} actions={actions} put={put} onClose={() => setChange(false)} />
      </li>
    );
  }
  return (
    <li className="flex min-w-0 flex-col gap-1 py-3">
      <span className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="type-body font-semibold">{dayLine(v)}</span>
        <StatusWord tone={st.tone}>{st.text}</StatusWord>
      </span>
      <span className="flex min-w-0 flex-wrap items-center gap-x-4 type-small text-muted-foreground">
        {v.cases !== null ? <span className="type-num">{cases(v.cases)}</span> : null}
        {v.paperId ? (
          <button
            type="button"
            className={cn(textButton, "min-h-11")}
            onClick={async () => {
              const w = window.open("", "_blank");
              const r = await actions.link(v.paperId!).catch(() => ({ ok: false as const, error: LOST }));
              if (r.ok && w) {
                w.opener = null;
                w.location.href = r.data.url;
              } else {
                w?.close();
                setErr(r.ok ? "Allow pop-ups to open the PDF." : r.error);
              }
            }}
          >
            Open PDF
          </button>
        ) : null}
        {v.state === "waiting" && v.canSend ? (
          <button type="button" className={cn(textButton, "min-h-11")} onClick={() => setChange(true)}>
            Change
          </button>
        ) : null}
      </span>
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
    </li>
  );
}

function SendForm({ v, maxBytes, actions, put, onClose }: { v: ClinicVisitCase; maxBytes: number; actions: VisitSendActions; put: PutFn; onClose?: () => void }) {
  const router = useRouter();
  const input = React.useRef<HTMLInputElement>(null);
  const [n, setN] = React.useState(v.cases ?? 2);
  const [file, setFile] = React.useState<File | null>(null);
  const [clean, setClean] = React.useState(false);
  const [pct, setPct] = React.useState<number | null>(null);
  const [err, setErr] = React.useState<string | null>(null);
  const [sent, setSent] = React.useState(false);
  // One id per picked file, and the finished upload, so Send again never uploads twice.
  const job = React.useRef<{ clientId: string; paperId: string | null } | null>(null);

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const bad = await checkPdf(f, maxBytes);
    setErr(bad);
    if (bad) return;
    job.current = { clientId: newId(), paperId: null };
    setFile(f);
    // Another file: its details have to be checked again.
    setClean(false);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pct !== null) return;
    if (!file || !job.current) return setErr("Add your PDF first.");
    if (!clean) return setErr(PATIENT_DETAILS.missing);
    setErr(null);
    setPct(0);
    const stop = (text: string) => {
      setPct(null);
      setErr(text);
    };
    const lost = { ok: false as const, error: LOST };
    const j = job.current;
    if (!j.paperId) {
      const name = /\.pdf$/i.test(file.name) ? file.name.slice(-200) : "cases.pdf";
      const place = await actions.start(v.assignmentId, { clientId: j.clientId, bytes: file.size, name }).catch(() => lost);
      if (!place.ok) return stop(place.error);
      try {
        const status = await put(place.data.uploadUrl, file, place.data.headers, (loaded) => setPct(Math.min(99, Math.round((loaded / file.size) * 100))), new AbortController().signal);
        if (status < 200 || status >= 300) return stop(LOST);
      } catch {
        return stop(LOST);
      }
      j.paperId = place.data.paperId;
    }
    const done = await actions.send(v.assignmentId, { paperId: j.paperId, cases: n, detailsRemoved: true }).catch(() => lost);
    if (!done.ok) {
      // A file the server refused needs a new pick; a dropped line keeps it.
      if (/PDF|too big|arrive|expired/i.test(done.error) && done.error !== LOST) {
        job.current = null;
        setFile(null);
      }
      return stop(done.error);
    }
    setPct(null);
    setSent(true);
    router.refresh();
  }

  if (sent) {
    return (
      <p role="status" className="type-body font-semibold">
        {cases(n)}, {dayLong(v.date)}. {SENT_WORDS}
      </p>
    );
  }
  const busy = pct !== null;
  return (
    <form onSubmit={submit} className="flex min-w-0 flex-col gap-4" aria-label={`Cases for ${dayLong(v.date)}`}>
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="type-h3">{dayLine(v)}</h2>
        {v.state === "sent_back" ? (
          <p className="type-body font-semibold text-status-alert-fg [overflow-wrap:anywhere]">Sent back{v.note ? `: ${v.note}` : ". Fix it and send again."}</p>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <span id={`n-${v.assignmentId}`} className={labelClass}>
          How many cases did you take?
        </span>
        <div role="group" aria-labelledby={`n-${v.assignmentId}`} className="flex items-center gap-2">
          <button type="button" aria-label="One less" disabled={busy || n <= 1} onClick={() => setN((x) => Math.max(1, x - 1))} className={cn(quietButton, "size-12 px-0")}>
            <Minus aria-hidden className="size-5" />
          </button>
          <output aria-live="polite" className="w-14 text-center type-h1 type-num">
            {n}
          </output>
          <button type="button" aria-label="One more" disabled={busy || n >= 20} onClick={() => setN((x) => Math.min(20, x + 1))} className={cn(quietButton, "size-12 px-0")}>
            <Plus aria-hidden className="size-5" />
          </button>
        </div>
      </div>
      <div className="flex min-w-0 flex-col items-start gap-2">
        <span className={labelClass}>One PDF with all your cases</span>
        {file ? <span className="type-small [overflow-wrap:anywhere]">{file.name}</span> : null}
        <button type="button" disabled={busy} className={quietButton} onClick={() => input.current?.click()}>
          {file ? "Pick another PDF" : "Add PDF"}
        </button>
        <input ref={input} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-label={`PDF for ${dayLong(v.date)}`} onChange={(e) => void pick(e)} />
        <PdfHowTo />
      </div>
      <DetailsTick on={clean} disabled={busy} onChange={(v) => { setErr(null); setClean(v); }} />
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className={primaryButton}>
          {busy ? `Sending ${pct}%` : v.state === "sent_back" ? "Send again" : "Send cases and ask for attendance"}
        </button>
        {onClose ? (
          <button type="button" disabled={busy} onClick={onClose} className={quietButton}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
