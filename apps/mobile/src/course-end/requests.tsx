import { Stack, useLocalSearchParams } from "expo-router";
import { Award, FileText, FolderDown } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { useQueryClient } from "@/api/queries";
import { todayIST } from "@/clinic/logic";
import { Button, QuietEmpty, Row, Screen, Stone, T, toast } from "@/ds";
import { SentQ } from "@/forms/kit";
import { KitForm } from "@/forms/kit-form";
import { Enter } from "@/motion";
import { Group, Load } from "@/screens/me/parts";
import { space, useTheme } from "@/theme";
import { courseEndCalls, courseEndKeys, openCourseFile, requestFormId, useMyRequests } from "./api";
import { DATA_LINE, REQUEST_FIELDS, requestBody, requestHow } from "./request-form";
import { askedLine, KIND_TITLE, longDate, standingLines, stateWords } from "./words";

/**
 * My requests. What was asked for comes first, with where it stands. Under it
 * the three things to ask for; each opens its short form in its place.
 */

const isOpen = (r: W.CourseRequest) => r.status === "waiting" || r.status === "preparing";
/** The India day an instant falls on. */
const dayOf = (iso: string) => new Date(Date.parse(iso) + 5.5 * 3600_000).toISOString().slice(0, 10);

function Mine({ r }: { r: W.CourseRequest }) {
  const qc = useQueryClient();
  const [busy, setBusy] = React.useState(false);
  const s = stateWords(r);
  const cancel = async () => {
    setBusy(true);
    try {
      await courseEndCalls.cancel(r.id);
      toast.show("Request cancelled");
    } catch (e) {
      toast.show(messageOf(e));
    }
    setBusy(false);
    void qc.invalidateQueries({ queryKey: courseEndKeys.mine });
  };
  return (
    <Stone pad={space[4]} testID={`request-${r.id}`}>
      <View style={{ gap: space[2] }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: space[3] }}>
          <T v="bodyStrong">{KIND_TITLE[r.kind]}</T>
          <T v="small" tone={r.status === "declined" ? "danger" : r.status === "ready" ? "link" : "muted"} testID={`request-${r.id}-state`}>
            {s.word}
          </T>
        </View>
        <T v="small" tone="muted">
          {askedLine(r)}
        </T>
        {s.line ? <T v="small">{s.line}</T> : null}
        {r.status === "declined" && r.note ? <T v="small">Reason: {r.note}</T> : null}
        {r.canDownload ? (
          <>
            <Button
              kind="quiet"
              label="Download my data"
              busy={busy}
              needsServer
              onPress={() => {
                setBusy(true);
                void openCourseFile(() => courseEndCalls.dataFile(r.id)).finally(() => setBusy(false));
              }}
              testID={`request-${r.id}-download`}
            />
            {r.readyUntil && Number.isFinite(Date.parse(r.readyUntil)) ? (
              <T v="caption" tone="muted">
                {`Until ${longDate(dayOf(r.readyUntil))}`}
              </T>
            ) : null}
          </>
        ) : null}
        {r.status === "waiting" ? <Button kind="text" full={false} label="Cancel request" busy={busy} needsServer onPress={() => void cancel()} testID={`request-${r.id}-cancel`} /> : null}
      </View>
    </Stone>
  );
}

/** What is done so far. It never stops the student from asking. */
function Standing({ standing }: { standing?: W.CertStanding | null }) {
  const lines = standingLines(standing);
  if (!lines.length) return null;
  return (
    <View style={{ gap: space[2] }} testID="cert-standing">
      {lines.map((l) => (
        <View key={l.label} style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: space[3] }}>
          <T v="bodyStrong">{l.label}</T>
          <T num>{`${l.value}. ${l.met ? "Done" : "Not yet"}`}</T>
        </View>
      ))}
      <T v="small" tone="muted">You can ask now either way. The admin decides.</T>
    </View>
  );
}

function AskForm({ kind, standing, phone, onClose, onSent }: { kind: W.CourseRequestKind; standing?: W.CertStanding | null; phone?: string | null; onClose: () => void; onSent: () => void }) {
  const qc = useQueryClient();
  // The same id on a second try, so a form that did arrive is not stored twice.
  const [clientId] = React.useState(requestFormId);
  const base = requestHow(todayIST());
  return (
    <View style={{ gap: space[5] }}>
      {kind === "certificate" ? <Standing standing={standing} /> : null}
      <KitForm
        fields={REQUEST_FIELDS[kind]}
        initial={kind === "certificate" && phone ? { phone } : undefined}
        how={{ ...base, address: { ...base.address, input: { autoComplete: "street-address" } } }}
        draftKey={kind === "data" ? null : `request-${kind}`}
        sendLabel="Send request"
        beforeSend={kind === "data" ? () => <T>{DATA_LINE}</T> : undefined}
        onClose={onClose}
        onSend={async (a) => {
          try {
            await courseEndCalls.ask(requestBody(kind, a, clientId));
          } catch (e) {
            return { ok: false, error: `Not sent. ${messageOf(e)}` };
          }
          void qc.invalidateQueries({ queryKey: courseEndKeys.mine });
          onSent();
          return { ok: true };
        }}
        testID="ask"
      />
    </View>
  );
}

export function RequestsScreen() {
  const c = useTheme();
  const q = useMyRequests();
  // Opened from Certificates with the form already picked. The form closes to the list.
  const { ask } = useLocalSearchParams<{ ask?: string }>();
  const [picked, setAsking] = React.useState<W.CourseRequestKind | null | undefined>(undefined);
  const waits = q.data?.items.some((r) => r.kind === "certificate" && isOpen(r)) ?? false;
  const asking = picked === undefined ? (ask === "certificate" && !waits ? "certificate" : null) : picked;
  const [sent, setSent] = React.useState(false);
  const icon = { size: 20, color: c.ink };
  return (
    <Screen testID="my-requests" title={asking ? KIND_TITLE[asking] : "Letters and certificates"} gap={space[5]} onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <Stack.Screen options={{ title: "" }} />
      <Load q={q} what="your requests">
        {(d) => {
          if (!d.ready) return <QuietEmpty testID="requests-off" title="Not switched on yet" body="You will be able to ask for a letter, your certificate and your data here." />;
          if (sent) return <SentQ line="You will get a notice when it moves." label="See my requests" onPress={() => setSent(false)} testID="ask-done" />;
          if (asking)
            return (
              <AskForm
                key={asking}
                kind={asking}
                standing={d.standing}
                phone={d.phone}
                onClose={() => setAsking(null)}
                onSent={() => {
                  setAsking(null);
                  setSent(true);
                }}
              />
            );
          const has = (k: W.CourseRequestKind) => d.items.some((r) => r.kind === k && isOpen(r));
          const certOpen = d.certificate && !has("certificate");
          return (
            <View style={{ gap: space[5] }}>
              {d.items.length ? (
                <View style={{ gap: space[3] }}>
                  {d.items.map((r, i) => (
                    <Enter key={r.id} i={i}>
                      <Mine r={r} />
                    </Enter>
                  ))}
                </View>
              ) : null}
              <Group title="Ask for">
                <Row testID="ask-letter" title={KIND_TITLE.letter} meta="For a course, a job or an internship" icon={<FileText {...icon} />} onPress={() => setAsking("letter")} />
                <Row testID="ask-certificate" title={KIND_TITLE.certificate} meta={!d.certificate ? "Opens once your certificate has been given" : has("certificate") ? "You have asked for this" : "Ask any time. By post, or collect it from us"} icon={<Award {...icon} />} onPress={certOpen ? () => setAsking("certificate") : undefined} />
                <Row testID="ask-data" title={KIND_TITLE.data} meta={has("data") ? "You have asked for this" : "Everything kept about you, in one file"} icon={<FolderDown {...icon} />} onPress={has("data") ? undefined : () => setAsking("data")} />
              </Group>
            </View>
          );
        }}
      </Load>
    </Screen>
  );
}
