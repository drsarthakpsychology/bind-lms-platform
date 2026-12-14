import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { Button, Field, Sheet, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Press, Swap } from "@/motion";
import { space, useTheme } from "@/theme";
import { clinicKeys } from "../api";
import { dateLabel } from "../logic";
import { roundCalls, roundKeys } from "../rounds";

/**
 * "Ask for a change" after the schedule is published: one date they cannot
 * come on, the other time of day, or something else, always with a reason.
 * Nothing changes until the admin decides.
 */

export const CHANGE_SENT = "Request sent. The admin will reply. Your days stay the same until then.";

type Kind = W.ClinicChangeKind;

function Choice({ label, on, onPress, testID }: { label: string; on: boolean; onPress: () => void; testID: string }) {
  const c = useTheme();
  return (
    <Press
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ selected: on, checked: on }}
      accessibilityLabel={label}
      feel="select"
      onPress={onPress}
      innerStyle={{ minHeight: 52, paddingHorizontal: space[4], justifyContent: "center", borderRadius: 14, borderWidth: 1.5, borderColor: on ? c.ink : c.cardLine, backgroundColor: on ? c.tint : "transparent" }}
    >
      <T v={on ? "bodyStrong" : "body"}>{label}</T>
    </Press>
  );
}

export function ChangeSheet({ open, onClose, batch, days, today }: { open: boolean; onClose: () => void; batch: W.ClinicBatch; days: W.ClinicRoundDay[]; today: string }) {
  const qc = useQueryClient();
  const [kind, setKind] = React.useState<Kind | null>(null);
  const [date, setDate] = React.useState<string | null>(null);
  const [reason, setReason] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const other: W.ClinicBatch = batch === "morning" ? "evening" : "morning";
  const coming = days.filter((d) => d.date >= today);
  const ready = !!kind && reason.trim().length >= 2 && (kind !== "date" || !!date);
  const send = async () => {
    if (!kind || busy) return;
    setBusy(true);
    setError(null);
    try {
      const next = await roundCalls.askChange({ kind, reason: reason.trim(), ...(kind === "date" && date ? { fromDate: date } : {}), ...(kind === "batch" ? { toBatch: other } : {}) });
      qc.setQueryData(roundKeys.mine, next);
      void qc.invalidateQueries({ queryKey: clinicKeys.all });
      haptic.success();
      toast.show(CHANGE_SENT);
      setKind(null);
      setDate(null);
      setReason("");
      onClose();
    } catch (e) {
      haptic.warn();
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sheet open={open} onClose={onClose} title="What do you need?" testID="change-sheet">
      <View style={{ gap: space[4] }}>
        <View accessibilityRole="radiogroup" style={{ gap: space[2] }}>
          {coming.length ? <Choice label="I cannot come on one of my dates" on={kind === "date"} onPress={() => setKind("date")} testID="change-kind-date" /> : null}
          <Choice label={`Move me to the ${other}`} on={kind === "batch"} onPress={() => setKind("batch")} testID="change-kind-batch" />
          <Choice label="Something else" on={kind === "other"} onPress={() => setKind("other")} testID="change-kind-other" />
        </View>
        <Swap k={kind ?? "none"} style={{ gap: space[3] }}>
          {kind === "date" ? (
            <View style={{ gap: space[2] }}>
              <T v="small">Which date?</T>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
                {coming.map((d) => (
                  <Choice key={d.date} label={dateLabel(d.date)} on={date === d.date} onPress={() => setDate(d.date)} testID={`change-date-${d.date}`} />
                ))}
              </View>
            </View>
          ) : null}
          {kind ? <Field label="Why" value={reason} onChangeText={setReason} maxLength={300} testID="change-reason" /> : null}
        </Swap>
        {error ? (
          <T v="small" tone="alert" accessibilityRole="alert" testID="change-error">
            {error}
          </T>
        ) : null}
        <Button label="Send request" busy={busy} disabled={!ready} needsServer onPress={() => void send()} testID="change-send" />
      </View>
    </Sheet>
  );
}
