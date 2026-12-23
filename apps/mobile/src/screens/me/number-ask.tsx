import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type { Me } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { keys, useMe } from "@/api/queries";
import { api, useSession } from "@/auth";
import { useClinicToday } from "@/clinic/api";
import { Button, Field, Sheet, T } from "@/ds";
import { toast } from "@/ds/toast";
import { haptic } from "@/lib/haptics";
import { normalizeMobile } from "@/lib/phone";
import { space } from "@/theme";
import { numberProblem } from "./settings";

/**
 * "Add your WhatsApp number": the website's first-login number sheet
 * (src/components/profile/mobile-number-prompt.tsx), in the app. Shown on
 * Home when the server says `askMobileNumber` (a student with no number who
 * has not chosen Later). At most once per app run, never over the sign-in or
 * PIN screens, and never on top of the OPD preference sheet (it waits for the
 * next run then). Save stores the number; Later (or closing) tells the
 * server, which asks again after a week. Same checks as Settings.
 */

let shownThisRun = false;
/** Tests only: a new app run. */
export function resetNumberAskForTest() {
  shownThisRun = false;
}

export function NumberAsk() {
  const qc = useQueryClient();
  const ready = useSession((s) => s.phase === "ready" && !s.gate);
  const me = useMe().data;
  const today = useClinicToday(ready);
  // Waits for the clinic day to load, so the OPD preference sheet (which reads it) goes first.
  const prefDue = today.fetchStatus !== "idle" || !!(today.data as { prefDue?: unknown } | undefined)?.prefDue;
  const due = ready && !!me?.askMobileNumber && !prefDue;
  const [claimed, setClaimed] = React.useState(false);
  const [closed, setClosed] = React.useState(false);
  // This run's one showing (state adjusted while rendering, not in an effect).
  if (due && !claimed && !shownThisRun) setClaimed(true);
  React.useEffect(() => {
    if (claimed) shownThisRun = true;
  }, [claimed]);

  const [value, setValue] = React.useState("");
  const [again, setAgain] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const done = (fresh: Me | null) => {
    if (fresh) qc.setQueryData<Me>(keys.me, fresh);
    void qc.invalidateQueries({ queryKey: keys.me });
    setClosed(true);
  };

  const save = async () => {
    const problem = numberProblem(value);
    if (problem) return setError(problem);
    // Compared the way the server stores them: "+91 98765 43210" and "98765 43210" are one number.
    const first = normalizeMobile(value);
    if (!first) return setError("Enter a valid mobile number. Outside India, add the country code, like +971 58 695 3353.");
    if (normalizeMobile(again) !== first) return setError("The two numbers do not match.");
    setBusy(true);
    setError(null);
    try {
      const fresh = await api.patch<Me>("/me", { mobileNumber: value.trim() });
      haptic.success();
      toast.show("Saved");
      done(fresh);
    } catch (e) {
      haptic.warn();
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  const later = async () => {
    if (busy) return;
    setClosed(true);
    try {
      const fresh = await api.patch<Me>("/me", { skipMobilePrompt: true });
      done(fresh);
    } catch {
      // Not sent (no internet): it simply asks again next time the app opens.
    }
  };

  const open = claimed && !closed && !!me?.askMobileNumber;
  if (!claimed) return null;
  return (
    <Sheet open={open} onClose={() => void later()} title="Add your WhatsApp number" testID="number-ask">
      <View style={{ gap: space[3] }}>
        <T tone="muted">Your faculty uses it to reach you. Outside India, add your country code, like +971. The school sees it. Your team sees it only if you say yes in My team.</T>
        <Field label="WhatsApp number" value={value} onChangeText={(v) => (setValue(v), setError(null))} keyboardType="phone-pad" autoComplete="tel" maxLength={16} placeholder="98765 43210 or +971 58 695 3353" testID="number-ask-number" />
        <Field label="Type it again" value={again} onChangeText={(v) => (setAgain(v), setError(null))} keyboardType="phone-pad" maxLength={16} error={error ?? undefined} returnKeyType="done" onSubmitEditing={() => void save()} testID="number-ask-again" />
        <Button label="Save number" busy={busy} needsServer disabled={!value.trim() || !again.trim()} onPress={() => save()} testID="number-ask-save" />
        <Button kind="text" full label="Later" onPress={() => void later()} testID="number-ask-later" />
      </View>
    </Sheet>
  );
}
