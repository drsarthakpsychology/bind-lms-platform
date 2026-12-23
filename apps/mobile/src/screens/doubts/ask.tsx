import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { Send } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type { AskDoubtBody, AskDoubtResult, Conduct } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { qo, useDoubts, useMe, useStudyHome } from "@/api/queries";
import { api } from "@/auth";
import { Button, Chips, Field, Label, Screen, Stone, T } from "@/ds";
import { DetailsFound, patientOf } from "@/forms/details-found";
import type { PatientDetail } from "@/lib/patient-details";
import { toast } from "@/ds/toast";
import { useDraft } from "@/lib/drafts";
import { haptic } from "@/lib/haptics";
import { FALLBACK_CONDUCT, useConductGate } from "@/screens/wall/conduct";
import { space, useTheme } from "@/theme";

const KINDS = [
  { id: "doubt" as const, name: "A doubt" },
  { id: "complaint" as const, name: "Something is wrong" },
];

/** The modules you are on now (the next one first), as topic chips, at most four. */
function useTopicChoices(enabled: boolean): { id: string; name: string }[] {
  const q = useStudyHome();
  if (!enabled || !q.data) return [];
  const next = "moduleId" in q.data.next ? q.data.next.moduleId : null;
  const mods = q.data.modules;
  const now = [...mods.filter((m) => m.id === next), ...mods.filter((m) => m.id !== next && m.status.pct > 0 && !m.status.complete)];
  const picked = (now.length ? now : mods.filter((m) => !m.status.complete)).slice(0, 4);
  return picked.map((m) => ({ id: m.title, name: m.title }));
}

/** One id per doubt, the same on every try, so a Try again after a lost answer is not posted twice. */
export function newClientId(): string {
  return `a${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

const DRAFT = "ask-doubt";

/** Ask a doubt: the question, a little detail, topic chips from what you are studying, one action pinned low. */
export function AskScreen() {
  const qc = useQueryClient();
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [topic, setTopic] = React.useState("");
  const [kind, setKind] = React.useState<"doubt" | "complaint">("doubt");
  const [error, setError] = React.useState<string | null>(null);
  // What seems to name a patient, and whether the rules were agreed on that try.
  const [patient, setPatient] = React.useState<{ found: PatientDetail[]; agreed: boolean } | null>(null);
  const [busy, setBusy] = React.useState(false);
  const me = useMe().data;
  const studyOpen = me?.access?.can?.study !== false && !me?.access?.lecturesOnly;
  const topics = useTopicChoices(studyOpen);
  // The posting rules come with the doubts list (already loaded when Ask opens from it).
  const doubts = useDoubts(false);
  const gate = useConductGate(doubts.data?.conduct);
  // What is typed stays on the phone until it is sent.
  const draft = useDraft(DRAFT, { title, body, topic, kind: kind === "complaint" ? kind : "" }, (d) => {
    if (typeof d.title === "string") setTitle(d.title);
    if (typeof d.body === "string") setBody(d.body);
    if (typeof d.topic === "string") setTopic(d.topic);
    if (d.kind === "complaint") setKind("complaint");
  });
  const clientId = React.useRef(newClientId());
  const submit = () => {
    if (title.trim().length < 8) {
      haptic.warn();
      return setError("Write your question in a full sentence.");
    }
    // The posting rules first, until agreed. Something is wrong goes only to the school: no rules step.
    if (kind === "complaint") return void send(false);
    if (doubts.data) return gate.check((agreed) => void send(agreed));
    // The rules are the same on every doubts list: one that is already on the phone (Mine) will do, with no wait.
    const saved = qc.getQueriesData<{ conduct?: Conduct }>({ queryKey: ["doubts"] }).find(([key, d]) => (key[1] === "mine" || key[1] === "all") && !!d && typeof d === "object");
    if (saved?.[1]) return gate.check((agreed) => void send(agreed), saved[1].conduct);
    // No doubts list is here yet: fetch it now, so the step is never skipped.
    void (async () => {
      setBusy(true);
      const rules = await qc
        .fetchQuery(qo.doubts(false))
        .then((d) => ({ ok: true as const, conduct: d.conduct }))
        .catch(() => ({ ok: false as const, conduct: undefined }));
      setBusy(false);
      // Not fetched (no internet for a moment): the rules this app carries. An older server sends none: no step.
      gate.check((agreed) => void send(agreed), rules.ok ? rules.conduct : FALLBACK_CONDUCT);
    })();
  };
  const send = async (agreed: boolean, falseAlarm = false) => {
    setPatient(null);
    setBusy(true);
    setError(null);
    try {
      const b: AskDoubtBody = { title: title.trim(), body: body.trim(), topic: topic.trim() || undefined, markAs: kind, clientId: clientId.current, acceptConduct: agreed || undefined, ...(falseAlarm ? { falseAlarm: true } : {}) };
      const r = await api.post<AskDoubtResult>("/doubts", b);
      clientId.current = newClientId();
      draft.clear();
      haptic.success();
      toast.show("Posted");
      // The new doubt opens at once; the lists are read again in the background (never waited for).
      void qc.invalidateQueries({ queryKey: ["doubts"] });
      router.replace(`/doubt/${encodeURIComponent(r.id)}`);
    } catch (e) {
      haptic.warn();
      const found = patientOf(e);
      if (found) setPatient({ found, agreed });
      else setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  const c = useTheme();
  const ready = title.trim().length >= 8;
  return (
    <Screen plain testID="ask" gap={space[5]} footer={<Button label="Post" icon={<Send size={18} color={c.onPrimary} />} busy={busy} needsServer onPress={submit} testID="ask-submit" />}>
      {gate.sheet}
      {patient ? <DetailsFound found={patient.found} busy={busy} onFalseAlarm={() => void send(patient.agreed, true)} testID="ask-patient" /> : null}
      {/* The preview: how it will look in the list, updating as you type. */}
      <Stone quiet={!ready} testID="ask-preview">
        <View style={{ gap: space[1] }}>
          <T v="label" tone="muted">
            {kind === "complaint" ? "Something is wrong" : "Your doubt"}
            {topic.trim() ? ` · ${topic.trim()}` : ""}
          </T>
          <T v="h3" tone={title.trim() ? "ink" : "muted"}>
            {title.trim() || "Your question shows here as you type"}
          </T>
        </View>
      </Stone>
      <Field label="Your question" value={title} onChangeText={(v) => { setPatient(null); setTitle(v); }} error={error} maxLength={200} returnKeyType="next" placeholder="Ask it in one full sentence" testID="ask-title" />
      <Field label="More detail (optional)" value={body} onChangeText={(v) => { setPatient(null); setBody(v); }} area maxLength={4000} testID="ask-body" />
      <View style={{ gap: space[2] }}>
        <Field label="Topic (optional)" value={topic} onChangeText={setTopic} placeholder="For example: Depression" maxLength={120} testID="ask-topic" />
        {topics.length ? <Chips label="Your topics" options={topics} value={topic} onChange={setTopic} /> : null}
      </View>
      <View style={{ gap: space[2] }}>
        <Label>This is</Label>
        <Chips label="This is" options={KINDS} value={kind} onChange={setKind} />
      </View>
    </Screen>
  );
}
