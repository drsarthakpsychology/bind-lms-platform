import { Stack } from "expo-router";
import { Award, FileText, FolderDown } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { DateField } from "@/admin/date-field";
import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { useQueryClient } from "@/api/queries";
import { todayIST } from "@/clinic/logic";
import { Button, Chips, Field, QuietEmpty, Row, Screen, Sheet, Stone, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Enter } from "@/motion";
import { Group, Load } from "@/screens/me/parts";
import { space, useTheme } from "@/theme";
import { courseEndCalls, courseEndKeys, openCourseFile, requestFormId, useMyRequests } from "./api";
import { askedLine, KIND_TITLE, longDate, standingLines, stateWords } from "./words";

/**
 * My requests. What was asked for comes first, with where it stands. Under it
 * the three things to ask for; each opens its short form from below.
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

function AskSheet({ kind, standing, onClose }: { kind: W.CourseRequestKind | null; standing?: W.CertStanding | null; onClose: () => void }) {
  return (
    <Sheet open={kind !== null} onClose={onClose} title={kind ? KIND_TITLE[kind] : ""} testID="ask-sheet">
      {kind ? <AskForm key={kind} kind={kind} standing={standing} onClose={onClose} /> : null}
    </Sheet>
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

function AskForm({ kind, standing, onClose }: { kind: W.CourseRequestKind; standing?: W.CertStanding | null; onClose: () => void }) {
  const qc = useQueryClient();
  const [purpose, setPurpose] = React.useState("");
  const [addressedTo, setAddressedTo] = React.useState("");
  const [neededBy, setNeededBy] = React.useState("");
  const [about, setAbout] = React.useState("");
  const [delivery, setDelivery] = React.useState<"post" | "collect">("post");
  const [address, setAddress] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const [clientId] = React.useState(requestFormId);

  const send = async () => {
    if (busy) return;
    const t = (s: string) => s.trim();
    if (kind === "letter" && (!t(purpose) || !t(addressedTo) || !t(about))) return setErr("Fill in what it is for, who it is written to, and a few lines about you.");
    if (kind === "certificate" && delivery === "post" && (!t(address) || t(phone).replace(/\D/g, "").length < 8)) return setErr("Fill in your full address and a phone number.");
    const body: W.CourseRequestBody =
      kind === "letter"
        ? { kind, purpose: t(purpose), addressedTo: t(addressedTo), neededBy: neededBy || null, about: t(about), clientId }
        : kind === "data"
          ? { kind, clientId }
          : delivery === "post"
            ? { kind, delivery, address: t(address), phone: t(phone), clientId }
            : { kind, delivery, clientId };
    setBusy(true);
    setErr(null);
    try {
      await courseEndCalls.ask(body);
      haptic.success();
      toast.show("Sent. You will get a notice when it moves.");
      void qc.invalidateQueries({ queryKey: courseEndKeys.mine });
      onClose();
    } catch (e) {
      setErr(`Not sent. ${messageOf(e)}`);
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: space[4] }}>
      {kind === "letter" ? (
        <>
          <Field label="What is it for?" value={purpose} onChangeText={setPurpose} maxLength={200} placeholder="Master's in clinical psychology" testID="ask-purpose" />
          <Field label="Who is it written to?" value={addressedTo} onChangeText={setAddressedTo} maxLength={200} placeholder="The admissions office, name of the college" testID="ask-to" />
          <DateField label="When do you need it? (optional)" value={neededBy} onChange={setNeededBy} min={todayIST()} optional="No date" testID="ask-by" />
          <Field label="A few lines about you" area value={about} onChangeText={setAbout} maxLength={1500} placeholder="What you did here, and what you want to do next" testID="ask-about" />
        </>
      ) : null}
      {kind === "certificate" ? (
        <>
          <Standing standing={standing} />
          <Chips
            label="How do you want it?"
            value={delivery}
            onChange={setDelivery}
            options={[
              { id: "post" as const, name: "Send by post" },
              { id: "collect" as const, name: "I will collect it" },
            ]}
          />
          {delivery === "post" ? (
            <>
              <Field label="Full address with PIN code" area value={address} onChangeText={setAddress} maxLength={500} autoComplete="street-address" testID="ask-address" />
              <Field label="Phone number for the delivery" value={phone} onChangeText={setPhone} maxLength={25} keyboardType="phone-pad" autoComplete="tel" testID="ask-phone" />
              <T v="small" tone="muted">
                Only the admin sees your address.
              </T>
            </>
          ) : null}
        </>
      ) : null}
      {kind === "data" ? <T>You get one file with everything VIBHA keeps about you. It opens here for 7 days once the admin approves it.</T> : null}
      {err ? (
        <T v="small" tone="danger" accessibilityLiveRegion="polite" testID="ask-error">
          {err}
        </T>
      ) : null}
      <Button label="Send request" busy={busy} needsServer onPress={() => void send()} testID="ask-send" />
    </View>
  );
}

export function RequestsScreen() {
  const c = useTheme();
  const q = useMyRequests();
  const [asking, setAsking] = React.useState<W.CourseRequestKind | null>(null);
  const icon = { size: 20, color: c.ink };
  return (
    <Screen testID="my-requests" title="My requests" gap={space[5]} onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <Stack.Screen options={{ title: "" }} />
      <Load q={q} what="your requests">
        {(d) => {
          if (!d.ready) return <QuietEmpty testID="requests-off" title="Not switched on yet" body="You will be able to ask for a letter, your certificate and your data here." />;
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
      <AskSheet kind={asking} standing={q.data?.standing} onClose={() => setAsking(null)} />
    </Screen>
  );
}
