import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { SmallButton } from "@/admin/kit";
import { Panel } from "@/admin/ui";
import { Button, Field, Row, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { config } from "@/lib/config";
import { space } from "@/theme";
import { timeLabel } from "../logic";
import { AUDIENCE_NAME, emailWordsChange, previewText, type EmailWords } from "../plan";
import { TimeField } from "./session-day";
import { Pills } from "./kit";

/**
 * The words of the OPD schedule email, as on the website: the send time
 * (India time, 6 am to 10 pm), who gets it, the subject and the email with
 * {first_name} and {link}, and a preview as a student named Asha would see
 * it. Saving sends only what changed and offers Undo (the caller's toast).
 * A View Admin sees the words and the preview only.
 */

const AUDIENCES = (["active", "papers", "all"] as const).map((id) => ({ id, name: AUDIENCE_NAME[id] }));
export const OPD_LINK = `${config.site}/opd`;

export function EmailWordsPanel({ e, canAct, busy, onSave }: { e: W.ClinicOpdEmailReminders; canAct: boolean; busy: boolean; onSave: (body: Partial<EmailWords>, undo: Partial<EmailWords>) => void }) {
  const was: EmailWords = { sendTime: e.sendTime, audience: e.audience, subject: e.subject, body: e.body };
  const [d, setD] = React.useState<EmailWords>(was);
  const [timeOpen, setTimeOpen] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const sel = React.useRef({ start: e.body.length, end: e.body.length });
  const set = (p: Partial<EmailWords>) => setD((x) => ({ ...x, ...p }));
  const insert = (field: "first_name" | "link") => {
    const tag = `{${field}}`;
    const a = Math.min(sel.current.start, d.body.length);
    const z = Math.min(sel.current.end, d.body.length);
    set({ body: d.body.slice(0, a) + tag + d.body.slice(z) });
    sel.current = { start: a + tag.length, end: a + tag.length };
  };
  const change = emailWordsChange(was, d);
  const save = () => {
    if (!change) return;
    if ("error" in change) {
      haptic.warn();
      return setError(change.error);
    }
    setError(null);
    onSave(change.body, change.undo);
  };
  return (
    <Panel style={{ gap: space[3] }} testID="board-emails-words">
      {canAct ? (
        <>
          <TimeField label="Send at (India time, 6 am to 10 pm)" value={d.sendTime} onChange={(v) => set({ sendTime: v })} open={timeOpen} onOpen={setTimeOpen} testID="board-emails-time" />
          <Pills label="Send to" options={AUDIENCES} value={d.audience} onChange={(v) => set({ audience: v })} testID="board-emails-audience" />
          <Field label="Subject" value={d.subject} onChangeText={(v) => set({ subject: v })} maxLength={150} testID="board-emails-subject" />
          <Field
            label="Email"
            area
            value={d.body}
            onChangeText={(v) => set({ body: v })}
            onSelectionChange={(x) => (sel.current = x.nativeEvent.selection)}
            maxLength={3000}
            hint="Each email also lists the student's next OPD days."
            testID="board-emails-body"
          />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
            <SmallButton label="Add first name" onPress={() => insert("first_name")} testID="board-emails-add-name" />
            <SmallButton label="Add link to OPD" onPress={() => insert("link")} testID="board-emails-add-link" />
          </View>
        </>
      ) : (
        <>
          <Row title="Send at" trailing={`${timeLabel(e.sendTime)}, India time`} />
          <Row title="Send to" meta={AUDIENCE_NAME[e.audience]} />
        </>
      )}
      <View style={{ gap: space[1] }} testID="board-emails-preview">
        <T v="caption" tone="muted">
          Preview
        </T>
        <T v="bodyStrong">{previewText(d.subject, OPD_LINK)}</T>
        <T v="small">{previewText(d.body, OPD_LINK)}</T>
      </View>
      {error ? (
        <T v="small" tone="danger" accessibilityRole="alert" testID="board-emails-words-error">
          {error}
        </T>
      ) : null}
      {canAct && change ? <Button label="Save email" busy={busy} onPress={save} testID="board-emails-words-save" /> : null}
    </Panel>
  );
}
