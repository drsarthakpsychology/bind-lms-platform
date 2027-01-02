import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { placeView } from "@/api/adapt-learn";
import type { DoubtPlace } from "@/api/contract";
import { useDoubts, useMe, useStudyHome } from "@/api/queries";
import { Button, Field, forgetField, goBack, leaveTo, type Option, Panel, Picker, say, Screen, Segmented, T, Tick } from "@/next/kit";
import { placeLine, WRONG_TEXT } from "@/screens/doubts/place";
import { FALLBACK_CONDUCT } from "@/screens/wall/conduct-words";
import { PatientFound, Rules } from "./ask-here";
import { useAsk } from "./ask";
import { shelves } from "./families";
import { askFor, enc } from "./words";

/** Asked from a page of another area: `/doubts/ask?place=<DoubtPlace as JSON>`. */
function placeOf(raw: unknown): DoubtPlace | undefined {
  try {
    return typeof raw === "string" ? placeView(JSON.parse(raw)).place : undefined;
  } catch {
    return undefined;
  }
}
/** Ask a doubt from the list: the question, the subject if it belongs to one, and Send. */
export function AskPage() {
  const params = useLocalSearchParams<{ place?: string; to?: string }>();
  // "Write to Kavya" on another page: private from the start, and its draft never shows up in a question to the batch.
  const { keep: KEEP, title, label, hint, kind: first } = askFor(params.to);
  const place = React.useMemo(() => placeOf(params.place), [params.place]);
  const [wrong, setWrong] = React.useState(false);
  const me = useMe().data;
  const study = useStudyHome(me?.access?.can?.study !== false && !me?.access?.lecturesOnly);
  const list = useDoubts(false);
  const [text, setText] = React.useState("");
  const [topic, setTopic] = React.useState<string | null>(null);
  const [kind, setKind] = React.useState<number>(first);
  const [rules, setRules] = React.useState(false);
  const ask = useAsk(KEEP);
  // The rules on the phone when the server's could not be read: the step is never skipped.
  const conduct = list.data ? (list.data.conduct && !list.data.conduct.accepted ? list.data.conduct : null) : FALLBACK_CONDUCT;
  const subjects: Option[] = [{ id: "", title: "No subject" }, ...shelves(study.data?.modules ?? []).flatMap((f) => f.subjects.map((m) => ({ id: m.title, title: m.title, sub: f.title })))];
  const go = async (agreed: boolean, falseAlarm = false) => {
    setRules(false);
    const r = await ask.send({ text, wrong, place, topic: topic || undefined, kind: kind ? "complaint" : "doubt", agreed }, falseAlarm);
    if (!r) return false;
    forgetField(KEEP);
    say(r.how === "sent" ? "Sent. Kavya replies between 11 and 5, sometimes later." : "Saved. It goes by itself when the internet is back.");
    if (r.how === "sent" && r.id) router.replace(`/doubt/${enc(r.id)}`);
    else if (place) goBack("/doubts");
    else leaveTo("/doubts");
    return true;
  };
  // Something is wrong goes only to Kavya: no rules for the batch.
  const send = () => {
    if (conduct && !kind) {
      setRules(true);
      return undefined;
    }
    return go(false);
  };
  return (
    <Screen
      title={title}
      back="/doubts"
      testID="ask"
      dock={
        <Button icon="send" onPress={send} off={text.trim().length < 8 && !wrong ? (first ? "Write your message" : "Write your question") : false} testID="ask-send">
          Send
        </Button>
      }
    >
      {place ? <T v="small">{placeLine(place)}</T> : null}
      {place?.q ? <Tick on={wrong} title={WRONG_TEXT} onPress={() => setWrong((w) => !w)} /> : null}
      <Field label={label} hint={hint} value={text} onChange={(v) => { ask.clear(); setText(v); }} lines={5} keep={KEEP} error={ask.error} max={4000} testID="ask-text" />
      {ask.patient ? <PatientFound found={ask.patient} onSend={() => go(!!conduct, true)} /> : null}
      {subjects.length > 1 && !place ? <Picker label="Subject" empty="No subject" title="What is it about?" value={topic} options={subjects} onChange={(id) => setTopic(id || null)} /> : null}
      <View style={{ gap: 6 }}>
        <Segmented label="Who reads it" items={["My batch and Kavya", "Only Kavya"]} on={kind} onChange={setKind} />
        <T v="small">{kind ? "Your batch does not see it." : "Your name is shown. Never write a patient’s name."}</T>
      </View>
      <Panel open={rules} onClose={() => setRules(false)} title={conduct?.title ?? "Before you post"} foot={<Button icon="check" onPress={() => go(true)}>I agree, send</Button>} testID="ask-rules">
        {conduct ? <Rules rules={conduct} bare /> : null}
      </Panel>
    </Screen>
  );
}
