import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { Platform, View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { Button, Label, QuietEmpty, Stone, T, toast } from "@/ds";
import type { Answers, FormField } from "@/forms/fields";
import { DetailsFound, patientOf } from "@/forms/details-found";
import { clearDraft } from "@/lib/drafts";
import type { PatientDetail } from "@/lib/patient-details";
import { PdfPickQ, SentQ } from "@/forms/kit";
import { KitForm, type Hows, type SendResult } from "@/forms/kit-form";
import { openLink } from "@/lib/open";
import type { Picked } from "@/lecture/handin";
import { space } from "@/theme";
import { clinicKeys } from "../api";
import { dateLabel, todayIST } from "../logic";
import { checkPdf, newPaperJob, type PaperJob } from "../papers";
import { pickPdf } from "../pick-pdf";
import { planCalls } from "../plan-api";
import { SENT_WORDS } from "../opd-day";
import { PdfHowTo } from "../opd-day-card";
import { caseCount, caseName, PATIENT_DETAILS, splitVisits, visitLine } from "../requests";
import { caseNoOf, sendVisit, visitKeys } from "../visit-upload";
import { Pill, StoneList } from "../ui";

/**
 * My OPD day: how many cases I took and one PDF FOR EACH, sent together, once,
 * as on the website. The upload IS the request for attendance: the admin approves it
 * (the cases count and I am present) or
 * sends it back with what to fix; then the same form opens again.
 */
type Visit = W.ClinicVisitCase;
export const MAX_CASES = 20;
const PILL = { to_send: { text: "To send", tone: "warn" }, waiting: { text: "Waiting for approval", tone: "info" }, sent_back: { text: "Sent back", tone: "alert" }, accepted: { text: "Present", tone: "ok" } } as const;

const ASK: FormField[] = [
  { key: "cases", type: "stepper", label: "How many cases did you take?", required: true },
  { key: "pdf", type: "long_text", label: "One PDF for each case", required: true, help: PATIENT_DETAILS.remind },
  { key: "clean", type: "checkbox", label: PATIENT_DETAILS.tick, required: true },
];

type Job = { file: Picked; job: PaperJob };
const countOf = (x: unknown) => Math.max(1, Math.min(MAX_CASES, Math.floor(Number(x)) || 1));
const caseNos = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
/** The PDFs of a day, case 1 first. */
const pdfsOf = (v: Visit): W.ClinicCaseFile[] => (v.files?.length ? v.files : v.paperId ? [{ paperId: v.paperId, name: v.fileName, caseNo: 1 }] : []);

/** The count, a PDF for each case and the tick, on one screen, as on the website. Nothing leaves the phone before the tick. */
function SendForm({ v, maxBytes, onDone, onCancel }: { v: Visit; maxBytes: number; onDone: (v: Visit) => void; onCancel?: () => void }) {
  // By case number. Each job is kept for the next try: a finished upload is never sent twice.
  const [jobs, setJobs] = React.useState<Readonly<Record<number, Job>>>({});
  const [pct, setPct] = React.useState(0);
  // Patient details the server found in a PDF, with the answers sent: "false alarm" hands in the same files.
  const [patient, setPatient] = React.useState<{ found: PatientDetail[]; caseNo: number | null; a: Answers } | null>(null);
  const [again, setAgain] = React.useState<{ busy: boolean; error: string | null }>({ busy: false, error: null });
  const id = `send-${v.assignmentId}`;
  // Sent before and still there: stays unless another PDF is picked for that case.
  const kept = new Map(pdfsOf(v).map((f, i) => [f.caseNo ?? i + 1, f]));
  const how: Hows = {
    cases: { min: 1, max: MAX_CASES, check: (x) => (Number(x) >= 1 && Number(x) <= MAX_CASES ? null : `Pick 1 to ${MAX_CASES}.`) },
    pdf: {
      // Another file: its details have to be checked again. A picked file cannot wait in a draft.
      clears: ["clean"],
      keep: false,
      missing: "Add your PDF first.",
      check: (_x, all) => {
        const nos = caseNos(countOf(all.cases));
        const none = nos.find((n) => !jobs[n] && !kept.has(n));
        if (none) return nos.length === 1 ? "Add your PDF first." : `Add the PDF of case ${none}.`;
        for (const n of nos) {
          const twin = nos.find((m) => m < n && jobs[m] && jobs[n] && jobs[m].file.name === jobs[n].file.name && jobs[m].file.size === jobs[n].file.size);
          if (twin) return `Case ${twin} and case ${n} are the same PDF. Add one PDF for each case.`;
        }
        return null;
      },
      draw: (q) => {
        const nos = caseNos(countOf(q.values.cases));
        return (
          <View style={{ gap: space[4] }}>
            <View style={{ gap: space[1] }}>
              <T v="bodyStrong">{q.label}</T>
              <T v="small" tone="muted">
                {`${nos.length > 1 ? "Do not put two cases in one PDF. " : ""}${q.help ?? ""}`}
              </T>
            </View>
            {nos.map((n) => (
              <PdfPickQ
                key={n}
                label={`Case ${n}`}
                required={q.required}
                testID={n === 1 ? q.testID : `${q.testID}-${n}`}
                file={jobs[n]?.file ?? null}
                sentName={jobs[n] ? null : (kept.get(n)?.name ?? (kept.has(n) ? "your PDF" : null))}
                pick={pickPdf}
                check={(f) => checkPdf(f, maxBytes)}
                onFile={(f) => {
                  setPatient(null);
                  setJobs((old) => ({ ...old, [n]: { file: f, job: newPaperJob() } }));
                  q.onChange(`${n}:${f.name}`);
                }}
              />
            ))}
            {q.error ? (
              <T v="small" tone="alert" accessibilityRole="alert">
                {q.error}
              </T>
            ) : null}
            <PdfHowTo ios={Platform.OS === "ios"} testID={`${id}-how`} />
          </View>
        );
      },
    },
    clean: { keep: false, missing: PATIENT_DETAILS.missing },
  };
  const send = async (a: Answers, falseAlarm = false): Promise<SendResult> => {
    const pdfs = caseNos(countOf(a.cases)).map((n) => jobs[n] ?? (kept.has(n) ? { paperId: kept.get(n)!.paperId } : null));
    const none = pdfs.indexOf(null);
    if (none >= 0) return { ok: false, error: `Add the PDF of case ${none + 1}.` };
    setPct(0);
    setPatient(null);
    // A failure is thrown: the form says it in the server's own words.
    let done: Visit;
    try {
      done = await sendVisit(v.assignmentId, pdfs.filter((p) => p !== null), (share) => setPct(Math.round(share * 100)), falseAlarm);
    } catch (e) {
      const found = patientOf(e);
      if (!found) throw e;
      setPatient({ found, caseNo: caseNoOf(e), a });
      return { ok: false, error: "" };
    }
    onDone(done);
    return { ok: true };
  };
  return (
    <Stone pad={space[5]} testID={id}>
      <View style={{ gap: space[5] }}>
        <View style={{ gap: space[1] }}>
          <T v="h3" num>
            {visitLine({ ...v, start: null, end: null }, todayIST())}
          </T>
          {v.lastDate ? (
            <T v="small" tone="muted">
              Last date to send: {dateLabel(v.lastDate)}
            </T>
          ) : null}
          {v.state === "sent_back" ? (
            <T v="bodyStrong" tone="alert" testID={`${id}-back`}>
              {v.note ? `Sent back: ${v.note}` : "Sent back. Fix it and send again."}
            </T>
          ) : null}
        </View>
        <KitForm fields={ASK} how={how} initial={{ cases: String(v.cases ?? 2), pdf: kept.size ? "sent" : "" }} draftKey={`visit-${v.assignmentId}`} sendLabel={v.state === "sent_back" ? "Send again" : "Send cases and ask for attendance"} sendingLabel={`Sending ${pct}%`} onSend={(a) => send(a)} onClose={onCancel} testID={`${id}-form`} />
        {patient ? (
          <DetailsFound
            found={patient.found}
            caseNo={patient.caseNo}
            busy={again.busy}
            onFalseAlarm={() => {
              setAgain({ busy: true, error: null });
              void send(patient.a, true)
                .then(async (r) => {
                  if (r.ok) await clearDraft(`visit-${v.assignmentId}`);
                  setAgain({ busy: false, error: r.ok ? null : r.error });
                })
                .catch((e: unknown) => setAgain({ busy: false, error: messageOf(e) }));
            }}
            testID={`${id}-patient`}
          />
        ) : null}
        {again.error ? (
          <T v="small" tone="alert" accessibilityRole="alert">
            {again.error}
          </T>
        ) : null}
      </View>
    </Stone>
  );
}

function SentRow({ v, onChange }: { v: Visit; onChange: () => void }) {
  const files = pdfsOf(v);
  const open = async (paperId: string) => {
    try {
      await openLink((await planCalls.myFile(paperId)).url);
    } catch (e) {
      toast.show(messageOf(e));
    }
  };
  return (
    <View testID={`sent-${v.assignmentId}`} style={{ paddingVertical: space[3], paddingHorizontal: space[4], gap: space[1] }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <T v="bodyStrong" num>
            {visitLine({ ...v, start: null, end: null }, todayIST())}
          </T>
          {v.cases !== null ? (
            <T v="small" tone="muted" num>
              {caseCount(v.cases)}
            </T>
          ) : null}
        </View>
        <Pill tone={PILL[v.state].tone}>{PILL[v.state].text}</Pill>
      </View>
      {files.length ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[4] }}>
          {files.map((f, i) => (
            <Button key={f.paperId} small kind="text" full={false} label={files.length > 1 ? `Open ${caseName(f, i).toLowerCase()}` : "Open PDF"} onPress={() => void open(f.paperId)} testID={`sent-${v.assignmentId}-open${i ? `-${i + 1}` : ""}`} />
          ))}
          {v.state === "waiting" && v.canSend ? <Button small kind="text" full={false} label="Change" onPress={onChange} testID={`sent-${v.assignmentId}-change`} /> : null}
        </View>
      ) : null}
    </View>
  );
}

export function VisitSend({ d, day }: { d: W.ClinicMyVisitCases; /** The OPD day this was opened for: its form is the open one. */ day?: string }) {
  const qc = useQueryClient();
  const [changing, setChanging] = React.useState<string | null>(null);
  const [picked, setPicked] = React.useState(day);
  const [justSent, setJustSent] = React.useState<Visit | null>(null);
  const { todo, sent } = splitVisits(d.visits);
  // One day at a time: the day it was opened for, else the newest one owed. The others wait as one line each.
  const open = todo.find((v) => v.assignmentId === picked) ?? todo[0];
  const done = (v: Visit) => {
    setChanging(null);
    // The day comes back as it now stands: show it at once, then read everything again.
    qc.setQueryData<W.ClinicMyVisitCases>(visitKeys.mine, (old) => (old ? { ...old, visits: old.visits.map((x) => (x.assignmentId === v.assignmentId ? v : x)) } : old));
    setJustSent(v);
    void qc.invalidateQueries({ queryKey: clinicKeys.all });
  };
  if (justSent) return <SentQ line={`${justSent.cases === null ? "" : `${caseCount(justSent.cases)}. `}${SENT_WORDS}`} label="See my cases" onPress={() => setJustSent(null)} testID="visit-sent" />;
  if (!todo.length && !sent.length) return <QuietEmpty sketch="calendar" title="Nothing to send yet" body="On your OPD day you send your cases here and ask for attendance." testID="visits-empty" />;
  return (
    <View style={{ gap: space[5] }}>
      {open ? <SendForm key={`${open.assignmentId}-${open.paperId ?? ""}`} v={open} maxBytes={d.maxBytes} onDone={done} /> : null}
      {todo.length > 1 ? (
        <View style={{ gap: space[2] }}>
          <Label>Other days to send</Label>
          <StoneList testID="visits-owed">
            {todo
              .filter((v) => v !== open)
              .map((v) => (
                <View key={v.assignmentId} style={{ flexDirection: "row", alignItems: "center", gap: space[3], paddingVertical: space[2], paddingHorizontal: space[4] }}>
                  <T v="bodyStrong" num style={{ flex: 1, minWidth: 0 }}>
                    {visitLine({ ...v, start: null, end: null }, todayIST())}
                  </T>
                  <Button small kind="quiet" full={false} label="Send" onPress={() => setPicked(v.assignmentId)} testID={`owed-${v.assignmentId}`} />
                </View>
              ))}
          </StoneList>
        </View>
      ) : null}
      {sent.length ? (
        <View style={{ gap: space[2] }}>
          <Label>Sent</Label>
          {sent.filter((v) => v.assignmentId === changing).map((v) => <SendForm key={v.assignmentId} v={v} maxBytes={d.maxBytes} onDone={done} onCancel={() => setChanging(null)} />)}
          <StoneList testID="visits-sent">
            {sent.filter((v) => v.assignmentId !== changing).map((v) => (
              <SentRow key={v.assignmentId} v={v} onChange={() => setChanging(v.assignmentId)} />
            ))}
          </StoneList>
        </View>
      ) : null}
    </View>
  );
}
