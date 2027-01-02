"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { StatusWord, quietButton, textButton } from "@/components/ds/parts";
import { KitForm, type Hows, type SendResult } from "@/components/forms/kit-form";
import { DetailsFound } from "@/components/forms/details-found";
import { clearDraft } from "@/lib/drafts/store";
import type { PatientDetail } from "@/lib/privacy/patient-details";
import { PdfPickField, SentScreen } from "@/components/forms/kit";
import type { Answers, FormField } from "@/lib/forms/fields";
import type { ClinicMyVisitCases, ClinicNoCaseBody, ClinicOpdFileLink, ClinicOpdPaperUpload, ClinicVisitCase, ClinicVisitSendBody, ClinicVisitUploadBody } from "@/lib/app-api/contract";
import { openFile } from "@/lib/open-file";
import { cn } from "@/lib/utils";
import { newId } from "./case-papers";
import { EarlierDecisions } from "./earlier-decisions";
import { BATCH_LABEL, PATIENT_DETAILS, cases, dayLong } from "./format";
import { NO_CASE_WORDS, SENT_WORDS } from "@/lib/clinic/opd-day";
import { PdfHowTo } from "./pdf-how-to";
import { LOST, checkPdf, sendBytes, xhrPutWithHeaders, type PutFn } from "./paper-upload";

/**
 * My OPD day: how many cases I took and one PDF FOR EACH CASE, sent together,
 * once, so the admin can follow every case. The upload IS the request for attendance: the admin approves it (the cases count
 * and I am present) or sends it back with what to fix; then the same form
 * opens again.
 */

type R<T> = { ok: true; data: T } | { ok: false; error: string; patient?: PatientDetail[]; caseNo?: number };
export type VisitSendActions = {
  start: (assignmentId: string, body: ClinicVisitUploadBody) => Promise<R<ClinicOpdPaperUpload>>;
  send: (assignmentId: string, body: ClinicVisitSendBody) => Promise<R<ClinicVisitCase>>;
  link: (paperId: string) => Promise<R<ClinicOpdFileLink>>;
  /** "I didn't get a case", and taking it back while it waits. */
  noCase?: (assignmentId: string, body: ClinicNoCaseBody) => Promise<R<ClinicVisitCase>>;
  takeBackNoCase?: (assignmentId: string) => Promise<R<ClinicVisitCase>>;
};

const STATE = { to_send: { text: "To send", tone: "ink" }, waiting: { text: "Kavya checks it", tone: "quiet" }, sent_back: { text: "Sent back", tone: "alert" }, accepted: { text: "Present", tone: "good" } } as const;

export function VisitSend({ data, actions, put = xhrPutWithHeaders, day }: { data: ClinicMyVisitCases; actions: VisitSendActions; put?: PutFn; /** The OPD day this was opened for: its form is the open one. */ day?: string }) {
  const todo = data.visits.filter((v) => v.state === "sent_back" || (v.state === "to_send" && v.canSend));
  // One day at a time: the day it was opened for, else the newest one owed. The others wait as one line each.
  // It stays the open one when the page loads afresh: picked PDFs live only here, and a newer day must not push them out.
  const [picked, setPicked] = React.useState(() => (todo.find((v) => v.assignmentId === day) ?? todo[0])?.assignmentId);
  const [sent, setSent] = React.useState<{ v: ClinicVisitCase; n: number } | null>(null);
  // "I didn't get a case" is open for this day, in the place of the form.
  const [empty, setEmpty] = React.useState<string | null>(null);
  const open = sent ? undefined : (todo.find((v) => v.assignmentId === picked) ?? todo[0]);
  const others = todo.filter((v) => v !== open && v.assignmentId !== sent?.v.assignmentId);
  const rest = data.visits.filter((v) => !todo.includes(v) && v.state !== "to_send");
  if (!sent && !todo.length && !rest.length) return <p className="border-y border-[var(--ds-hairline)] py-6 type-small text-muted-foreground">On your OPD day you send your cases here and ask for attendance.</p>;
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      {sent ? <SentDay v={sent.v} n={sent.n} /> : null}
      {open && empty === open.assignmentId && actions.noCase ? (
        <NoCaseForm v={open} send={actions.noCase} onClose={() => setEmpty(null)} onSent={() => { setEmpty(null); setSent({ v: open, n: 0 }); }} />
      ) : open ? (
        <div className="flex min-w-0 flex-col items-start gap-2">
          <SendForm key={`${open.assignmentId}-${open.paperId ?? ""}`} v={open} maxBytes={data.maxBytes} actions={actions} put={put} onSent={(n) => setSent({ v: open, n })} />
          {actions.noCase && open.canNoCase ? (
            <button type="button" className={cn(textButton, "min-h-11")} onClick={() => setEmpty(open.assignmentId)}>
              {NO_CASE_WORDS.link}
            </button>
          ) : null}
        </div>
      ) : null}
      {others.length ? (
        <section aria-labelledby="visits-owed" className="flex min-w-0 flex-col gap-2">
          <h2 id="visits-owed" className="type-h3">
            Other days to send
          </h2>
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {others.map((v) => (
                <li key={v.assignmentId} className="flex min-h-14 min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
                  <span className="type-body font-semibold">{dayLine(v)}</span>
                  <button type="button" className={quietButton} aria-label={`Send cases for ${dayLine(v)}`} onClick={() => { setSent(null); setPicked(v.assignmentId); }}>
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
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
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
        {v.noCase ? <span>{NO_CASE_WORDS.sent}</span> : v.cases !== null ? <span className="type-num">{cases(v.cases)}</span> : null}
        {pdfs(v).map((f, i, all) => (
          <button
            key={f.paperId}
            type="button"
            className={cn(textButton, "min-h-11")}
            onClick={async () => {
              await openFile(async () => {
                const r = await actions.link(f.paperId).catch(() => ({ ok: false as const, error: LOST }));
                if (r.ok) return r.data.url;
                setErr(r.error);
                return null;
              });
            }}
          >
            {all.length > 1 ? `Open case ${f.caseNo ?? i + 1}` : "Open PDF"}
          </button>
        ))}
        {v.state === "waiting" && v.canSend ? (
          <button type="button" className={cn(textButton, "min-h-11")} onClick={() => setChange(true)}>
            {v.noCase ? "Send a case PDF" : "Change"}
          </button>
        ) : null}
        {v.noCase && v.state === "waiting" && actions.takeBackNoCase ? (
          <button
            type="button"
            disabled={busy}
            className={cn(textButton, "min-h-11")}
            onClick={async () => {
              setBusy(true);
              const r = await actions.takeBackNoCase!(v.assignmentId).catch(() => ({ ok: false as const, error: LOST }));
              setBusy(false);
              if (!r.ok) return setErr(r.error);
              router.refresh();
            }}
          >
            {NO_CASE_WORDS.back}
          </button>
        ) : null}
      </span>
      {v.noCase?.note ? <p className="type-small [overflow-wrap:anywhere]">{v.noCase.note}</p> : null}
      <EarlierDecisions list={v.earlier} />
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
    </li>
  );
}

function SentDay({ v, n }: { v: ClinicVisitCase; n: number }) {
  return (
    <SentScreen title="Sent">
      {n ? `${cases(n)} for ${dayLong(v.date)}. ${SENT_WORDS}` : `${dayLong(v.date)}: ${NO_CASE_WORDS.sent.toLowerCase()}. Kavya checks it, then you are present.`}
    </SentScreen>
  );
}

const NO_CASE_ASK: FormField[] = [{ key: "note", type: "long_text", label: NO_CASE_WORDS.ask, required: false }];

/** One small page: what happened, if they want to say it, and Send. No PDF is asked for. */
function NoCaseForm({ v, send, onClose, onSent }: { v: ClinicVisitCase; send: NonNullable<VisitSendActions["noCase"]>; onClose: () => void; onSent: () => void }) {
  const router = useRouter();
  return (
    <section aria-label={NO_CASE_WORDS.link} className="flex w-full max-w-xl min-w-0 flex-col gap-5">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="type-h3">{NO_CASE_WORDS.link}</h2>
        <p className="type-small text-muted-foreground">{dayLine(v)}. {NO_CASE_WORDS.lead}</p>
      </div>
      <KitForm
        fields={NO_CASE_ASK}
        how={{ note: { max: 300 } }}
        initial={{ note: v.noCase?.note ?? "" }}
        draftKey={`no-case:${v.assignmentId}`}
        review={false}
        onClose={onClose}
        onSend={async (a) => {
          const note = typeof a.note === "string" ? a.note.trim() : "";
          const r = await send(v.assignmentId, note ? { note } : {}).catch(() => ({ ok: false as const, error: LOST }));
          if (!r.ok) return { ok: false, error: r.error };
          onSent();
          router.refresh();
          return { ok: true };
        }}
      />
    </section>
  );
}

/** The PDFs of a day, case 1 first. */
const pdfs = (v: ClinicVisitCase) => (v.files?.length ? v.files : v.paperId ? [{ paperId: v.paperId, name: v.fileName, caseNo: 1 }] : []);

const MOST_CASES = 20;
const ASK: FormField[] = [
  { key: "cases", type: "stepper", label: "How many cases did you take?", required: true },
  { key: "pdf", type: "long_text", label: "One PDF for each case", required: true, help: PATIENT_DETAILS.remind },
  { key: "clean", type: "checkbox", label: PATIENT_DETAILS.tick, required: true },
];

type Job = { file: File; clientId: string; paperId: string | null };
const countOf = (x: unknown) => Math.max(1, Math.min(MOST_CASES, Math.floor(Number(x)) || 1));
const caseNos = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

/** The count, a PDF for each case and the tick, on one screen. Nothing leaves the phone before the tick. */
function SendForm({ v, maxBytes, actions, put, onClose, onSent }: { v: ClinicVisitCase; maxBytes: number; actions: VisitSendActions; put: PutFn; onClose?: () => void; /** The page says it was sent: this form is gone once the day no longer waits for its cases. */ onSent?: (n: number) => void }) {
  const router = useRouter();
  // By case number: one id per picked file, and the finished upload, so Send again never uploads twice.
  const [jobs, setJobs] = React.useState<Readonly<Record<number, Job>>>({});
  const [pct, setPct] = React.useState(0);
  const [sent, setSent] = React.useState<number | null>(null);
  // Patient details the server found in a PDF, with the answers sent: "false alarm" hands in the same files.
  const [patient, setPatient] = React.useState<{ found: PatientDetail[]; caseNo?: number; a: Answers } | null>(null);
  const [again, setAgain] = React.useState<{ busy: boolean; error: string | null }>({ busy: false, error: null });
  const draftKey = `visit:${v.assignmentId}`;
  // Sent before and still there: stays unless another PDF is picked for that case.
  const kept = new Map(pdfs(v).map((f, i) => [f.caseNo ?? i + 1, f]));

  const how: Hows = {
    cases: { min: 1, max: MOST_CASES, check: (x) => (Number(x) >= 1 && Number(x) <= MOST_CASES ? null : `Pick 1 to ${MOST_CASES}.`) },
    pdf: {
      // Another file: its details have to be checked again. A picked file cannot wait in a draft.
      clears: ["clean"],
      keep: false,
      check: (_x, all) => {
        const nos = caseNos(countOf(all.cases));
        const none = nos.find((n) => !jobs[n] && !kept.has(n));
        if (none) return nos.length === 1 ? "Add your PDF first." : `Add the PDF of case ${none}.`;
        return null;
      },
      missing: "Add your PDF first.",
      draw: (q) => {
        const nos = caseNos(countOf(q.values.cases));
        return (
          <fieldset className="flex min-w-0 flex-col gap-4" aria-describedby={`${q.id}-help`}>
            <legend className="type-body font-semibold">{q.label}</legend>
            <p id={`${q.id}-help`} className="type-small text-muted-foreground">
              {nos.length > 1 ? "Do not put two cases in one PDF. " : ""}
              {q.help}
            </p>
            {nos.map((n) => (
              <PdfPickField
                key={n}
                id={n === 1 ? q.id : `${q.id}-${n}`}
                label={`Case ${n}`}
                required
                file={jobs[n]?.file ?? null}
                sentName={jobs[n] ? null : (kept.get(n)?.name ?? (kept.has(n) ? "your PDF" : null))}
                check={(f) => checkPdf(f, maxBytes)}
                onFile={(f) => {
                  if (!f) return;
                  setPatient(null);
                  setJobs((old) => ({ ...old, [n]: { file: f, clientId: newId(), paperId: null } }));
                  q.onChange(`${n}:${f.name}`);
                }}
              />
            ))}
            {q.error ? (
              <p role="alert" className="type-small font-semibold text-status-alert-fg">
                {q.error}
              </p>
            ) : null}
            <PdfHowTo />
          </fieldset>
        );
      },
    },
    clean: { keep: false, missing: PATIENT_DETAILS.missing },
  };

  async function send(a: Answers, falseAlarm = false): Promise<SendResult> {
    const n = countOf(a.cases);
    const nos = caseNos(n);
    const no = (error: string) => ({ ok: false as const, error });
    const lost: { ok: false; error: string; patient?: PatientDetail[]; caseNo?: number } = no(LOST);
    setPct(0);
    setPatient(null);
    const total = nos.reduce((sum, c) => sum + (jobs[c]?.file.size ?? 0), 0) || 1;
    let before = 0;
    const ids: string[] = [];
    for (const c of nos) {
      const j = jobs[c];
      if (!j) {
        const old = kept.get(c);
        if (!old) return no(`Add the PDF of case ${c}.`);
        ids.push(old.paperId);
        continue;
      }
      let paperId = j.paperId;
      if (!paperId) {
        const name = /\.pdf$/i.test(j.file.name) ? j.file.name.slice(-200) : `case-${c}.pdf`;
        const place = await actions.start(v.assignmentId, { clientId: j.clientId, bytes: j.file.size, name, caseNo: c }).catch(() => lost);
        if (!place.ok) return no(place.error);
        const start = before;
        const arrived = await sendBytes(place.data, j.file, put, (loaded) => setPct(Math.min(99, Math.round(((start + loaded) / total) * 100))), new AbortController().signal).catch(() => false);
        if (!arrived) return lost;
        paperId = place.data.paperId;
        const got = paperId;
        setJobs((old) => (old[c]?.clientId === j.clientId ? { ...old, [c]: { ...old[c], paperId: got } } : old));
      }
      before += j.file.size;
      ids.push(paperId);
    }
    const done = await actions.send(v.assignmentId, { paperIds: ids, cases: n, detailsRemoved: true, ...(falseAlarm ? { falseAlarm: true as const } : {}) }).catch(() => lost);
    if (!done.ok && done.patient) {
      setPatient({ found: done.patient, caseNo: done.caseNo, a });
      return no("");
    }
    if (!done.ok) {
      // A file the server refused needs a new pick; a dropped line keeps it.
      const bad = done.caseNo ?? (n === 1 ? 1 : null);
      if (bad && /PDF|too big|arrive|expired/i.test(done.error) && done.error !== LOST) setJobs((old) => Object.fromEntries(Object.entries(old).filter(([k]) => Number(k) !== bad)));
      return no(done.error);
    }
    setSent(n);
    onSent?.(n);
    router.refresh();
    return { ok: true };
  }

  if (sent !== null) return <SentDay v={v} n={sent} />;
  return (
    <section aria-label={`Cases for ${dayLong(v.date)}`} className="flex w-full max-w-xl min-w-0 flex-col gap-5">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="type-h3">{dayLine(v)}</h2>
        {v.lastDate ? <p className="type-small text-muted-foreground">Last date to send: {dayLong(v.lastDate)}</p> : null}
        {v.state === "sent_back" ? (
          <p className="type-body font-semibold text-status-alert-fg [overflow-wrap:anywhere]">Sent back{v.note ? `: ${v.note}` : ". Fix it and send again."}</p>
        ) : null}
        <EarlierDecisions list={v.earlier} />
      </div>
      <KitForm fields={ASK} how={how} initial={{ cases: String(v.noCase ? 1 : (v.cases ?? 2)), pdf: kept.size ? "sent" : "" }} draftKey={draftKey} sendLabel={v.state === "sent_back" ? "Send again" : "Send cases and ask for attendance"} sendingLabel={`Sending ${pct}%`} onSend={(a) => send(a)} onClose={onClose} />
      {patient ? (
        <DetailsFound
          found={patient.found}
          caseNo={patient.caseNo}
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
