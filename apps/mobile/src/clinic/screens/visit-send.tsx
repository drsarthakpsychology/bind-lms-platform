import { useQueryClient } from "@tanstack/react-query";
import { FileText, Minus, Plus } from "lucide-react-native";
import * as React from "react";
import { Platform, View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { Button, IconButton, Label, QuietEmpty, Stone, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { openLink } from "@/lib/open";
import type { Picked } from "@/lecture/handin";
import { RollingNumber } from "@/motion";
import { space, useTheme } from "@/theme";
import { clinicKeys } from "../api";
import { todayIST } from "../logic";
import { checkPdf, newPaperJob, type PaperJob } from "../papers";
import { pickPdf } from "../pick-pdf";
import { planCalls } from "../plan-api";
import { DetailsTick } from "../details-tick";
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

function SendForm({ v, maxBytes, onDone, onCancel }: { v: Visit; maxBytes: number; onDone: (v: Visit) => void; onCancel?: () => void }) {
  const c = useTheme();
  const [n, setN] = React.useState(v.cases ?? 2);
  const [file, setFile] = React.useState<Picked | null>(null);
  const [clean, setClean] = React.useState(false);
  const [share, setShare] = React.useState<number | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  // Kept for Try again: a finished upload is never sent twice.
  const job = React.useRef<PaperJob | null>(null);
  const id = `send-${v.assignmentId}`;
  const busy = share !== null;
  const step = (d: number) => setN((x) => Math.max(1, Math.min(MAX_CASES, x + d)));
  const bad = (line: string) => {
    haptic.warn();
    setError(line);
  };
  const pick = async () => {
    setError(null);
    try {
      const f = await pickPdf();
      if (!f) return;
      const no = checkPdf(f, maxBytes);
      if (no) return bad(no);
      setFile(f);
      // Another file: its details have to be checked again.
      setClean(false);
    } catch {
      setError("The file picker did not open. Try again.");
    }
  };
  const send = async () => {
    if (busy) return;
    if (!file) return bad("Add your PDF first.");
    if (!clean) return bad(PATIENT_DETAILS.missing);
    setError(null);
    setShare(0);
    try {
      job.current ??= newPaperJob();
      const done = await sendVisit(v.assignmentId, n, file, setShare, job.current);
      haptic.success();
      job.current = null;
      onDone(done);
    } catch (e) {
      bad(messageOf(e));
    } finally {
      setShare(null);
    }
  };
  return (
    <Stone pad={space[5]} testID={id}>
      <View style={{ gap: space[4] }}>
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
        <T>How many cases did you take?</T>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space[5] }} accessible accessibilityRole="adjustable" accessibilityLabel={`Cases taken: ${n}`} accessibilityActions={[{ name: "increment" }, { name: "decrement" }]} onAccessibilityAction={(e) => !busy && step(e.nativeEvent.actionName === "increment" ? 1 : -1)}>
          <IconButton label="One less" onPress={() => !busy && step(-1)} testID={`${id}-minus`}>
            <Minus size={24} color={n <= 1 ? c.faint : c.ink} />
          </IconButton>
          <View style={{ minWidth: 72, alignItems: "center" }}>
            <RollingNumber v="display" value={n} />
          </View>
          <IconButton label="One more" onPress={() => !busy && step(1)} testID={`${id}-plus`}>
            <Plus size={24} color={n >= MAX_CASES ? c.faint : c.ink} />
          </IconButton>
        </View>
        <View style={{ gap: space[2] }}>
          <T>One PDF with all your cases</T>
          {file ? (
            <T v="small" tone="muted" testID={`${id}-file`}>
              {file.name}
            </T>
          ) : null}
          <Button small kind="quiet" full={false} icon={<FileText size={18} color={c.ink} />} label={file ? "Pick another PDF" : "Add PDF"} disabled={busy} onPress={() => void pick()} testID={`${id}-pick`} />
          <PdfHowTo ios={Platform.OS === "ios"} testID={`${id}-how`} />
        </View>
        <DetailsTick
          on={clean}
          disabled={busy}
          onChange={(x) => {
            setError(null);
            setClean(x);
          }}
          testID={`${id}-clean`}
        />
        {busy ? (
          <View accessible accessibilityRole="progressbar" accessibilityLabel="Sending" accessibilityValue={{ min: 0, max: 100, now: Math.round(share * 100) }} style={{ height: 6, borderRadius: 3, backgroundColor: c.hairline, overflow: "hidden" }}>
            <View style={{ width: `${Math.round(share * 100)}%`, height: 6, backgroundColor: c.dark ? c.lime : c.brand }} />
          </View>
        ) : null}
        {error ? (
          <T v="small" tone="alert" accessibilityRole="alert" testID={`${id}-error`}>
            {error}
          </T>
        ) : null}
        <Button label={busy ? `Sending ${Math.round(share * 100)}%` : v.state === "sent_back" ? "Send again" : "Send cases and ask for attendance"} disabled={busy} needsServer onPress={() => void send()} testID={`${id}-go`} />
        {onCancel ? <Button kind="text" full label="Cancel" disabled={busy} onPress={onCancel} testID={`${id}-cancel`} /> : null}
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
  const { todo, sent } = splitVisits(d.visits);
  // One day at a time: the day it was opened for, else the newest one owed. The others wait as one line each.
  const open = todo.find((v) => v.assignmentId === picked) ?? todo[0];
  const done = (v: Visit) => {
    setChanging(null);
    // The day comes back as it now stands: show it at once, then read everything again.
    qc.setQueryData<W.ClinicMyVisitCases>(visitKeys.mine, (old) => (old ? { ...old, visits: old.visits.map((x) => (x.assignmentId === v.assignmentId ? v : x)) } : old));
    toast.show(`Sent. ${v.cases === null ? "" : `${caseCount(v.cases)}. `}The admin approves it, then you are present.`);
    void qc.invalidateQueries({ queryKey: clinicKeys.all });
  };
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
