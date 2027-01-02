import * as React from "react";
import { View } from "react-native";

import { Button, Field, forgetField, Panel, Row, T, Ticks, type TickItem } from "@/next/kit";
import type { Ask, Reason } from "./words";

/**
 * The panel behind every no: ready reasons to tap, and below them the sentence the student will read, which he can
 * change. As soon as he changes it, it is his and the reasons no longer touch it.
 */
export function WhyPanel({ ask, open, onClose, onSend, keep, files = [] }: { ask: Ask; open: boolean; onClose: () => void; onSend: (text: string, which: string[]) => void; keep: string; /** Several PDFs: which one is it about? */ files?: TickItem[] }) {
  const [picked, setPicked] = React.useState<string[]>([]);
  const [which, setWhich] = React.useState<string[]>([]);
  const [own, setOwn] = React.useState<string | null>(null);
  const list = ask.reasons.filter((r) => picked.includes(r.id));
  const text = own ?? ask.sentence(list);
  const tap = (r: Reason) => {
    setPicked((p) => (p.includes(r.id) ? p.filter((x) => x !== r.id) : ask.many ? [...p, r.id] : [r.id]));
  };
  const send = () => {
    forgetField(keep);
    onSend(text.trim(), which);
  };
  return (
    <Panel
      open={open}
      onClose={onClose}
      title={ask.title}
      testID="why"
      foot={
        <Button icon="send" onPress={send} off={text.trim() ? false : ask.reasons.length ? "Choose a reason" : "Write it first"} needsNet testID="why-send">
          {ask.button}
        </Button>
      }
    >
      {ask.reasons.map((r) => {
        const on = picked.includes(r.id);
        return <Row key={r.id} picked={on} icon={ask.many ? "plus" : "undo"} title={r.word} onPress={() => tap(r)} grow={false} testID={`why-${r.id}`} />;
      })}
      {files.length > 1 ? (
        <View style={{ gap: 6, marginTop: 10 }}>
          <T v="label">Which case is it about? Tick none for all.</T>
          <Ticks items={files} on={which} onChange={setWhich} testID="why-which" />
        </View>
      ) : null}
      <View style={{ marginTop: ask.reasons.length ? 10 : 0 }}>
        <Field label={ask.reasons.length ? "This is what they will read" : "Your words"} hint={ask.reasons.length ? "Choose above, or write your own words" : undefined} value={text} onChange={setOwn} lines={4} max={ask.max} keep={keep} testID="why-own" />
      </View>
      {own !== null && list.length ? (
        <T v="small">You changed the words, so the reasons above no longer change them.</T>
      ) : null}
    </Panel>
  );
}
