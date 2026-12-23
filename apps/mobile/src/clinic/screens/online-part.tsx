import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { ApiFailure, messageOf } from "@/api/errors";
import { Button, Field, Label, Sheet, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { space, useTheme } from "@/theme";
import { clinicKeys } from "../api";
import { classWhen, askByLine, ONLINE_TONE, ONLINE_WORD, onlineCalls, onlineFormId, openChoices, useMyOnline, type MyOnline } from "../online";
import { todayIST } from "../logic";
import { Pill, StoneList } from "../ui";
import { PickRow } from "./leave";

/**
 * Attend online: for a student who cannot come to an in-person class and
 * watches the recording. Pick one or more classes (coming ones, or one that
 * ended less than 2 days ago), an optional reason, send. Each class becomes
 * its own request; the admin approves and it counts as full present, online.
 */
function OnlineSheet({ open, onClose, d, onSent }: { open: boolean; onClose: () => void; d: MyOnline; onSent: () => void }) {
  const today = todayIST();
  const { over, coming } = openChoices(d);
  const [picked, setPicked] = React.useState<string[]>([]);
  const [reason, setReason] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  // One id per filled form, kept after a failure, so Try again never stores the requests twice.
  const formId = React.useRef<string | null>(null);
  const toggle = (id: string) => {
    formId.current = null;
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };
  const send = async () => {
    if (!picked.length) return setError("Pick at least one class.");
    setError(null);
    setBusy(true);
    try {
      formId.current ??= onlineFormId();
      await onlineCalls.ask({ sessionIds: picked, ...(reason.trim() ? { reason: reason.trim() } : {}), ...(d.cohortId ? { cohortId: d.cohortId } : {}), clientId: formId.current });
      formId.current = null;
      haptic.success();
      toast.show("Sent. You will get a notification when it is decided.");
      setPicked([]);
      setReason("");
      onSent();
    } catch (e) {
      haptic.warn();
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  const row = (x: W.ClinicOnlineChoice) => <PickRow key={x.id} on={picked.includes(x.id)} onPress={() => toggle(x.id)} title={x.title} meta={x.past ? `${classWhen(x, today)}. ${askByLine(x.askUntil)}` : classWhen(x, today)} testID={`online-pick-${x.id}`} />;
  return (
    <Sheet open={open} onClose={onClose} title="Attend online" testID="online-sheet">
      <View style={{ gap: space[4] }}>
        {over.length ? (
          <View style={{ gap: space[2] }}>
            <Label>Already over</Label>
            <View>{over.map(row)}</View>
          </View>
        ) : null}
        {coming.length ? (
          <View style={{ gap: space[2] }}>
            {over.length ? <Label>Coming</Label> : null}
            <View>{coming.map(row)}</View>
          </View>
        ) : null}
        {!over.length && !coming.length ? (
          <T v="small" tone="muted" testID="online-none">
            No classes to ask for. For a class over more than 2 days ago, talk to the admin.
          </T>
        ) : (
          <>
            <Field
              label="Reason (optional)"
              value={reason}
              onChangeText={(v) => {
                // A changed form is a new request: a new key, so the server does not answer with the one sent before.
                formId.current = null;
                setReason(v);
              }}
              maxLength={200} placeholder="For example: college exam" testID="online-reason" />
            {error ? (
              <T v="small" tone="alert" accessibilityRole="alert" testID="online-error">
                {error}
              </T>
            ) : null}
            <Button label={picked.length > 1 ? `Ask for ${picked.length} classes` : "Ask to attend online"} busy={busy} needsServer onPress={() => send()} testID="online-send" />
          </>
        )}
      </View>
    </Sheet>
  );
}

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
 * The Leave screen's "Attend online" part. Hidden until the server has online
 * attendance (an older server, or before its database step, shows nothing new).
 */
export function AttendOnlinePart() {
  const q = useMyOnline();
  const qc = useQueryClient();
  const [open, setOpen] = React.useState(false);
  const [withdrawing, setWithdrawing] = React.useState<string | null>(null);
  const lock = React.useRef(false);
  const d = q.data;
  if (!d || !d.ready) return null;
  const refresh = () => void qc.invalidateQueries({ queryKey: clinicKeys.all });
  const { over, coming } = openChoices(d);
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
      // Refused for good (for example the 2 days are over): say why, nothing to try again.
      const again = !(e instanceof ApiFailure && (e.code === "conflict" || e.code === "bad_request"));
      toast.show(messageOf(e), again ? { action: { label: "Try again", onPress: () => void askAgain(r, key) } } : undefined);
    }
    refresh();
  };
  const live = d.requests.filter((r) => r.status !== "withdrawn");
  const canAsk = over.length + coming.length > 0;
  return (
    <View style={{ gap: space[2] }} testID="online-part">
      <Label>Attend online</Label>
      <T v="small" tone="muted">
        Cannot come to a class? Watch the recording and ask here. Approved counts as present.
      </T>
      {canAsk ? <Button kind="quiet" label="Ask to attend online" onPress={() => setOpen(true)} testID="online-ask" /> : null}
      {live.length ? (
        <StoneList testID="online-requests">
          {live.map((r) => (
            <RequestLine key={r.id} r={r} busy={withdrawing === r.id} onWithdraw={() => withdraw(r)} />
          ))}
        </StoneList>
      ) : null}
      <OnlineSheet
        open={open}
        onClose={() => setOpen(false)}
        d={d}
        onSent={() => {
          setOpen(false);
          refresh();
        }}
      />
    </View>
  );
}
