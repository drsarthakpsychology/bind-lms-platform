import * as React from "react";
import { View } from "react-native";

import type { Conduct, DoubtPlace } from "@/api/contract";
import { FALSE_ALARM, patientDetailsMessage, type PatientDetail } from "@/lib/patient-details";
import { config } from "@/lib/config";
import { openLink } from "@/lib/open";
import { Badge, Button, Card, Field, forgetField, Lines, Link, Panel, Quiet, Row, say, T, Tick } from "@/next/kit";
import { placeLine, WRONG_TEXT } from "@/screens/doubts/place";
import { useAsk, useSpot } from "./ask";

/** What seems to name a patient, and the way to say it does not. */
export function PatientFound({ found, onSend }: { found: PatientDetail[]; onSend: () => unknown }) {
  const words = patientDetailsMessage(found);
  if (!words) return null;
  return (
    <Card tone="problem" testID="patient-found">
      <T v="bold" accessibilityRole="alert">
        {words}
      </T>
      <Quiet onPress={() => void onSend()}>{FALSE_ALARM.button}</Quiet>
      <T v="small">{FALSE_ALARM.note}</T>
    </Card>
  );
}

/** The posting rules, once, before the first post. */
export function Rules({ rules, bare }: { rules: Conduct; /** The panel around it has the title already. */ bare?: boolean }) {
  return (
    <View style={{ gap: 8 }}>
      {bare ? null : <T v="label">{rules.title}</T>}
      <Lines items={rules.rules} />
      <Link onPress={() => void openLink(`${config.site}${rules.link.startsWith("/") ? rules.link : `/${rules.link}`}`)}>Read all the rules</Link>
    </View>
  );
}

/**
 * The Ask button of every lesson, note and medicine. It stands in the page, never over it. The answer comes back to
 * this same place. Do not put it inside a test that is running.
 */
export function AskHere({ place, word = "Ask a doubt" }: { place: DoubtPlace; word?: string }) {
  const [on, setOn] = React.useState(false);
  const spot = useSpot(place);
  if (spot.shut) return null;
  const mine = spot.mine;
  return (
    <View style={{ gap: 8 }} testID="ask-here">
      {mine ? (
        <Row icon="message" title={mine.title} sub={mine.answer?.body ?? "No answer yet. It will show here."} more={mine.answer ? <Badge tone="good">{mine.answer.by === "faculty" ? "Kavya answered" : "Answered"}</Badge> : undefined} to={`/doubt/${encodeURIComponent(mine.id)}`} />
      ) : null}
      <Quiet icon="message" onPress={() => setOn(true)} testID="ask-open">
        {mine ? "Ask something else" : word}
      </Quiet>
      <AskPanel place={place} rules={spot.conduct} open={on} onClose={() => setOn(false)} />
    </View>
  );
}

export function AskPanel({ place, rules, open: on, onClose }: { place: DoubtPlace; rules: Conduct | null; open: boolean; onClose: () => void }) {
  const keep = `ask:${place.path}${place.q ? `:${place.q.key}` : ""}`;
  const [text, setText] = React.useState("");
  const [wrong, setWrong] = React.useState(false);
  const ask = useAsk(keep);
  const send = async (falseAlarm = false) => {
    const r = await ask.send({ text, wrong, place, agreed: !!rules }, falseAlarm);
    if (!r) return false;
    forgetField(keep);
    setText("");
    setWrong(false);
    onClose();
    say(r.how === "sent" ? "Sent. The answer comes here and in Doubts." : "Saved. It goes by itself when the internet is back.");
    return true;
  };
  return (
    <Panel
      open={on}
      onClose={onClose}
      title="Ask a doubt"
      testID="ask-panel"
      foot={
        <Button icon="send" onPress={() => send()} off={!text.trim() && !wrong ? "Write your question" : false} testID="ask-send">
          {rules ? "I agree, send" : "Send"}
        </Button>
      }
    >
      <T v="small">{placeLine(place)}</T>
      {place.q ? <Tick on={wrong} title={WRONG_TEXT} onPress={() => setWrong((w) => !w)} /> : null}
      <Field label={wrong ? "Why? You can leave this empty" : "What is not clear?"} value={text} onChange={(v) => { ask.clear(); setText(v); }} lines={4} keep={keep} error={ask.error} max={4000} testID="ask-text" />
      {ask.patient ? <PatientFound found={ask.patient} onSend={() => send(true)} /> : null}
      {rules ? <Rules rules={rules} /> : <T v="small">Kavya replies between 11 and 5, sometimes later.</T>}
    </Panel>
  );
}

