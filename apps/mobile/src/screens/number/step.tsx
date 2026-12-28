import { MessageCircle, QrCode } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type { Me } from "@/api/contract";
import { pushOnce } from "@/api/prefetch";
import { session } from "@/auth";
import { Button, Field, T } from "@/ds";
import { BRAND } from "@/lib/brand";
import { openLink } from "@/lib/open";
import { continueWithNumber, messageKey, NUMBER_WORDS as W, teamSees, tellKavya } from "@/number/own";
import { Gate } from "@/screens/auth/gates";
import { space, useTheme } from "@/theme";

/** The page about the number: over the app until Continue. Scanning in, help and sign out always work. */
export function NumberStep({ me }: { me: Me }) {
  const c = useTheme();
  const [value, setValue] = React.useState(me.mobileNumber ?? "");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const team = teamSees(me);
  const go = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const e = await continueWithNumber(value, team);
    setBusy(false);
    setError(e);
  };
  return (
    <Gate
      testID="number-step"
      title={W.title[me.numberAsk?.why ?? "told"]}
      footer={
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", columnGap: space[3] }}>
          <Button kind="text" label="Mark attendance" icon={<QrCode size={18} color={c.link} />} onPress={() => pushOnce("/clinic/scan")} testID="number-scan" />
          <Button kind="text" label="Get help" icon={<MessageCircle size={18} color={c.link} />} onPress={() => void openLink(BRAND.whatsapp)} testID="number-help" />
          <Button kind="text" label="Sign out" onPress={() => void session.signOut()} testID="number-sign-out" />
        </View>
      }
    >
      <View style={{ gap: space[5] }}>
        <T>{team ? W.team : W.noTeam}</T>
        <Field label={W.label} value={value} onChangeText={(t) => (setValue(t), setError(null))} keyboardType="phone-pad" autoComplete="tel" maxLength={24} error={error ?? undefined} testID="own-number" />
        <T v="small" tone="muted">
          {W.help}
        </T>
        <Button label="Continue" busy={busy} needsServer disabled={!value.trim()} onPress={() => go()} testID="number-continue" />
        {team ? <Tell number={value} /> : null}
      </View>
    </Gate>
  );
}

function Tell({ number }: { number: string }) {
  const [open, setOpen] = React.useState(false);
  const [text, setText] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [key] = React.useState(messageKey);
  if (!open)
    return (
      <View style={{ alignItems: "flex-start" }}>
        <T v="small" tone="muted">
          {W.ask}
        </T>
        <Button kind="text" full={false} label={W.tell} onPress={() => setOpen(true)} testID="number-tell" />
      </View>
    );
  const send = async () => {
    if (busy) return;
    setBusy(true);
    const e = await tellKavya(number, text, key);
    setError(e);
    setBusy(false);
  };
  return (
    <View style={{ gap: space[2] }}>
      <Field label={W.why} value={text} onChangeText={setText} area maxLength={2000} error={error ?? undefined} testID="number-reason" />
      <T v="small" tone="muted">
        {W.who}
      </T>
      <Button kind="quiet" label={W.send} busy={busy} needsServer disabled={!text.trim()} onPress={() => send()} testID="number-send" />
    </View>
  );
}
