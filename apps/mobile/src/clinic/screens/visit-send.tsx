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
import { todayIST } from "../logic";
import { checkPdf, newPaperJob, type PaperJob } from "../papers";
import { pickPdf } from "../pick-pdf";
import { planCalls } from "../plan-api";
import { SENT_WORDS } from "../opd-day";
import { PdfHowTo } from "../opd-day-card";
import { caseCount, PATIENT_DETAILS, splitVisits, visitLine } from "../requests";
import { sendVisit, visitKeys } from "../visit-upload";
import { Pill, StoneList } from "../ui";

/**
 * My OPD day: how many cases I took and ONE PDF, sent together, once, as on
 * the website. The upload IS the request for attendance: the admin approves it
 * (the cases count and I am present) or
 * sends it back with what to fix; then the same form opens again.
 */
type Visit = W.ClinicVisitCase;
export const MAX_CASES = 20;
const PILL = { to_send: { text: "To send", tone: "warn" }, waiting: { text: "Waiting for approval", tone: "info" }, sent_back: { text: "Sent back", tone: "alert" }, accepted: { text: "Present", tone: "ok" } } as const;

const ASK: FormField[] = [
  { key: "cases", type: "stepper", label: "How many cases did you take?", required: true },
  { key: "pdf", type: "long_text", label: "One PDF with all your cases", required: true, help: PATIENT_DETAILS.remind },
  { key: "clean", type: "checkbox", label: PATIENT_DETAILS.tick, required: true },
];

/** Three quick things on one screen, as on the website. Nothing leaves the phone before the tick. */
function SendForm({ v, maxBytes, onDone, onCancel }: { v: Visit; maxBytes: number; onDone: (v: Visit) => void; onCancel?: () => void }) {
  const [file, setFile] = React.useState<Picked | null>(null);
  const [pct, setPct] = React.useState(0);
  // Patient details the server found in the PDF, with the answers sent: "false alarm" hands in the same file.
  const [patient, setPatient] = React.useState<{ found: PatientDetail[]; a: Answers } | null>(null);
  const [again, setAgain] = React.useState<{ busy: boolean; error: string | null }>({ busy: false, error: null });
  // Kept for the next try: a finished upload is never sent twice.
  const job = React.useRef<PaperJob | null>(null);
  const id = `send-${v.assignmentId}`;
  const how: Hows = {
    cases: { min: 1, max: MAX_CASES, check: (x) => (Number(x) >= 1 && Number(x) <= MAX_CASES ? null : `Pick 1 to ${MAX_CASES}.`) },
    pdf: {
      // Another file: its details have to be checked again. A picked file cannot wait in a draft.
      clears: ["clean"],
      keep: false,
      missing: "Add your PDF first.",
      check: () => (file ? null : "Add your PDF first."),
      draw: (q) => (
        <>
           <PdfPickQ
          label={q.label}
          required={q.required}
          help={q.help}
          error={q.error}
          testID={q.testID}
          file={file}
          pick={pickPdf}
          check={(f) => checkPdf(f, maxBytes)}
          onFile={(f) => {
            job.current = null;
            setPatient(null);
            setFile(f);
            q.onChange(f.name);
          }}
        />
           <PdfHowTo ios={Platform.OS === "ios"} testID={`${id}-how`} />
         </>
      ),
    },
    clean: { keep: false, missing: PATIENT_DETAILS.missing },
  };
  const send = async (a: Answers, falseAlarm = false): Promise<SendResult> => {
    if (!file) return { ok: false, error: "Add your PDF first." };
    setPct(0);
    setPatient(null);
    job.current ??= newPaperJob();
    // A failure is thrown: the form says it in the server's own words.
    let done: Visit;
    try {
      done = await sendVisit(v.assignmentId, Number(a.cases), file, (share) => setPct(Math.round(share * 100)), job.current, falseAlarm);
    } catch (e) {
      const found = patientOf(e);
      if (!found) throw e;
      setPatient({ found, a });
      return { ok: false, error: "" };
    }
    job.current = null;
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
          {v.state === "sent_back" ? (
            <T v="bodyStrong" tone="alert" testID={`${id}-back`}>
              {v.note ? `Sent back: ${v.note}` : "Sent back. Fix it and send again."}
            </T>
          ) : null}
        </View>
        <KitForm fields={ASK} how={how} initial={{ cases: String(v.cases ?? 2) }} draftKey={`visit-${v.assignmentId}`} sendLabel={v.state === "sent_back" ? "Send again" : "Send cases and ask for attendance"} sendingLabel={`Sending ${pct}%`} onSend={(a) => send(a)} onClose={onCancel} testID={`${id}-form`} />
        {patient ? (
          <DetailsFound
            found={patient.found}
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
  const open = async () => {
    try {
      await openLink((await planCalls.myFile(v.paperId!)).url);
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
      {v.paperId ? (
        <View style={{ flexDirection: "row", gap: space[4] }}>
          <Button small kind="text" full={false} label="Open PDF" onPress={() => void open()} testID={`sent-${v.assignmentId}-open`} />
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
