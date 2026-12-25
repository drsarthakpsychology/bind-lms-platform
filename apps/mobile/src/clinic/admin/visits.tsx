import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { Quiet, SmallButton, Status } from "@/admin/kit";
import { openStudent } from "@/admin/nav";
import { Group, Panel } from "@/admin/ui";
import { Button, Field, Sheet, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { openLink } from "@/lib/open";
import { pdfCheckLines } from "@/lib/patient-details";
import { Press } from "@/motion";
import { layout, space } from "@/theme";
import { adminClinicCalls } from "../api";
import { todayIST } from "../logic";
import { boardCalls } from "../plan-api";
import { caseCount, caseName, PATIENT_DETAILS, sentWords, visitLine } from "../requests";

/**
 * The PDFs of OPD days that have no session (and all of them from an older
 * server): a day with a session is decided on its own page (./opd-session.tsx). Accept is one
 * tap on the row: the cases count and the student is present that day (Undo
 * takes both back). Send back asks what to fix. Accepted ones have Take back.
 */
type Visit = W.ClinicAdminVisitCase;
type Fold = "notSent" | "accepted";

function Who({ v, today }: { v: Visit; today: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
      <Press accessibilityRole="button" accessibilityLabel={`Open ${v.name ?? "student"}`} onPress={() => openStudent(v.userId)} scale={0.98} style={{ flex: 1, minWidth: 0 }} innerStyle={{ minHeight: layout.target, justifyContent: "center" }}>
        <T v="bodyStrong">{v.name ?? "Student"}</T>
        <T v="small" tone="muted" num>
          {visitLine({ ...v, start: null, end: null }, today)}
        </T>
      </Press>
      <View style={{ alignItems: "flex-end" }}>
        {v.cases !== null ? (
          <T v="h3" num>
            {sentWords(v.cases, v.files?.length ?? 0)}
          </T>
        ) : null}
        {v.attendance === "none" ? null : <Status tone={v.attendance === "present" ? "ok" : "alert"}>{v.attendance === "present" ? "Present" : "Marked absent"}</Status>}
      </View>
    </View>
  );
}

export function SendBackSheet({ v, again = false, busy, onClose, onSend }: { v: { name: string | null } | null; /** Remove the PDFs and ask again, instead of Send back. */ again?: boolean; busy: boolean; onClose: () => void; onSend: (note: string) => void }) {
  const [note, setNote] = React.useState(again ? "Please send one clear PDF for each case." : "");
  const [error, setError] = React.useState<string | null>(null);
  const go = () => {
    if (!note.trim()) {
      haptic.warn();
      return setError("Write what the student has to fix.");
    }
    onSend(note.trim());
  };
  return (
    <Sheet open={!!v} onClose={onClose} title={v ? (again ? `Remove the PDFs of ${v.name ?? "the student"}?` : `Send back to ${v.name ?? "the student"}`) : ""} testID="visit-back-sheet">
      <View style={{ gap: space[4] }}>
        <View style={{ flexDirection: "row" }}>
          <SmallButton
            label={PATIENT_DETAILS.reason}
            onPress={() => {
              setError(null);
              setNote(PATIENT_DETAILS.note);
            }}
            testID="visit-back-details"
          />
        </View>
        <Field
          label={again ? "Why? The student sees this" : "What to fix"}
          value={note}
          onChangeText={(x) => {
            setError(null);
            setNote(x);
          }}
          error={error}
          maxLength={500}
          testID="visit-back-note"
        />
        <Button label={again ? "Remove and ask again" : "Send back"} busy={busy} needsServer onPress={go} testID="visit-back-go" />
      </View>
    </Sheet>
  );
}

export function VisitCases({ d, write }: { d: W.ClinicAdminVisitCases; write: boolean }) {
  const qc = useQueryClient();
  const [busy, setBusy] = React.useState<string | null>(null);
  const lock = React.useRef(false);
  const today = todayIST();
  const [open, setOpen] = React.useState<Fold[]>([]);
  const [back, setBack] = React.useState<Visit | null>(null);
  const [opening, setOpening] = React.useState<string | null>(null);
  const decide = async (v: Visit, body: W.ClinicVisitDecideBody): Promise<boolean> => {
    if (!v.paperId || lock.current) return false;
    lock.current = true;
    setBusy(`${v.paperId}:${body.decision}`);
    // Not the view-only guard: staff with the review permission may accept too (the server checks).
    try {
      const r = await adminClinicCalls.decideVisit(v.paperId, body);
      haptic.success();
      toast.show(`${v.name ?? "Student"}: ${r.message}`, body.decision === "take_back" ? undefined : { action: { label: "Undo", onPress: () => void decide(v, { decision: "take_back" }) } });
      return true;
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
      return false;
    } finally {
      lock.current = false;
      setBusy(null);
      void qc.invalidateQueries({ queryKey: ["admin"] });
    }
  };
  const pdf = async (paperId: string | null) => {
    if (!paperId || opening) return;
    setOpening(paperId);
    try {
      await openLink((await boardCalls.file(paperId)).url);
    } catch (e) {
      toast.show(messageOf(e));
    } finally {
      setOpening(null);
    }
  };
  const takeBack = (v: Visit) => (write ? <SmallButton label="Take back" busy={busy === `${v.paperId}:take_back`} onPress={() => decide(v, { decision: "take_back" })} testID={`visit-${v.assignmentId}-undo`} /> : null);
  // One button for each case.
  const openPdf = (v: Visit) =>
    v.files && v.files.length > 1 ? (
      v.files.map((f, i) => <SmallButton key={f.paperId} label={caseName(f, i)} busy={opening === f.paperId} onPress={() => pdf(f.paperId)} testID={`visit-${v.assignmentId}-pdf-${i + 1}`} />)
    ) : (
      <SmallButton label="Open PDF" busy={opening === v.paperId} onPress={() => pdf(v.paperId)} testID={`visit-${v.assignmentId}-pdf`} />
    );
  const row = (v: Visit, children?: React.ReactNode) => (
    <View key={v.assignmentId} testID={`visit-${v.assignmentId}`} style={{ paddingVertical: space[3], gap: space[2] }}>
      <Who v={v} today={today} />
      {children}
    </View>
  );
  const fold = (id: Fold, label: string, list: Visit[], body: (v: Visit) => React.ReactNode) =>
    list.length ? (
      <View style={{ gap: space[2] }}>
        <Button kind="text" label={`${open.includes(id) ? "Hide: " : ""}${label} (${list.length})`} onPress={() => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]))} testID={`visits-${id}`} />
        {open.includes(id) ? <Panel rows>{list.map(body)}</Panel> : null}
      </View>
    ) : null;
  return (
    <View style={{ gap: space[5] }}>
      <Group title="To accept" count={d.waiting.length || undefined} testID="visits-waiting">
        {d.waiting.length ? <Quiet>{PATIENT_DETAILS.check}</Quiet> : null}
        {d.waiting.length ? (
          <Panel rows>
            {d.waiting.map((v) =>
              row(
                v,
                <>
                  {pdfCheckLines(v.check).map((l) => (
                    <Status key={l} tone="warn">
                      {l}
                    </Status>
                  ))}
                  {write ? <Button label={`Accept ${v.cases === null ? "" : caseCount(v.cases)}`.trim()} busy={busy === `${v.paperId}:accept`} disabled={!!busy} needsServer onPress={() => void decide(v, { decision: "accept", ...(v.cases === null ? {} : { cases: v.cases }) })} testID={`visit-${v.assignmentId}-accept`} /> : null}
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
                    {openPdf(v)}
                    {write ? <SmallButton label="Send back" onPress={() => setBack(v)} testID={`visit-${v.assignmentId}-back`} /> : null}
                  </View>
                </>,
              ),
            )}
          </Panel>
        ) : (
          <Quiet>Nothing to accept.</Quiet>
        )}
      </Group>
      {d.sentBack.length ? (
        <Group title="Sent back" count={d.sentBack.length} testID="visits-sent-back">
          <Panel rows>
            {d.sentBack.map((v) =>
              row(
                v,
                <>
                  {v.note ? <T v="small">To fix: {v.note}</T> : null}
                  <View style={{ flexDirection: "row" }}>{takeBack(v)}</View>
                </>,
              ),
            )}
          </Panel>
        </Group>
      ) : null}
      {fold("notSent", "Came, nothing sent yet", d.notSent, (v) => row(v))}
      {fold("accepted", "Accepted", d.accepted, (v) =>
        row(
          v,
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
            {openPdf(v)}
            {takeBack(v)}
          </View>,
        ),
      )}
      <SendBackSheet key={back?.assignmentId ?? "none"} v={back} busy={!!busy} onClose={() => setBack(null)} onSend={(note) => back && void decide(back, { decision: "send_back", note }).then((ok) => ok && setBack(null))} />
    </View>
  );
}
