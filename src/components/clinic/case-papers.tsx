"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { DetailsFound } from "@/components/forms/details-found";
import { quietButton, textButton } from "@/components/ds/parts";
import type { ClinicMyOpdCases, ClinicOpdCase, ClinicOpdFileLink, ClinicOpdPaperDone, ClinicOpdPaperKind, ClinicOpdPaperUpload } from "@/lib/app-api/contract";
import type { PatientDetail } from "@/lib/privacy/patient-details";
import { openFile } from "@/lib/open-file";
import { EarlierDecisions } from "./earlier-decisions";
import { cn } from "@/lib/utils";
import { DetailsTick } from "./details-tick";
import { PATIENT_DETAILS, dayShort } from "./format";
import { LOST, uploadPaper, xhrPutWithHeaders, type PutFn } from "./paper-upload";

/**
 * My case papers: one row per case (from a visit, or done offline), and for
 * each paper the cohort needs, its state in plain words with one action:
 * Upload, Upload again, Try again, View or Remove. Uploads go straight to
 * storage with a progress line. India dates. No dashes in any line.
 */

type R<T> = { ok: true; data: T } | { ok: false; error: string; code?: string; patient?: PatientDetail[] };
export type PaperActions = {
  start: (caseId: string, body: { kind: ClinicOpdPaperKind; clientId: string; bytes: number; name?: string }) => Promise<R<ClinicOpdPaperUpload>>;
  /** `detailsRemoved`: the student's tick; the server refuses without it. */
  finish: (paperId: string, detailsRemoved: boolean, falseAlarm?: boolean) => Promise<R<ClinicOpdPaperDone>>;
  link: (paperId: string) => Promise<R<ClinicOpdFileLink>>;
  takeBack: (paperId: string) => Promise<R<ClinicOpdCase>>;
};

const KIND: Record<ClinicOpdPaperKind, string> = { case: "Case paper", mmcq: "MMCQ paper", other: "Paper" };

type Slot = ClinicOpdCase["papers"][number];

/** The plain line for a paper's state. */
export function stateText(p: Slot, dueOn: string | null): { text: string; tone: "ok" | "alert" | "quiet" | "info" } {
  switch (p.state) {
    case "pending":
      return { text: dueOn ? `Due by ${dayShort(dueOn)}` : "To upload", tone: "quiet" };
    case "overdue":
      return { text: "Late. Upload it as soon as you can.", tone: "alert" };
    case "submitted":
      return { text: "Uploaded. Waiting for review.", tone: "info" };
    case "under_review":
      return { text: "Being checked now.", tone: "info" };
    case "approved":
      return { text: "Accepted", tone: "ok" };
    case "changes_requested":
      return { text: `Needs changes${p.current?.reviewNote ? `: ${p.current.reviewNote}` : "."}`, tone: "alert" };
    case "rejected":
      return { text: `Not accepted${p.current?.reviewNote ? `: ${p.current.reviewNote}` : "."}`, tone: "alert" };
  }
}

/** Can a new file be sent for this paper now? */
export function canUpload(p: Slot): boolean {
  return p.state === "pending" || p.state === "overdue" || p.state === "changes_requested" || p.state === "rejected";
}

/** Checked by the admin: accepted without a PDF. One may be added, nobody asks for it. */
const mayAdd = (c: ClinicOpdCase, p: Slot) => c.completion === "verified" && !p.current;

const caseTitle = (c: ClinicOpdCase) => `${c.source === "opd" ? "OPD visit" : c.source === "offline" ? "Done offline" : "Added by staff"}, ${dayShort(c.date)}${c.label ? `, ${c.label}` : ""}`;

/** A v4 UUID for the upload's clientId (the server checks it is one). */
export function newId(): string {
  const c = typeof crypto !== "undefined" ? crypto : undefined;
  if (c && "randomUUID" in c && typeof c.randomUUID === "function") return c.randomUUID();
  const b = new Uint8Array(16);
  if (c?.getRandomValues) c.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function CasePapers({ data, actions, put = xhrPutWithHeaders }: { data: ClinicMyOpdCases; actions: PaperActions; put?: PutFn }) {
  const [clean, setClean] = React.useState(false);
  const cases = data.cases.filter((c) => c.completion !== "void");
  if (!cases.length) return null;
  const owe = cases.reduce((n, c) => n + c.papers.filter(canUpload).length, 0);
  return (
    <section aria-labelledby="my-papers" className="flex min-w-0 flex-col gap-2">
      <h2 id="my-papers" className="type-h3">
        Cases done offline
      </h2>
      <p className="type-small text-muted-foreground">{owe ? `Upload one scanned PDF for each paper. Up to ${Math.round(data.maxBytes / (1024 * 1024))} MB.` : "All your papers are uploaded."}</p>
      {owe || cases.some((c) => c.papers.some((p) => mayAdd(c, p))) ? <DetailsTick on={clean} onChange={setClean} /> : null}
      <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
        {[...cases].reverse().map((c) => (
          <li key={c.id} className="flex min-w-0 flex-col gap-1 py-3">
            <p className="type-small font-semibold [overflow-wrap:anywhere]">{caseTitle(c)}</p>
            {c.papers.map((p) => (
              <PaperSlot key={p.kind} c={c} p={p} many={c.papers.length > 1} maxBytes={data.maxBytes} actions={actions} put={put} clean={clean} onSent={() => setClean(false)} />
            ))}
            <EarlierDecisions list={c.earlier} />
          </li>
        ))}
      </ul>
    </section>
  );
}

type Phase = { at: "idle" } | { at: "sending"; pct: number } | { at: "failed"; error: string; retry: boolean } | { at: "patient"; found: PatientDetail[] } | { at: "done" };

function PaperSlot({ c, p, many, maxBytes, actions, put, clean, onSent }: { c: ClinicOpdCase; p: Slot; many: boolean; maxBytes: number; actions: PaperActions; put: PutFn; /** The tick that the patient's details are removed. */ clean: boolean; onSent: () => void }) {
  const router = useRouter();
  const input = React.useRef<HTMLInputElement>(null);
  const job = React.useRef<{ file: File; clientId: string; /** Uploaded, and waiting on "false alarm". */ paperId?: string } | null>(null);
  const ctl = React.useRef<AbortController | null>(null);
  const [phase, setPhase] = React.useState<Phase>({ at: "idle" });
  const [busy, setBusy] = React.useState(false);
  const st = stateText(p, c.paperDueOn);

  async function send() {
    const j = job.current;
    if (!j) return;
    ctl.current = new AbortController();
    setPhase({ at: "sending", pct: 0 });
    const r = await uploadPaper({ file: j.file, caseId: c.id, kind: p.kind, clientId: j.clientId, maxBytes, start: actions.start, finish: (paperId) => { j.paperId = paperId; return actions.finish(paperId, true); }, put, onProgress: (pct) => setPhase({ at: "sending", pct }), signal: ctl.current.signal });
    if (r.ok) {
      job.current = null;
      setPhase({ at: "done" });
      onSent();
      router.refresh();
      return;
    }
    if (r.patient) return setPhase({ at: "patient", found: r.patient });
    // A bad file starts over with a new pick; a dropped line keeps the same upload for Try again.
    const retry = !r.cancelled && r.error !== undefined && !/not a PDF|too big/.test(r.error);
    if (!retry) job.current = null;
    setPhase(r.cancelled ? { at: "idle" } : { at: "failed", error: r.error, retry });
  }

  /** The file is up already: hand the same one in. */
  async function falseAlarm() {
    const id = job.current?.paperId;
    if (!id) return;
    setBusy(true);
    const r = await actions.finish(id, true, true).catch(() => ({ ok: false as const, error: LOST }));
    setBusy(false);
    if (!r.ok) return setPhase({ at: "failed", error: r.error, retry: false });
    job.current = null;
    setPhase({ at: "done" });
    onSent();
    router.refresh();
  }

  function picked(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    job.current = { file, clientId: newId() };
    void send();
  }

  async function view() {
    if (!p.current) return;
    setBusy(true);
    const id = p.current.id;
    let error = LOST;
    const opened = await openFile(async () => {
      const r = await actions.link(id);
      if (r.ok) return r.data.url;
      error = r.error;
      return null;
    }).catch(() => false);
    setBusy(false);
    if (!opened) setPhase({ at: "failed", error, retry: false });
  }

  async function takeBack() {
    if (!p.current) return;
    setBusy(true);
    const r = await actions.takeBack(p.current.id).catch(() => ({ ok: false as const, error: LOST }));
    setBusy(false);
    if (r.ok) router.refresh();
    else setPhase({ at: "failed", error: r.error, retry: false });
  }

  const label = many ? KIND[p.kind] : "";
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div className="flex min-h-11 min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className={cn("min-w-0 type-small [overflow-wrap:anywhere]", st.tone === "alert" && "font-semibold text-status-alert-fg", st.tone === "ok" && "text-status-success-fg", st.tone === "quiet" && "text-muted-foreground")}>
          {label ? <span className="font-semibold text-foreground">{label}: </span> : null}
          {phase.at === "sending" ? `Uploading ${phase.pct}%` : phase.at === "done" ? "Uploaded. Waiting for review." : st.text}
        </p>
        <span className="flex flex-wrap items-center gap-2">
          {phase.at === "sending" ? (
            <button type="button" className={cn(textButton, "min-w-11 justify-center px-2")} onClick={() => ctl.current?.abort()}>
              Cancel
            </button>
          ) : phase.at === "failed" && phase.retry ? (
            <button type="button" className={quietButton} onClick={() => void send()}>
              Try again
            </button>
          ) : (canUpload(p) || mayAdd(c, p)) && phase.at !== "done" ? (
            <button type="button" className={quietButton} onClick={() => (clean ? input.current?.click() : setPhase({ at: "failed", error: PATIENT_DETAILS.missing, retry: false }))}>
              {p.state === "changes_requested" || p.state === "rejected" ? "Upload again" : mayAdd(c, p) ? "Add a PDF" : "Upload case paper (PDF)"}
            </button>
          ) : null}
          {p.current && (p.state === "submitted" || p.state === "under_review" || p.state === "approved") && phase.at !== "sending" ? (
            <button type="button" className={cn(textButton, "min-w-11 justify-center px-2")} disabled={busy} onClick={() => void view()}>
              View
            </button>
          ) : null}
          {p.current && p.state === "submitted" && phase.at !== "sending" ? (
            <button type="button" className={cn(textButton, "min-w-11 justify-center px-2")} disabled={busy} onClick={() => void takeBack()}>
              Remove
            </button>
          ) : null}
        </span>
      </div>
      {phase.at === "sending" ? (
        <span aria-hidden className="h-1 overflow-hidden rounded-full bg-[var(--ds-hairline)]">
          <span className="block h-full origin-left bg-[var(--link)] transition-transform duration-200 motion-reduce:transition-none" style={{ transform: `scaleX(${phase.pct / 100})` }} />
        </span>
      ) : null}
      {phase.at === "patient" ? <DetailsFound found={phase.found} busy={busy} onFalseAlarm={() => void falseAlarm()} /> : null}
      {phase.at === "failed" && !(clean && phase.error === PATIENT_DETAILS.missing) ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {phase.error}
        </p>
      ) : null}
      <input ref={input} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-label={`${KIND[p.kind]} for ${caseTitle(c)}`} onChange={picked} />
    </div>
  );
}
