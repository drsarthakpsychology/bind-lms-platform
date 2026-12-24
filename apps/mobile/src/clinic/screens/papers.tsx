import { useQueryClient } from "@tanstack/react-query";
import { FileText } from "lucide-react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { BackBar, Button, EmptyState, Label, OwnHeader, ProgressLine, Screen, SkeletonCard, SkeletonGroup, Stone, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { openLink } from "@/lib/open";
import { DetailsFound, patientOf } from "@/forms/details-found";
import type { PatientDetail } from "@/lib/patient-details";
import type { Picked } from "@/lecture/handin";
import { AreaProvider, space, useTheme } from "@/theme";
import { clinicKeys, useOpd } from "../api";
import { DetailsTick } from "../details-tick";
import { ClinicLoaded } from "../loaded";
import { casesLine, pct } from "../logic";
import { caseTitle, checkPdf, KIND_NAME, needsUpload, newPaperJob, paperLine, uploadButton, uploadPaper, type MyCases, type PaperJob } from "../papers";
import { pickPdf } from "../pick-pdf";
import { planCalls, planKeys, useMyCases } from "../plan-api";
import { PATIENT_DETAILS } from "../requests";
import { useMyVisits } from "../visit-upload";
import { Pill, StoneList } from "../ui";
import { NOT_SET_UP } from "./plan-part";
import { VisitSend } from "./visit-send";

type Slot = W.ClinicOpdCase["papers"][number];
const slotKey = (caseId: string, kind: string) => `${caseId}|${kind}`;
const TONE: Record<W.ClinicOpdPaperState, "ok" | "warn" | "alert" | "info" | "quiet"> = { pending: "quiet", overdue: "alert", submitted: "info", under_review: "info", approved: "ok", changes_requested: "warn", rejected: "alert" };
const PILL: Record<W.ClinicOpdPaperState, string> = { pending: "To upload", overdue: "Late", submitted: "Uploaded", under_review: "Uploaded", approved: "Approved", changes_requested: "Needs changes", rejected: "Not accepted" };

/** One paper of one case: its state, and Upload (with progress, Try again that keeps what was sent), Open, or Upload again. */
function PaperLine({ c, slot, maxBytes, clean, jobs, onDone }: { c: W.ClinicOpdCase; slot: Slot; maxBytes: number; /** The tick that the patient's details are removed. */ clean: boolean; jobs: Map<string, PaperJob>; onDone: (r: W.ClinicOpdPaperDone, undo: (() => Promise<void>) | null) => void }) {
  const th = useTheme();
  const [share, setShare] = React.useState<number | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [file, setFile] = React.useState<Picked | null>(null);
  const [patient, setPatient] = React.useState<PatientDetail[] | null>(null);
  const again = slot.state === "changes_requested" || slot.state === "rejected";
  const send = async (f: Picked, falseAlarm = false) => {
    setError(null);
    setPatient(null);
    setShare(0);
    try {
      // The upload's job is made on the first send and kept for Try again (never during drawing).
      const k = slotKey(c.id, slot.kind);
      const job = jobs.get(k) ?? newPaperJob();
      jobs.set(k, job);
      const r = await uploadPaper(c.id, slot.kind, f, setShare, job, falseAlarm);
      haptic.success();
      setFile(null);
      onDone(r, async () => void (await planCalls.takeBack(r.paper.id)));
    } catch (e) {
      haptic.warn();
      const found = patientOf(e);
      if (found) setPatient(found);
      else setError(messageOf(e));
    } finally {
      setShare(null);
    }
  };
  const pick = async () => {
    setError(null);
    setPatient(null);
    if (!clean) {
      haptic.warn();
      return setError(PATIENT_DETAILS.missing);
    }
    try {
      const f = await pickPdf();
      if (!f) return;
      const bad = checkPdf(f, maxBytes);
      if (bad) {
        haptic.warn();
        return setError(bad);
      }
      setFile(f);
      await send(f);
    } catch {
      setError("The file picker did not open. Try again.");
    }
  };
  const open = async () => {
    if (!slot.current) return;
    try {
      const l = await planCalls.myFile(slot.current.id);
      await openLink(l.url);
    } catch (e) {
      toast.show(messageOf(e));
    }
  };
  const label = `${KIND_NAME[slot.kind]}: ${paperLine(slot, c.paperDueOn)}`;
  return (
    <View style={{ gap: space[2] }} testID={`paper-${c.id}-${slot.kind}`}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
        <FileText size={16} color={th.muted} />
        <T v="small" style={{ flex: 1 }} accessibilityLabel={label}>
          {KIND_NAME[slot.kind]}
        </T>
        <Pill tone={TONE[slot.state]}>{PILL[slot.state]}</Pill>
      </View>
      <T v="small" tone={slot.state === "overdue" || slot.state === "rejected" ? "alert" : "muted"} testID={`paper-${c.id}-${slot.kind}-line`}>
        {paperLine(slot, c.paperDueOn)}
      </T>
      {share !== null ? (
        <View accessible accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(share * 100) }} style={{ gap: space[1] }}>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: th.hairline, overflow: "hidden" }}>
            <View style={{ width: `${Math.round(share * 100)}%`, height: 6, backgroundColor: th.dark ? th.lime : th.brand }} />
          </View>
          <T v="caption" tone="muted" num testID={`paper-${c.id}-${slot.kind}-progress`}>
            {`Uploading ${Math.round(share * 100)}%`}
          </T>
        </View>
      ) : null}
      {patient && file ? <DetailsFound found={patient} busy={share !== null} onFalseAlarm={() => void send(file, true)} testID={`paper-${c.id}-${slot.kind}-patient`} /> : null}
      {error ? (
        <T v="small" tone="alert" accessibilityRole="alert" testID={`paper-${c.id}-${slot.kind}-error`}>
          {error}
        </T>
      ) : null}
      {share !== null ? null : error && file ? (
        <Button small kind="quiet" full={false} label="Try again" onPress={() => void send(file)} testID={`paper-${c.id}-${slot.kind}-retry`} />
      ) : needsUpload(slot.state) ? (
        <Button small kind={slot.state === "overdue" || again ? "primary" : "quiet"} full={false} label={uploadButton(slot.kind, again)} needsServer onPress={() => void pick()} testID={`paper-${c.id}-${slot.kind}-upload`} />
      ) : slot.current ? (
        <Button small kind="text" full={false} label="Open" onPress={() => void open()} testID={`paper-${c.id}-${slot.kind}-open`} />
      ) : null}
    </View>
  );
}

function CaseBlock({ c, maxBytes, clean, jobs, onDone }: { c: W.ClinicOpdCase; maxBytes: number; clean: boolean; jobs: Map<string, PaperJob>; onDone: (r: W.ClinicOpdPaperDone, undo: (() => Promise<void>) | null) => void }) {
  return (
    <View style={{ paddingVertical: space[3], paddingHorizontal: space[4], gap: space[3] }} testID={`case-${c.id}`}>
      <T v="bodyStrong">{caseTitle(c)}</T>
      {c.papers.map((p) => (
        <PaperLine key={p.kind} c={c} slot={p} maxBytes={maxBytes} clean={clean} jobs={jobs} onDone={onDone} />
      ))}
    </View>
  );
}

/** Cases with a paper still to upload come first; the rest follow. */
export function splitCases(cases: W.ClinicOpdCase[]): { todo: W.ClinicOpdCase[]; done: W.ClinicOpdCase[] } {
  const todo = cases.filter((c) => c.papers.some((p) => needsUpload(p.state)));
  const rank = (c: W.ClinicOpdCase) => (c.papers.some((p) => p.state === "overdue" || p.state === "rejected" || p.state === "changes_requested") ? 0 : 1);
  return { todo: [...todo].sort((a, b) => rank(a) - rank(b) || (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)), done: cases.filter((c) => !todo.includes(c)) };
}

function Body({ d }: { d: MyCases }) {
  const qc = useQueryClient();
  // Each paper's upload, kept while the screen is open: Try again carries on and never makes a second paper.
  const [jobs] = React.useState(() => new Map<string, PaperJob>());
  const { todo, done } = splitCases(d.cases);
  const [clean, setClean] = React.useState(false);
  const refresh = () => void qc.invalidateQueries({ queryKey: clinicKeys.all });
  const onDone = (r: W.ClinicOpdPaperDone, undo: (() => Promise<void>) | null) => {
    // The case comes back with the paper in it: show it at once, then read everything again.
    qc.setQueryData<MyCases>(planKeys.cases, (old) => (old ? { ...old, cases: old.cases.map((c) => (c.id === r.case.id ? r.case : c)) } : old));
    for (const k of [...jobs.keys()]) if (k.startsWith(`${r.case.id}|${r.paper.kind}`)) jobs.delete(k);
    // The next PDF has to be checked again.
    setClean(false);
    toast.show("Uploaded. Waiting for review.", undo ? { action: { label: "Undo", onPress: () => void undo().then(refresh, (e: unknown) => toast.show(messageOf(e))) } } : undefined);
    refresh();
  };
  return (
    <View style={{ gap: space[5] }}>
      {todo.length ? (
        <View style={{ gap: space[2] }}>
          <Label>Cases done offline, to upload</Label>
          <DetailsTick on={clean} onChange={setClean} testID="papers-clean" />
          <StoneList testID="papers-todo">
            {todo.map((c) => (
              <CaseBlock key={c.id} c={c} maxBytes={d.maxBytes} clean={clean} jobs={jobs} onDone={onDone} />
            ))}
          </StoneList>
        </View>
      ) : null}
      {done.length ? (
        <View style={{ gap: space[2] }}>
          <Label>Cases done offline</Label>
          <StoneList testID="papers-done">
            {done.map((c) => (
              <CaseBlock key={c.id} c={c} maxBytes={d.maxBytes} clean={clean} jobs={jobs} onDone={onDone} />
            ))}
          </StoneList>
        </View>
      ) : null}
    </View>
  );
}

/** Cases done of the ones asked, extra ones apart. Nothing while it loads or fails: sending never waits for it. */
function CaseCount() {
  const o = useOpd().data;
  if (!o) return null;
  const line = casesLine(o.done, o.total, o.extras);
  return (
    <Stone pad={space[5]} testID="papers-count">
      <View style={{ gap: space[2] }}>
        <T v="h3" num>
          {line}
        </T>
        <ProgressLine value={pct(o.done, o.total) ?? 0} label={line} />
      </View>
    </Stone>
  );
}

/**
 * My cases: how many are done, then each OPD day's number of cases and one PDF, sent together
 * (./visit-send.tsx). Cases done offline still have one paper each, below,
 * only when there are any.
 */
export function PapersScreen() {
  // Opened from an OPD day card: that day's form is the open one.
  const { day } = useLocalSearchParams<{ day?: string }>();
  const visits = useMyVisits();
  const q = useMyCases();
  const offline = q.data?.ready ? { ...q.data, cases: q.data.cases.filter((c) => c.source !== "opd") } : null;
  return (
    <AreaProvider area="home">
      <OwnHeader />
      <Screen area="home" safeTop plain top={<BackBar home="/clinic/opd" />} title="My cases" testID="clinic-papers" onRefresh={() => void Promise.all([visits.refetch(), q.refetch()])} refreshing={visits.isRefetching || q.isRefetching}>
        <ClinicLoaded
          q={visits}
          what="your cases"
          skeleton={
            <SkeletonGroup label="Loading your cases">
              <SkeletonCard h={260} />
              <SkeletonCard h={72} />
            </SkeletonGroup>
          }
        >
          {(d) => (
            <View style={{ gap: space[5] }}>
              <CaseCount />
              {d.ready ? <VisitSend key={day} d={d} day={day} /> : <EmptyState mood="soon" title={NOT_SET_UP.title} body={NOT_SET_UP.body} testID="papers-off" />}
              {offline?.cases.length ? <Body d={offline} /> : null}
            </View>
          )}
        </ClinicLoaded>
      </Screen>
    </AreaProvider>
  );
}
