"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { StatusWord, textButton } from "@/components/ds/parts";
import { KitForm, type Hows, type SendResult } from "@/components/forms/kit-form";
import { DetailsFound } from "@/components/forms/details-found";
import { clearDraft } from "@/lib/drafts/store";
import type { PatientDetail } from "@/lib/privacy/patient-details";
import { PdfPickField, SentScreen } from "@/components/forms/kit";
import type { Answers, FormField } from "@/lib/forms/fields";
import type { ClinicMyVisitCases, ClinicOpdFileLink, ClinicOpdPaperUpload, ClinicVisitCase, ClinicVisitSendBody, ClinicVisitUploadBody } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { newId } from "./case-papers";
import { BATCH_LABEL, PATIENT_DETAILS, cases, dayLong } from "./format";
import { LOST, checkPdf, xhrPutWithHeaders, type PutFn } from "./paper-upload";

/**
 * My OPD day: how many cases I took and ONE PDF, sent together, once. The
 * admin accepts it (the cases count and I am present) or sends it back with
 * what to fix; then the same form opens again.
 */

type R<T> = { ok: true; data: T } | { ok: false; error: string; patient?: PatientDetail[] };
export type VisitSendActions = {
  start: (assignmentId: string, body: ClinicVisitUploadBody) => Promise<R<ClinicOpdPaperUpload>>;
  send: (assignmentId: string, body: ClinicVisitSendBody) => Promise<R<ClinicVisitCase>>;
  link: (paperId: string) => Promise<R<ClinicOpdFileLink>>;
};

const STATE = { to_send: { text: "To send", tone: "ink" }, waiting: { text: "With the admin", tone: "quiet" }, sent_back: { text: "Sent back", tone: "alert" }, accepted: { text: "Accepted", tone: "good" } } as const;

export function VisitSend({ data, actions, put = xhrPutWithHeaders }: { data: ClinicMyVisitCases; actions: VisitSendActions; put?: PutFn }) {
  const todo = data.visits.filter((v) => v.state === "sent_back" || (v.state === "to_send" && v.canSend));
  const rest = data.visits.filter((v) => !todo.includes(v) && v.state !== "to_send");
  if (!todo.length && !rest.length) return <p className="border-y border-[var(--ds-hairline)] py-6 type-small text-muted-foreground">On your OPD day you send your cases here.</p>;
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      {todo.map((v) => (
        <SendForm key={`${v.assignmentId}-${v.paperId ?? ""}`} v={v} maxBytes={data.maxBytes} actions={actions} put={put} />
      ))}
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

const ASK: FormField[] = [
  { key: "cases", type: "stepper", label: "How many cases did you take?", required: true },
  { key: "pdf", type: "long_text", label: "One PDF with all your cases", required: true, help: PATIENT_DETAILS.remind },
  { key: "clean", type: "checkbox", label: PATIENT_DETAILS.tick, required: true },
];

/** Three quick things on one screen. Nothing leaves the phone before the tick. */
function SendForm({ v, maxBytes, actions, put, onClose }: { v: ClinicVisitCase; maxBytes: number; actions: VisitSendActions; put: PutFn; onClose?: () => void }) {
  const router = useRouter();
  const [file, setFile] = React.useState<File | null>(null);
  const [pct, setPct] = React.useState(0);
  const [sent, setSent] = React.useState<number | null>(null);
  // Patient details the server found in the PDF, with the answers sent: "false alarm" hands in the same file.
  const [patient, setPatient] = React.useState<{ found: PatientDetail[]; a: Answers } | null>(null);
  const [again, setAgain] = React.useState<{ busy: boolean; error: string | null }>({ busy: false, error: null });
  const draftKey = `visit:${v.assignmentId}`;
  // One id per picked file, and the finished upload, so Send again never uploads twice.
  const job = React.useRef<{ clientId: string; paperId: string | null } | null>(null);

  const how: Hows = {
    cases: { min: 1, max: 20, check: (x) => (Number(x) >= 1 && Number(x) <= 20 ? null : "Pick 1 to 20.") },
    pdf: {
      // Another file: its details have to be checked again. A picked file cannot wait in a draft.
      clears: ["clean"],
      keep: false,
      check: () => (file ? null : "Add your PDF first."),
      missing: "Add your PDF first.",
      draw: (q) => (
        <PdfPickField
          id={q.id}
          label={q.label}
          required={q.required}
          help={q.help}
          error={q.error}
          file={file}
          check={(f) => checkPdf(f, maxBytes)}
          onFile={(f) => {
            job.current = { clientId: newId(), paperId: null };
            setFile(f);
            setPatient(null);
            q.onChange(f?.name ?? "");
          }}
        />
      ),
    },
    clean: { keep: false, missing: PATIENT_DETAILS.missing },
  };

  async function send(a: Answers, falseAlarm = false): Promise<SendResult> {
    const j = job.current;
    if (!file || !j) return { ok: false, error: "Add your PDF first." };
    const n = Number(a.cases);
    const no = (error: string) => ({ ok: false as const, error });
    const lost: { ok: false; error: string; patient?: PatientDetail[] } = no(LOST);
    setPct(0);
    setPatient(null);
    if (!j.paperId) {
      const name = /\.pdf$/i.test(file.name) ? file.name.slice(-200) : "cases.pdf";
      const place = await actions.start(v.assignmentId, { clientId: j.clientId, bytes: file.size, name }).catch(() => lost);
      if (!place.ok) return no(place.error);
      try {
        const status = await put(place.data.uploadUrl, file, place.data.headers, (loaded) => setPct(Math.min(99, Math.round((loaded / file.size) * 100))), new AbortController().signal);
        if (status < 200 || status >= 300) return lost;
      } catch {
        return lost;
      }
      j.paperId = place.data.paperId;
    }
    const done = await actions.send(v.assignmentId, { paperId: j.paperId, cases: n, detailsRemoved: true, ...(falseAlarm ? { falseAlarm: true as const } : {}) }).catch(() => lost);
    if (!done.ok && done.patient) {
      setPatient({ found: done.patient, a });
      return no("");
    }
    if (!done.ok) {
      // A file the server refused needs a new pick; a dropped line keeps it.
      if (/PDF|too big|arrive|expired/i.test(done.error) && done.error !== LOST) {
        job.current = null;
        setFile(null);
      }
      return no(done.error);
    }
    setSent(n);
    router.refresh();
    return { ok: true };
  }

  if (sent !== null) {
    return (
      <SentScreen title="Sent">
        {cases(sent)} for {dayLong(v.date)}. The admin will accept it.
      </SentScreen>
    );
  }
  return (
    <section aria-label={`Cases for ${dayLong(v.date)}`} className="flex w-full max-w-xl min-w-0 flex-col gap-5">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="type-h3">{dayLine(v)}</h2>
        {v.state === "sent_back" ? (
          <p className="type-body font-semibold text-status-alert-fg [overflow-wrap:anywhere]">Sent back{v.note ? `: ${v.note}` : ". Fix it and send again."}</p>
        ) : null}
      </div>
      <KitForm fields={ASK} how={how} initial={{ cases: String(v.cases ?? 2) }} draftKey={draftKey} sendingLabel={`Sending ${pct}%`} onSend={(a) => send(a)} onClose={onClose} />
      {patient ? (
        <DetailsFound
          found={patient.found}
          busy={again.busy}
          onFalseAlarm={async () => {
            setAgain({ busy: true, error: null });
            const r = await send(patient.a, true);
            setAgain({ busy: false, error: r.ok ? null : r.error });
            if (r.ok) clearDraft(draftKey);
          }}
        />
      ) : null}
      {again.error ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {again.error}
        </p>
      ) : null}
    </section>
  );
}
