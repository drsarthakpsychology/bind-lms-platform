import * as React from "react";
import { View } from "react-native";

import type { AskDoubtBody, AskDoubtResult } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { api } from "@/auth";
import { Button, Field, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { newClientId } from "@/screens/doubts/ask";
import { space } from "@/theme";
import { FORM_WORDS } from "./away-cal";

/** A private concern for the admin through Doubts (only the student and the VIBHA team see it), the subject filled in. */
export async function sendOpdProblem(text: string, clientId: string): Promise<void> {
  const b: AskDoubtBody = { title: FORM_WORDS.problemSubject, body: text.trim(), markAs: "complaint", clientId };
  await api.post<AskDoubtResult>("/doubts", b);
}

/**
 * "Problem filling this? Tell the admin" under the OPD form (also inside the
 * must-fill pop-up, which cannot be left): one box and Send. It reuses the
 * Doubts system, so the admin answers in Doubts and concerns.
 */
export function TellAdmin({ words = FORM_WORDS.problem }: { /** The link that opens the box. */ words?: string }) {
  const [open, setOpen] = React.useState(false);
  const [text, setText] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const clientId = React.useRef(newClientId());
  const send = async () => {
    if (text.trim().length < 3) return setError(FORM_WORDS.problemShort);
    setBusy(true);
    setError(null);
    try {
      await sendOpdProblem(text, clientId.current);
      clientId.current = newClientId();
      haptic.success();
      toast.show(FORM_WORDS.problemSent);
      setText("");
      setOpen(false);
    } catch (e) {
      haptic.warn();
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  if (!open) return <Button kind="text" label={words} onPress={() => setOpen(true)} testID="opd-tell-admin-open" />;
  return (
    <View style={{ gap: space[2] }} testID="opd-tell-admin">
      <Field label={FORM_WORDS.problemLabel} value={text} onChangeText={setText} multiline maxLength={2000} error={error ?? undefined} testID="opd-tell-admin-text" />
      <Button kind="quiet" label={busy ? "Sending" : FORM_WORDS.problemSend} busy={busy} needsServer onPress={() => void send()} testID="opd-tell-admin-send" />
      <Button kind="text" label="Cancel" onPress={() => setOpen(false)} testID="opd-tell-admin-cancel" />
    </View>
  );
}
