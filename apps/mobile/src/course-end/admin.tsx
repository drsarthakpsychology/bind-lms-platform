import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { adminCalls, useAdminAction, useRefreshAdmin } from "@/admin/api";
import { Loaded, Notice, Quiet, SmallButton, Status } from "@/admin/kit";
import { openStudent } from "@/admin/nav";
import { useAdminRole } from "@/admin/role";
import { Group, LockLine, Panel, Screen } from "@/admin/ui";
import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { pushOnce } from "@/api/prefetch";
import { useQueryClient } from "@/api/queries";
import { Button, Chips, Field, RowsSkeleton, Sheet, T, toast } from "@/ds";
import { openLink } from "@/lib/open";
import { Press } from "@/motion";
import { layout, space } from "@/theme";
import { courseEndCalls, courseEndKeys, openCourseFile, useCourseRequests, useLetter } from "./api";
import { askedLine, KIND_TITLE, standingLines, stateWords } from "./words";

/**
 * Letters, printed certificates and data copies students asked for.
 * `CourseRequestsPart` loads itself, so it can sit under Leave, OPD leave and
 * Online on the Requests screen. Same buttons as there: Approve acts at once
 * with Undo, Decline asks for the reason, a decided one has Take back.
 */
type Item = W.AdminCourseRequest;
const TONE = { waiting: "warn", preparing: "info", ready: "ok", declined: "alert", withdrawn: "quiet" } as const;

function Ask({ x }: { x: Item }) {
  return (
    <View style={{ gap: space[1] }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
        <Press accessibilityRole="button" accessibilityLabel={`Open ${x.name ?? "student"}`} onPress={() => openStudent(x.userId)} scale={0.98} style={{ flex: 1, minWidth: 0 }} innerStyle={{ minHeight: layout.target, justifyContent: "center" }}>
          <T v="bodyStrong">{x.name ?? "Student"}</T>
        </Press>
        {x.status === "waiting" ? null : <Status tone={TONE[x.status]}>{x.kind === "certificate" && x.step === "printed" ? "Printed" : stateWords(x).word}</Status>}
      </View>
      <T>{KIND_TITLE[x.kind]}</T>
      <T v="small" tone="muted">
        {askedLine(x)}
      </T>
      {standingLines(x.standing).map((l) => (
        <Status key={l.label} tone={l.met ? "ok" : "warn"}>{`${l.label} ${l.value}`}</Status>
      ))}
      {x.about ? <T v="small">{x.about}</T> : null}
      {x.address ? (
        <T v="small" selectable testID={`cr-${x.id}-address`}>
          {`${x.address.address}\nPhone ${x.address.phone}`}
        </T>
      ) : null}
      {x.note ? <T v="small">Your reason: {x.note}</T> : null}
    </View>
  );
}

function DeclineSheet({ item, busy, onClose, onDecline }: { item: Item | null; busy: boolean; onClose: () => void; onDecline: (note: string) => void }) {
  const [note, setNote] = React.useState("");
  return (
    <Sheet open={!!item} onClose={onClose} title={item ? `Decline: ${item.name ?? "student"}` : ""} testID="cr-decline-sheet">
      <View style={{ gap: space[4] }}>
        <Field label="Reason for the student" value={note} onChangeText={setNote} maxLength={300} testID="cr-decline-note" />
        <Button kind="quiet" label="Decline" busy={busy} disabled={!note.trim()} needsServer onPress={() => onDecline(note.trim())} testID="cr-decline-go" />
      </View>
    </Sheet>
  );
}

function Body({ d, title }: { d: W.AdminCourseRequests; title: string }) {
  const role = useAdminRole();
  const canWrite = d.canWrite && role.canWrite;
  const { run, busy } = useAdminAction();
  const [showDone, setShowDone] = React.useState(false);
  const [declining, setDeclining] = React.useState<Item | null>(null);
  const decide = async (x: Item, decision: W.CourseRequestDecision, note?: string): Promise<boolean> => {
    const r = await run("issue-certificate", () => courseEndCalls.decide({ id: x.id, decision, ...(note ? { note } : {}) }), { tag: `${x.id}:${decision}` });
    if (r === undefined) return false;
    toast.show(`${x.name ?? "Student"}: ${r.message}`, decision === "take_back" ? undefined : { action: { label: "Undo", onPress: () => void decide(x, "take_back") } });
    return true;
  };
  const main = (x: Item, decision: W.CourseRequestDecision, label: string) => (
    <View style={{ flexGrow: 1, flexBasis: "45%" }}>
      <Button small label={label} busy={busy === `${x.id}:${decision}`} disabled={!!busy} needsServer onPress={() => void decide(x, decision)} testID={`cr-${x.id}-${decision}`} />
    </View>
  );
  const quiet = (x: Item, id: string, label: string, onPress: () => void) => (
    <View style={{ flexGrow: 1, flexBasis: "45%" }}>
      <Button small kind="quiet" label={label} disabled={!!busy} onPress={onPress} testID={`cr-${x.id}-${id}`} />
    </View>
  );
  const openCertificate = async (id: string) => {
    try {
      await openLink((await adminCalls.certificatePdf(id)).url);
    } catch (e) {
      toast.show(messageOf(e));
    }
  };
  const row = (x: Item) => (
    <View key={x.id} testID={`cr-${x.id}`} style={{ paddingVertical: space[3], gap: space[3] }}>
      <Ask x={x} />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
        {canWrite && x.status === "waiting" ? main(x, "approve", "Approve") : null}
        {canWrite && x.status === "waiting" ? quiet(x, "decline", "Decline", () => setDeclining(x)) : null}
        {x.kind === "letter" && (x.status === "preparing" || (x.status === "ready" && x.letterSaved)) ? (
          <View style={{ flexGrow: 1, flexBasis: "45%" }}>
            <Button small kind={x.status === "preparing" ? "primary" : "quiet"} label={x.letterSaved ? "Open letter" : "Write letter"} disabled={!!busy} onPress={() => pushOnce(`/admin/course-letter/${x.id}`)} testID={`cr-${x.id}-letter`} />
          </View>
        ) : null}
        {x.kind === "certificate" && x.status === "preparing" && x.credentialId ? quiet(x, "certificate", "Open certificate", () => void openCertificate(x.credentialId!)) : null}
        {canWrite && x.kind === "certificate" && x.status === "preparing" && !x.credentialId ? quiet(x, "give", "Give the certificate", () => pushOnce(`/admin/certificates/new?to=${encodeURIComponent(x.userId)}&name=${encodeURIComponent(x.name ?? "Student")}&quick=1`)) : null}
        {canWrite && x.kind === "certificate" && x.status === "preparing" ? main(x, "printed", "Mark printed") : null}
        {canWrite && x.step === "printed" ? (x.delivery === "post" ? main(x, "posted", "Mark posted") : main(x, "collected", "Mark collected")) : null}
        {canWrite && x.status !== "waiting" ? <SmallButton label="Take back" busy={busy === `${x.id}:take_back`} onPress={() => decide(x, "take_back")} testID={`cr-${x.id}-back`} /> : null}
      </View>
    </View>
  );
  return (
    <View style={{ gap: space[5] }}>
      <Group title={title} count={d.waiting.length || undefined} testID="cr-waiting">
        {d.waiting.length ? <Panel rows>{d.waiting.map(row)}</Panel> : <Quiet>No letter, certificate or data requests waiting.</Quiet>}
      </Group>
      {d.working.length ? (
        <Group title="Being prepared" count={d.working.length} testID="cr-working">
          <Panel rows>{d.working.map(row)}</Panel>
        </Group>
      ) : null}
      {d.done.length ? <Button kind="text" label={showDone ? "Hide finished" : `Finished (${d.done.length})`} onPress={() => setShowDone((s) => !s)} testID="cr-done-toggle" /> : null}
      {showDone ? <Panel rows>{d.done.map(row)}</Panel> : null}
      <DeclineSheet key={declining?.id ?? "none"} item={declining} busy={!!busy} onClose={() => setDeclining(null)} onDecline={(note) => declining && void decide(declining, "decline", note).then((ok) => ok && setDeclining(null))} />
    </View>
  );
}

/** The whole part with its own data: put it on any admin screen. */
export function CourseRequestsPart({ title = "Letters, certificates, data" }: { title?: string }) {
  const q = useCourseRequests();
  return (
    <Loaded q={q} what="letter, certificate and data requests" skeleton={<RowsSkeleton />}>
      {(d) =>
        d.ready ? (
          <Body d={d} title={title} />
        ) : (
          <Group title={title}>
            <Quiet>Starts after the database update 2026_12_23_course_requests.sql is run.</Quiet>
          </Group>
        )
      }
    </Loaded>
  );
}

export function AdminCourseRequestsScreen() {
  const { refresh, refreshing } = useRefreshAdmin();
  const { canWrite } = useAdminRole();
  return (
    <Screen testID="admin-course-requests" title="Letters, certificates, data" onRefresh={refresh} refreshing={refreshing}>
      <CourseRequestsPart title="Waiting" />
      {canWrite ? null : <LockLine />}
    </Screen>
  );
}

/* ------------------------------------------------------------ the letter */

type LetterKind = "internship" | "recommendation";
const LETTERS: { id: LetterKind; name: string }[] = [
  { id: "internship", name: "Internship letter" },
  { id: "recommendation", name: "Recommendation letter" },
];
/** The same two rules as the website's src/lib/course-end/letter.ts. */
const letterKind = (body: string): LetterKind => (body.split("\n").some((l) => l.trim() === "Internship letter") ? "internship" : "recommendation");
const hasBlank = (body: string) => /\[Write [^\]]*\]/.test(body);

function LetterForm({ l }: { l: W.CourseLetter }) {
  const qc = useQueryClient();
  const role = useAdminRole();
  const { run, busy } = useAdminAction();
  const [text, setText] = React.useState(l.body);
  const [saved, setSaved] = React.useState<string | null>(l.saved ? l.body : null);
  const [opening, setOpening] = React.useState(false);
  const [kind, setKind] = React.useState<LetterKind>(() => letterKind(l.body));
  // What was typed in the letter that is not open now, so switching loses nothing.
  const [other, setOther] = React.useState<string | null>(null);
  const pick = (to: LetterKind) => {
    if (to === kind || !l.drafts) return;
    setOther(text);
    setText(other ?? l.drafts[to]);
    setKind(to);
  };
  const changed = saved === null || text.trim() !== saved.trim();
  const keep = async () => {
    const r = await run("issue-certificate", () => courseEndCalls.keepLetter(l.id, text.trim()), { done: "Letter saved", tag: "letter" });
    if (!r) return;
    setText(r.body);
    setSaved(r.body);
    qc.setQueryData(courseEndKeys.letter(l.id), r);
  };
  return (
    <View style={{ gap: space[4] }}>
      {l.about ? (
        <Notice>
          <View style={{ gap: 2 }}>
            <T v="caption" tone="muted">
              The student wrote
            </T>
            <T v="small">{l.about}</T>
          </View>
        </Notice>
      ) : null}
      {role.canWrite && l.drafts ? <Chips label="Which letter" options={LETTERS} value={kind} onChange={pick} testID="letter-kind" /> : null}
      <Field label="Letter" area value={text} onChangeText={setText} maxLength={6000} editable={role.canWrite} scrollEnabled={false} testID="letter-body" />
      <T v="small" tone="muted">
        Made from saved facts. Fill in the parts in square brackets. If they joined online, say so. A blank line to sign is added at the end.
      </T>
      {role.canWrite && changed ? <Button label="Save letter" busy={busy === "letter"} disabled={!text.trim()} needsServer onPress={() => void keep()} testID="letter-save" /> : null}
      {!changed && hasBlank(text) ? <T v="small">Fill in every part in square brackets, then save the letter.</T> : null}
      {!changed && !hasBlank(text) ? (
        <Button
          label="Open PDF to print"
          busy={opening}
          needsServer
          onPress={() => {
            setOpening(true);
            void openCourseFile(() => courseEndCalls.letterFile(l.id)).finally(() => setOpening(false));
          }}
          testID="letter-pdf"
        />
      ) : null}
    </View>
  );
}

/** One letter: the draft to edit, then its PDF. Mark ready stays on the list. */
export function CourseLetterScreen() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const q = useLetter(String(id));
  return (
    <Screen testID="admin-course-letter" title="Letter" lead={q.data?.name}>
      <Loaded q={q} what="the letter" skeleton={<RowsSkeleton />}>
        {(l) => <LetterForm key={l.id} l={l} />}
      </Loaded>
    </Screen>
  );
}
