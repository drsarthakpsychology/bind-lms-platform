import { onlineManager, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircleQuestion } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { doubtListView } from "@/api/adapt-learn";
import type { AskDoubtBody, DoubtPlace } from "@/api/contract";
import { ApiFailure, messageOf } from "@/api/errors";
import { newWriteKey, queueWrite } from "@/api/queued";
import { useMe } from "@/api/queries";
import { api } from "@/auth";
import { Button, Chips, Field, Sheet, T } from "@/ds";
import { DetailsFound } from "@/forms/details-found";
import { haptic } from "@/lib/haptics";
import { findPatientDetails, type PatientDetail } from "@/lib/patient-details";
import { pushOnce } from "@/api/prefetch";
import { layout, space, useTheme } from "@/theme";
import { askWords, placeLine, samePlace, WRONG_TEXT } from "./place";

/**
 * The one Ask button for every learning page and question (the website's
 * AskHere). It sits in the page, never over it; the sheet has one box and
 * Send, carries where the student was, and the answer shows here once there is
 * one. With weak internet the words are kept and sent later, once only.
 * Never place it inside a running timed test.
 */

const SPOTS = ["doubts", "spots"] as const;
const WAIT_MS = 8000;

const useSpots = (enabled: boolean) =>
  useQuery({ queryKey: SPOTS, enabled, staleTime: 60_000, queryFn: async () => doubtListView(await api.get<unknown>("/doubts", { query: { spots: 1 } })) });

export function AskHere({ place, testID = "ask-here" }: { place: DoubtPlace; testID?: string }) {
  const c = useTheme();
  const qc = useQueryClient();
  const role = useMe().data?.role;
  const staff = role === "admin" || role === "view_admin";
  const q = useSpots(!staff);
  const [open, setOpen] = React.useState(false);
  const [text, setText] = React.useState("");
  const [wrong, setWrong] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [note, setNote] = React.useState<string | null>(null);
  const [patient, setPatient] = React.useState<PatientDetail[] | null>(null);
  const clientId = React.useRef<string | null>(null);

  const closed = q.error instanceof ApiFailure && ["scope", "access_block", "feature_off", "feature_locked"].includes(q.error.code);
  if (staff || closed) return null;

  const mine = q.data?.items.filter((d) => d.place && samePlace(d.place, place)) ?? [];
  const answered = mine.find((d) => d.answer);
  const asked = answered ?? mine[0];
  const rules = q.data?.conduct && !q.data.conduct.accepted ? q.data.conduct : null;

  const send = async (falseAlarm = false) => {
    const words = askWords(text, wrong);
    if (!words) return setNote("Write your question first.");
    setNote(null);
    // Checked here first: words kept for later must not be refused when nobody is looking.
    const found = falseAlarm ? [] : findPatientDetails(words.title, words.body);
    setPatient(found.length ? found : null);
    if (found.length) return haptic.warn();
    setBusy(true);
    clientId.current ??= newWriteKey();
    const body: AskDoubtBody = { ...words, place: { ...place, ...(wrong && place.q ? { wrong: true } : {}) }, clientId: clientId.current, acceptConduct: rules ? true : undefined, ...(falseAlarm ? { falseAlarm: true } : {}) };
    const write = queueWrite({ method: "POST", path: "/doubts", body, key: clientId.current });
    // Offline, or slow: the write is kept on the phone and goes by itself.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const later = !onlineManager.isOnline()
      ? Promise.resolve("later" as const)
      : new Promise<"later">((r) => (timer = setTimeout(() => r("later"), WAIT_MS)));
    const done = write.then(
      () => "sent" as const,
      (e: unknown) => ({ error: messageOf(e) }),
    );
    void done.then((r) => r === "sent" && void qc.invalidateQueries({ queryKey: ["doubts"] }));
    const r = await Promise.race([done, later]);
    clearTimeout(timer);
    setBusy(false);
    if (typeof r === "object") {
      haptic.warn();
      return setNote(r.error);
    }
    haptic.success();
    setText("");
    setWrong(false);
    clientId.current = null;
    setNote(r === "sent" ? "Sent. The answer will show here and in Doubts." : "Saved. It will be sent when the internet is back.");
  };

  return (
    <View style={{ gap: space[2], alignSelf: "stretch" }} testID={testID}>
      {answered?.answer ? (
        <View style={{ backgroundColor: c.card, borderRadius: layout.radius, padding: space[4], gap: space[1] }} testID={`${testID}-answer`}>
          <T v="caption" tone="muted">
            {answered.answer.by === "faculty" ? "VIBHA answered your doubt" : "Your doubt has an answer"}
          </T>
          <T v="small" numberOfLines={6}>
            {answered.answer.body}
          </T>
        </View>
      ) : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: space[4] }}>
        <Button kind="text" label="Ask a doubt" icon={<MessageCircleQuestion size={18} color={c.link} />} onPress={() => { setNote(null); setOpen(true); }} testID={`${testID}-open`} />
        {asked ? <Button kind="text" label={answered ? "Open it" : "See your doubt"} onPress={() => pushOnce(`/doubt/${encodeURIComponent(asked.id)}`)} testID={`${testID}-see`} /> : null}
      </View>
      {open ? (
        <Sheet open={open} onClose={() => setOpen(false)} title="Ask a doubt" testID={`${testID}-sheet`}>
          <View style={{ gap: space[3] }}>
            <T v="small" tone="muted">
              {placeLine(place)}
            </T>
            {place.q ? <Chips label="Quick reason" options={[{ id: "wrong", name: WRONG_TEXT }]} value={wrong ? "wrong" : ""} onChange={() => setWrong((w) => !w)} /> : null}
            <Field label="Your question" value={text} onChangeText={(v) => { setPatient(null); setText(v); }} area maxLength={4000} placeholder={wrong ? "Why? (optional)" : "What is not clear?"} testID={`${testID}-text`} />
            {rules ? (
              <View style={{ gap: space[1] }}>
                {rules.rules.map((r) => (
                  <T key={r} v="caption" tone="muted">
                    {r}
                  </T>
                ))}
              </View>
            ) : null}
            {patient ? <DetailsFound found={patient} busy={busy} onFalseAlarm={() => void send(true)} testID={`${testID}-patient`} /> : null}
            {note ? (
              <T v="small" accessibilityLiveRegion="polite">
                {note}
              </T>
            ) : null}
            <Button label={rules ? "I agree, send" : "Send"} busy={busy} disabled={!askWords(text, wrong)} onPress={() => void send()} testID={`${testID}-send`} />
          </View>
        </Sheet>
      ) : null}
    </View>
  );
}
