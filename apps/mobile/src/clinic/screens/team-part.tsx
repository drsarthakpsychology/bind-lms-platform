import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { pushOnce } from "@/api/prefetch";
import { messageOf } from "@/api/errors";
import { Button, Field, Label, QuietEmpty, Sheet, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { space } from "@/theme";
import { clinicKeys } from "../api";
import { Pills } from "../admin/kit";
import { teamCalls, WEEKDAY_LONG, WEEKDAY_SHORT } from "../teams";
import { Line, Pill, StoneList } from "../ui";
import { ConfirmStep } from "./leave";
import { PersonPhoto } from "@/person/photos";

/**
 * My team and my fixed day, under the OPD cases. Nothing shows before OPD
 * teams are switched on (`ready: false`), so an older server or a missing
 * database step never shows an error here.
 */

const REQ_WORD: Record<W.ClinicDayRequestStatus, { text: string; tone: "ok" | "warn" | "alert" | "quiet" }> = {
  pending: { text: "Waiting", tone: "warn" },
  approved: { text: "Approved", tone: "ok" },
  rejected: { text: "Not approved", tone: "alert" },
  withdrawn: { text: "Withdrawn", tone: "quiet" },
};

/** One action at a time: busy at once, a second tap ignored. */
function useOnce() {
  const qc = useQueryClient();
  const lock = React.useRef(false);
  const [busy, setBusy] = React.useState(false);
  const run = async (fn: () => Promise<unknown>, done: string): Promise<boolean> => {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    try {
      await fn();
      haptic.success();
      toast.show(done);
      void qc.invalidateQueries({ queryKey: clinicKeys.all });
      return true;
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return { busy, run };
}

/** `askHere` false: the ask is in the one OPD form (step 3); the request, its status and Withdraw still show here. */
export function TeamPart({ data, askHere = true }: { data: (W.ClinicMyTeam & W.ClinicMyTeamRoundFields) | undefined; askHere?: boolean }) {
  if (!data?.ready) return null;
  return (
    <View style={{ gap: space[5] }} testID="opd-team-part">
      <MyTeam data={data} />
      {/* A schedule made from preferences has no "same day every week": changes go through Ask for a change. */}
      {data.batch && data.mode !== "round" && (askHere || data.request) ? <FixedDay data={data} askHere={askHere} /> : null}
    </View>
  );
}

function MyTeam({ data }: { data: W.ClinicMyTeam }) {
  const t = data.team;
  return (
    <View style={{ gap: space[2] }}>
      <Label>My team</Label>
      {t ? (
        <>
          <T v="h3" testID="opd-team-name">
            {t.name}
          </T>
          <StoneList>
            {t.members.map((m) => (
              <Line key={m.userId} testID={`opd-team-${m.userId}`}>
                <PersonPhoto id={m.userId} name={m.name ?? "Student"} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <T v={m.lead ? "bodyStrong" : "body"}>{m.name ?? "Student"}</T>
                </View>
                {m.lead ? <Pill tone="info">Lead</Pill> : null}
              </Line>
            ))}
          </StoneList>
          <Button kind="quiet" label="Call or message my team" onPress={() => pushOnce("/clinic/team")} testID="opd-team-open" />
        </>
      ) : (
        <QuietEmpty title={data.batch ? "Not in a team yet" : "Pick morning or evening first"} body={data.batch ? "Your team shows here once the admin makes teams." : "Your team shows here after that."} />
      )}
    </View>
  );
}

function FixedDay({ data, askHere }: { data: W.ClinicMyTeam; askHere: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [day, setDay] = React.useState<string | null>(null);
  const [reason, setReason] = React.useState("");
  const [withdrawing, setWithdrawing] = React.useState(false);
  const { busy, run } = useOnce();
  const r = data.request;
  const withdraw = async () => {
    if (!r) return;
    if (await run(() => teamCalls.withdraw(r.id), "Request withdrawn")) setWithdrawing(false);
  };
  const send = async () => {
    if (day === null) return;
    const ok = await run(() => teamCalls.ask({ weekday: Number(day), reason: reason.trim() }), "Request sent");
    if (ok) {
      setOpen(false);
      setDay(null);
      setReason("");
    }
  };
  return (
    <View style={{ gap: space[2] }}>
      <Label>Same day every week</Label>
      {r ? (
        <StoneList>
          <Line testID="opd-fixed-request">
            <View style={{ flex: 1, minWidth: 0 }}>
              <T v="bodyStrong">Every {WEEKDAY_LONG[r.weekday]}</T>
              {r.reason ? (
                <T v="small" tone="muted">
                  {r.reason}
                </T>
              ) : null}
              {r.decisionNote ? <T v="small">Note: {r.decisionNote}</T> : null}
            </View>
            <Pill tone={REQ_WORD[r.status].tone}>{REQ_WORD[r.status].text}</Pill>
          </Line>
        </StoneList>
      ) : null}
      {r && (r.status === "pending" || r.status === "approved") ? (
        <Button kind="text" full={false} label="Withdraw" disabled={busy} onPress={() => setWithdrawing(true)} testID="opd-fixed-withdraw" />
      ) : null}
      {askHere && data.canRequest ? <Button kind="quiet" label="Ask to come on the same day every week" onPress={() => setOpen(true)} testID="opd-fixed-open" /> : null}
      <ConfirmStep
        open={withdrawing && !!r}
        onClose={() => setWithdrawing(false)}
        title={r?.status === "approved" ? "Give up your fixed day?" : "Withdraw this request?"}
        body={r ? (r.status === "approved" ? `You will no longer have every ${WEEKDAY_LONG[r.weekday]} fixed. To get it back you ask again, and the admin decides.` : `Your request for every ${WEEKDAY_LONG[r.weekday]} will be taken back.`) : undefined}
        yes="Withdraw"
        busy={busy}
        onYes={() => void withdraw()}
        testID="opd-fixed-confirm"
      />
      <Sheet open={open} onClose={() => setOpen(false)} title="Ask for the same day every week" testID="opd-fixed-sheet">
        <View style={{ gap: space[4] }}>
          <Pills label="Day" value={day} onChange={setDay} options={[1, 2, 3, 4, 5, 6].map((d) => ({ id: String(d), name: WEEKDAY_SHORT[d]! }))} testID="opd-fixed-day" />
          <Field label="Why" value={reason} onChangeText={setReason} maxLength={300} testID="opd-fixed-reason" />
          <Button label="Send request" busy={busy} disabled={day === null || reason.trim().length < 2} needsServer onPress={() => void send()} testID="opd-fixed-send" />
        </View>
      </Sheet>
    </View>
  );
}
