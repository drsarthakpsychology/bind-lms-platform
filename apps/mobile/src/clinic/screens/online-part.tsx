import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { ApiFailure, messageOf } from "@/api/errors";
import { Button, Label, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { space, useTheme } from "@/theme";
import { clinicKeys } from "../api";
import { classWhen, ONLINE_TONE, ONLINE_WORD, onlineCalls, onlineFormId, useMyOnline } from "../online";
import { Pill, StoneList } from "../ui";

function RequestLine({ r, onWithdraw, busy }: { r: W.ClinicOnlineRequest; onWithdraw: () => unknown; busy: boolean }) {
  const c = useTheme();
  return (
    <View testID={`oreq-${r.id}`} style={{ paddingVertical: space[3], paddingHorizontal: space[4], gap: space[1] }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <T v="bodyStrong">{r.session.title}</T>
          <T v="small" tone="muted" num>
            {classWhen(r.session)}
          </T>
        </View>
        <Pill tone={ONLINE_TONE[r.status]} testID={`oreq-${r.id}-status`}>
          {ONLINE_WORD[r.status]}
        </Pill>
      </View>
      {r.reason ? <T v="small">{r.reason}</T> : null}
      {r.decisionNote ? (
        <View style={{ marginTop: space[1], backgroundColor: c.bg, borderRadius: 12, borderTopLeftRadius: 4, paddingVertical: space[2], paddingHorizontal: space[3] }}>
          <T v="caption" tone="muted">
            From the admin
          </T>
          <T v="small">{r.decisionNote}</T>
        </View>
      ) : null}
      {r.canWithdraw && r.status === "pending" ? (
        <View style={{ alignItems: "flex-start" }}>
          <Button kind="text" label="Withdraw" busy={busy} onPress={() => onWithdraw()} testID={`oreq-${r.id}-withdraw`} />
        </View>
      ) : null}
    </View>
  );
}

/**
 * My online requests on the Leave screen. Asking is one of the answers to
 * "What do you need?" (./ask). Nothing shows until there is one.
 */
export function AttendOnlinePart() {
  const q = useMyOnline();
  const qc = useQueryClient();
  const [withdrawing, setWithdrawing] = React.useState<string | null>(null);
  const lock = React.useRef(false);
  const d = q.data;
  if (!d || !d.ready) return null;
  const refresh = () => void qc.invalidateQueries({ queryKey: clinicKeys.all });
  // Withdraw at once; Undo sends the same class again (a withdrawn request never blocks a new one).
  const withdraw = async (r: W.ClinicOnlineRequest, undoing = false) => {
    if (lock.current) return;
    lock.current = true;
    setWithdrawing(r.id);
    try {
      await onlineCalls.withdraw(r.id);
      haptic.success();
      toast.show("Request withdrawn", undoing ? undefined : { action: { label: "Undo", onPress: () => void askAgain(r) } });
      refresh();
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
      refresh();
    } finally {
      lock.current = false;
      setWithdrawing(null);
    }
  };
  // One key for this Undo, kept for Try again, so a lost answer never stores the request twice.
  const askAgain = async (r: W.ClinicOnlineRequest, key = onlineFormId()) => {
    try {
      await onlineCalls.ask({ sessionIds: [r.session.id], ...(r.reason ? { reason: r.reason } : {}), ...(d.cohortId ? { cohortId: d.cohortId } : {}), clientId: key });
      haptic.success();
      toast.show("Undone. Your request is back.");
    } catch (e) {
      haptic.warn();
      // Refused for good (for example the class has started): say why, nothing to try again.
      const again = !(e instanceof ApiFailure && (e.code === "conflict" || e.code === "bad_request"));
      toast.show(messageOf(e), again ? { action: { label: "Try again", onPress: () => void askAgain(r, key) } } : undefined);
    }
    refresh();
  };
  const live = d.requests.filter((r) => r.status !== "withdrawn");
  if (!live.length) return null;
  return (
    <View style={{ gap: space[2] }} testID="online-part">
      <Label>Attend online</Label>
      <StoneList testID="online-requests">
        {live.map((r) => (
          <RequestLine key={r.id} r={r} busy={withdrawing === r.id} onWithdraw={() => withdraw(r)} />
        ))}
      </StoneList>
    </View>
  );
}
