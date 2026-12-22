import { useQueryClient } from "@tanstack/react-query";
import { File } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { FileText } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { BackBar, Button, EmptyState, Label, OwnHeader, QuietEmpty, Screen, SkeletonCard, SkeletonGroup, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { openLink } from "@/lib/open";
import type { Picked } from "@/lecture/handin";
import { AreaProvider, space, useTheme } from "@/theme";
import { clinicKeys } from "../api";
import { ClinicLoaded } from "../loaded";
import { photosToPdf } from "../images-to-pdf";
import { caseTitle, checkPdf, sizeOf, type PickedPdf, KIND_NAME, needsUpload, newPaperJob, paperLine, uploadPaper, type MyCases, type PaperJob } from "../papers";
import { planCalls, planKeys, useMyCases } from "../plan-api";
import { Pill, StoneList } from "../ui";
import { NOT_SET_UP } from "./plan-part";

type Slot = W.ClinicOpdCase["papers"][number];
const slotKey = (caseId: string, kind: string) => `${caseId}|${kind}`;
const TONE: Record<W.ClinicOpdPaperState, "ok" | "warn" | "alert" | "info" | "quiet"> = { pending: "quiet", overdue: "alert", submitted: "info", under_review: "info", approved: "ok", changes_requested: "warn", rejected: "alert" };
const PILL: Record<W.ClinicOpdPaperState, string> = { pending: "To upload", overdue: "Late", submitted: "Uploaded", under_review: "Uploaded", approved: "Approved", changes_requested: "Needs changes", rejected: "Not accepted" };

/** Pick one PDF from Files. Null when the person closed the picker. */
async function pickPdf(): Promise<PickedPdf | null> {
  const r = (await File.pickFileAsync({ mimeTypes: ["application/pdf"], multipleFiles: false } as never)) as { canceled: boolean; result: File | File[] | null };
  if (r.canceled || !r.result) return null;
  const f = Array.isArray(r.result) ? r.result[0] : r.result;
  if (!f) return null;
  const picked = { uri: f.uri, name: f.name, size: typeof f.size === "number" ? f.size : null };
  // No size from the picker: read it from the file itself before checking and sending.
  const t = (f as { type?: unknown; mimeType?: unknown }).type ?? (f as { mimeType?: unknown }).mimeType;
  return { ...picked, size: sizeOf(picked), mimeType: typeof t === "string" ? t : null };
}

/** One paper of one case: its state, and Upload (with progress, Try again that keeps what was sent), Open, or Upload again. */
function PaperLine({ c, slot, maxBytes, jobs, onDone }: { c: W.ClinicOpdCase; slot: Slot; maxBytes: number; jobs: Map<string, PaperJob>; onDone: (r: W.ClinicOpdPaperDone, undo: (() => Promise<void>) | null) => void }) {
  const th = useTheme();
  const [share, setShare] = React.useState<number | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [file, setFile] = React.useState<Picked | null>(null);
  const again = slot.state === "changes_requested" || slot.state === "rejected";
  const send = async (f: Picked) => {
    setError(null);
    setShare(0);
    try {
      // The upload's job is made on the first send and kept for Try again (never during drawing).
      const k = slotKey(c.id, slot.kind);
      const job = jobs.get(k) ?? newPaperJob();
      jobs.set(k, job);
      const r = await uploadPaper(c.id, slot.kind, f, setShare, job);
      haptic.success();
      setFile(null);
      onDone(r, async () => void (await planCalls.takeBack(r.paper.id)));
    } catch (e) {
      haptic.warn();
      setError(messageOf(e));
    } finally {
      setShare(null);
    }
  };
  const pick = async () => {
    setError(null);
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
  const takePhoto = async () => {
    setError(null);
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        haptic.warn();
        return setError("Camera is off. Allow camera access in your phone settings.");
      }
      const r = await ImagePicker.launchCameraAsync({ quality: 0.85 });
      if (r.canceled || !r.assets.length) return;
      const pdf = await photosToPdf(r.assets.map((a) => ({ uri: a.uri, mimeType: a.mimeType ?? null })));
      await send(pdf);
    } catch (e) {
      haptic.warn();
      setError(e instanceof Error ? e.message : "The photo did not work. Try again.");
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
      {error ? (
        <T v="small" tone="alert" accessibilityRole="alert" testID={`paper-${c.id}-${slot.kind}-error`}>
          {error}
        </T>
      ) : null}
      {share !== null ? null : error && file ? (
        <Button small kind="quiet" full={false} label="Try again" onPress={() => void send(file)} testID={`paper-${c.id}-${slot.kind}-retry`} />
      ) : needsUpload(slot.state) ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
          <Button small kind={slot.state === "overdue" || again ? "primary" : "quiet"} full={false} label={again ? "Photograph again" : "Take photo"} needsServer onPress={() => void takePhoto()} testID={`paper-${c.id}-${slot.kind}-photo`} />
          <Button small kind="quiet" full={false} label={again ? "Upload PDF again" : "Upload PDF"} needsServer onPress={() => void pick()} testID={`paper-${c.id}-${slot.kind}-upload`} />
        </View>
      ) : slot.current ? (
        <Button small kind="text" full={false} label="Open" onPress={() => void open()} testID={`paper-${c.id}-${slot.kind}-open`} />
      ) : null}
    </View>
  );
}

function CaseBlock({ c, maxBytes, jobs, onDone }: { c: W.ClinicOpdCase; maxBytes: number; jobs: Map<string, PaperJob>; onDone: (r: W.ClinicOpdPaperDone, undo: (() => Promise<void>) | null) => void }) {
  return (
    <View style={{ paddingVertical: space[3], paddingHorizontal: space[4], gap: space[3] }} testID={`case-${c.id}`}>
      <T v="bodyStrong">{caseTitle(c)}</T>
      {c.papers.map((p) => (
        <PaperLine key={p.kind} c={c} slot={p} maxBytes={maxBytes} jobs={jobs} onDone={onDone} />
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
  if (!d.ready) return <EmptyState mood="soon" title={NOT_SET_UP.title} body={NOT_SET_UP.body} testID="papers-off" />;
  const { todo, done } = splitCases(d.cases);
  const refresh = () => void qc.invalidateQueries({ queryKey: clinicKeys.all });
  const onDone = (r: W.ClinicOpdPaperDone, undo: (() => Promise<void>) | null) => {
    // The case comes back with the paper in it: show it at once, then read everything again.
    qc.setQueryData<MyCases>(planKeys.cases, (old) => (old ? { ...old, cases: old.cases.map((c) => (c.id === r.case.id ? r.case : c)) } : old));
    for (const k of [...jobs.keys()]) if (k.startsWith(`${r.case.id}|${r.paper.kind}`)) jobs.delete(k);
    toast.show("Uploaded. Waiting for review.", undo ? { action: { label: "Undo", onPress: () => void undo().then(refresh, (e: unknown) => toast.show(messageOf(e))) } } : undefined);
    refresh();
  };
  if (!d.cases.length) return <QuietEmpty sketch="calendar" title="No cases yet" body="After an OPD visit, log how many cases you took. Each case then needs its paper here." testID="papers-empty" />;
  return (
    <View style={{ gap: space[5] }}>
      {todo.length ? (
        <View style={{ gap: space[2] }}>
          <Label>To upload</Label>
          <StoneList testID="papers-todo">
            {todo.map((c) => (
              <CaseBlock key={c.id} c={c} maxBytes={d.maxBytes} jobs={jobs} onDone={onDone} />
            ))}
          </StoneList>
        </View>
      ) : (
        <QuietEmpty sketch="calendar" title="All papers are in" body="New cases show here after you log them." testID="papers-all-in" />
      )}
      {done.length ? (
        <View style={{ gap: space[2] }}>
          <Label>Uploaded</Label>
          <StoneList testID="papers-done">
            {done.map((c) => (
              <CaseBlock key={c.id} c={c} maxBytes={d.maxBytes} jobs={jobs} onDone={onDone} />
            ))}
          </StoneList>
        </View>
      ) : null}
    </View>
  );
}

/** My case papers: one PDF per case, uploaded from Files, and where each one stands. Offline cases show here too. */
export function PapersScreen() {
  const q = useMyCases();
  return (
    <AreaProvider area="home">
      <OwnHeader />
      <Screen area="home" safeTop plain top={<BackBar home="/clinic/opd" />} title="Case papers" testID="clinic-papers" onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
        <ClinicLoaded
          q={q}
          what="your case papers"
          skeleton={
            <SkeletonGroup label="Loading your case papers">
              <SkeletonCard h={140} />
              <SkeletonCard h={140} />
            </SkeletonGroup>
          }
        >
          {(d: MyCases) => <Body d={d} />}
        </ClinicLoaded>
      </Screen>
    </AreaProvider>
  );
}
