import { useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Users } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { go, pushOnce } from "@/api/prefetch";
import { messageOf } from "@/api/errors";
import { Button, Field, Label, Row, Stone, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { openLink } from "@/lib/open";
import { Enter } from "@/motion";
import { space, useTheme } from "@/theme";
import { clinicKeys } from "../api";
import { BATCH_NAME, dateLabel, todayIST } from "../logic";
import { myOpdLine, roundCalls, roundKeys, useMyRound } from "../rounds";
import { Line, Pill, StoneList } from "../ui";
import { ChangeSheet } from "./change-sheet";
import { ConfirmStep } from "./leave";
import { PersonPhoto } from "@/person/photos";

/**
 * What a student sees once an OPD schedule is published (also while the next
 * period's preferences are open, under the form): My OPD (team, time
 * of day, lead), the time-of-day note, My team, the team chat link, and Ask
 * for a change with its status. The OPD days themselves stay in the screen's
 * own "My OPD days" list (with "With Team ..." on a day with another team).
 */

const STATUS: Record<W.ClinicDayRequestStatus, { text: string; tone: "ok" | "warn" | "alert" | "quiet" }> = {
  pending: { text: "Waiting", tone: "warn" },
  approved: { text: "Approved", tone: "ok" },
  rejected: { text: "Not approved", tone: "alert" },
  withdrawn: { text: "Withdrawn", tone: "quiet" },
};

function askWords(r: W.ClinicChangeRequest): string {
  if (r.kind === "date") return r.fromDate ? `I cannot come on ${dateLabel(r.fromDate)}` : "I cannot come on one of my dates";
  if (r.kind === "batch") return r.toBatch ? `Move me to the ${r.toBatch}` : "Change my time of day";
  return "Something else";
}

/** One action at a time; the round answer goes straight into the cache. */
function useRoundAction() {
  const qc = useQueryClient();
  const [busy, setBusy] = React.useState(false);
  const lock = React.useRef(false);
  const run = async (fn: () => Promise<W.ClinicMyRound>, done: string): Promise<boolean> => {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    try {
      qc.setQueryData(roundKeys.mine, await fn());
      void qc.invalidateQueries({ queryKey: clinicKeys.all });
      haptic.success();
      toast.show(done);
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

function TeamChat({ team }: { team: NonNullable<NonNullable<W.ClinicMyRound["schedule"]>["team"]> }) {
  const c = useTheme();
  const [editing, setEditing] = React.useState(false);
  const [link, setLink] = React.useState(team.chatLink ?? "");
  const { busy, run } = useRoundAction();
  const bad = link.trim().length > 0 && !link.trim().startsWith("https://");
  const save = async () => {
    if (await run(() => roundCalls.chatLink(link.trim() || null), link.trim() ? "Team chat link saved" : "Team chat link removed")) setEditing(false);
  };
  return (
    <View style={{ gap: space[2] }} testID="team-chat">
      <Label>Talk about cases with your team</Label>
      {team.chatLink && !editing ? (
        <View style={{ gap: space[2] }}>
          <Button kind="quiet" label="Open team chat" icon={<ExternalLink size={18} color={c.ink} />} onPress={() => void openLink(team.chatLink!)} testID="team-chat-open" />
          {team.iAmLead ? <Button kind="text" full={false} label="Change the link" onPress={() => setEditing(true)} testID="team-chat-edit" /> : null}
        </View>
      ) : team.iAmLead ? (
        <View style={{ gap: space[3] }}>
          <T v="small" tone="muted">
            {"Add your team's group chat link"}
          </T>
          <Field label="Group chat link" value={link} onChangeText={setLink} autoCapitalize="none" autoCorrect={false} keyboardType="url" maxLength={300} placeholder="https://" error={bad ? "Paste a link that starts with https://" : undefined} testID="team-chat-field" />
          <Button label="Save" busy={busy} disabled={bad || (!link.trim() && !team.chatLink)} needsServer onPress={() => save()} testID="team-chat-save" />
        </View>
      ) : (
        <T v="small" tone="muted" testID="team-chat-wait">
          Your lead will add the team chat here.
        </T>
      )}
    </View>
  );
}

function AskChange({ data }: { data: W.ClinicMyRound }) {
  const [open, setOpen] = React.useState(false);
  const [withdrawing, setWithdrawing] = React.useState(false);
  const { busy, run } = useRoundAction();
  const r = data.change;
  const s = data.schedule!;
  const batch = s.team?.batch ?? s.days[0]?.batch ?? "morning";
  return (
    <View style={{ gap: space[2] }}>
      {r ? (
        <StoneList>
          <Line testID="change-status">
            <View style={{ flex: 1, minWidth: 0 }}>
              <T v="bodyStrong">{askWords(r)}</T>
              {r.reason ? (
                <T v="small" tone="muted">
                  {r.reason}
                </T>
              ) : null}
              {r.decisionNote ? <T v="small">Note: {r.decisionNote}</T> : null}
            </View>
            <Pill tone={STATUS[r.status].tone}>{STATUS[r.status].text}</Pill>
          </Line>
        </StoneList>
      ) : null}
      {r?.status === "pending" ? <Button kind="text" full={false} label="Withdraw" disabled={busy} onPress={() => setWithdrawing(true)} testID="change-withdraw" /> : null}
      {data.canAskChange ? <Button kind="quiet" label="Ask for a change" onPress={() => setOpen(true)} testID="change-open" /> : null}
      <ChangeSheet open={open} onClose={() => setOpen(false)} batch={batch} />
      <ConfirmStep
        open={withdrawing && !!r}
        onClose={() => setWithdrawing(false)}
        title="Withdraw this request?"
        body="Your days stay as they are."
        yes="Withdraw"
        busy={busy}
        onYes={() => r && void run(() => roundCalls.withdrawChange(r.id), "Request withdrawn").then((ok) => ok && setWithdrawing(false))}
        testID="change-confirm"
      />
    </View>
  );
}

export function SchedulePart({ data }: { data: W.ClinicMyRound | undefined }) {
  // The published schedule shows whenever the server sends one, also while the next period's preferences are open.
  const r = data?.ready ? data.round : null;
  if (!data || !r || !data.schedule) return null;
  const s = data.schedule;
  const t = s.team;
  const members = t ? [...t.members].sort((a, b) => Number(b.lead) - Number(a.lead)) : [];
  let i = 0;
  return (
    <View style={{ gap: space[5] }} testID="schedule-part">
      {t ? (
        <Enter i={i++}>
          <Stone pad={space[5]} testID="my-opd">
            <View style={{ gap: space[1] }}>
              <T v="small" tone="muted">
                My OPD
              </T>
              <T v="h3" testID="my-opd-line">
                {myOpdLine(t, r.times)}
              </T>
              {t.lead ? (
                <T v="small" testID="my-opd-lead">
                  Lead: {t.lead.name ?? "Student"}
                </T>
              ) : null}
              {s.note ? (
                <T v="small" tone="muted" testID="my-opd-note">
                  {s.note}
                </T>
              ) : null}
            </View>
          </Stone>
        </Enter>
      ) : s.note ? (
        <T v="small" tone="muted" testID="my-opd-note">
          {s.note}
        </T>
      ) : null}
      {t ? (
        <Enter i={i++} style={{ gap: space[2] }}>
          <Label>My team</Label>
          <StoneList testID="my-team">
            {members.map((m) => (
              <Line key={m.userId} testID={`my-team-${m.userId}`}>
                <PersonPhoto id={m.userId} name={m.name ?? "Student"} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <T v={m.lead ? "bodyStrong" : "body"}>{m.name ?? "Student"}</T>
                </View>
                {m.lead ? <Pill tone="info">Lead</Pill> : null}
              </Line>
            ))}
          </StoneList>
          <Button kind="quiet" label="Call or message my team" onPress={() => pushOnce("/clinic/team")} testID="schedule-team-open" />
        </Enter>
      ) : null}
      {t?.iAmLead && t.memberDays ? (
        <Enter i={i++} style={{ gap: space[2] }}>
          <Label>{"Your team's days"}</Label>
          <StoneList testID="team-days">
            {t.memberDays.map((m) => (
              <Line key={m.userId} testID={`team-days-${m.userId}`}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <T v="bodyStrong">{m.name ?? "Student"}</T>
                  <T v="small" tone="muted">{m.days.length ? m.days.map((d) => `${dateLabel(d.date)} (${BATCH_NAME[d.batch]})`).join(", ") : "No days yet"}</T>
                </View>
              </Line>
            ))}
          </StoneList>
        </Enter>
      ) : null}
      {t ? (
        <Enter i={i++}>
          <TeamChat key={t.chatLink ?? ""} team={t} />
        </Enter>
      ) : null}
      <Enter i={i++}>
        <AskChange data={data} />
      </Enter>
    </View>
  );
}

/** Me: one row, "My OPD team", once the schedule is published. Nothing otherwise. */
export function MyOpdTeamRow() {
  const c = useTheme();
  const q = useMyRound();
  const d = q.data;
  const t = d?.ready && d.round ? d.schedule?.team : null;
  if (!d || !t) return null;
  const next = d.schedule?.days.find((x) => x.date >= todayIST());
  return <Row testID="me-opd-team" title="My OPD team" meta={next ? `${t.name}. Next: ${dateLabel(next.date)}` : t.name} icon={<Users size={20} color={c.ink} />} onPress={() => go("/clinic/opd")} />;
}
