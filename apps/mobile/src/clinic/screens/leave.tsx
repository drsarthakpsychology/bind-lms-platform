import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { messageOf } from "@/api/errors";
import { BackBar, OwnHeader, Button, FieldCard, Label, QuietEmpty, Screen, Sheet, Skeleton, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { ChoiceQ, SentQ } from "@/forms/kit";
import { AreaProvider, space, useTheme } from "@/theme";
import { clinicCalls, clinicKeys, useLeave } from "../api";
import { ClinicLoaded } from "../loaded";
import type { LeavePage, LeaveRequest } from "../contract";
import { dateLabel, inIndia, requestTitle, timeLabel, todayIST } from "../logic";
import { LeavePill, StoneList } from "../ui";
import { onlineKeys, useMyOnline } from "../online";
import { planCalls } from "../plan-api";
import { rangeLine } from "../plan";
import type * as W from "@/api/contract";
import { AttendOnlinePart } from "./online-part";
import { useMe } from "@/api/queries";
import { ASK_NAMES, ASK_NOTES, askForDay, type AskKind } from "../leave-form";
import { AskForm, askParts } from "./ask";
import { LEAVE_WORDS } from "../away-cal";

/** Shown instead of the ask buttons once every batch of this student has ended. */
export const ENDED_ASKS = "Your batch has ended, so new leave and online attendance requests are closed. Your history stays here.";

/**
 * A small "are you sure" sheet before an action that cannot be taken back. The safe choice
 * ("Keep it") closes; the action button locks while it is sent.
 */
export function ConfirmStep({ open, onClose, title, body, yes, onYes, busy, testID }: { open: boolean; onClose: () => void; title: string; body?: string; yes: string; onYes: () => void; busy?: boolean; testID?: string }) {
  return (
    <Sheet open={open} onClose={onClose} title={title} testID={testID}>
      <View style={{ gap: space[4] }}>
        {body ? <T tone="muted">{body}</T> : null}
        <Button kind="quiet" label={yes} busy={busy} needsServer onPress={onYes} testID={testID ? `${testID}-yes` : undefined} />
        <Button kind="text" full label="Keep it" onPress={onClose} testID={testID ? `${testID}-keep` : undefined} />
      </View>
    </Sheet>
  );
}

function RequestRow({ r, onCancel, today }: { r: LeaveRequest; onCancel: () => void; today: string }) {
  const c = useTheme();
  const what = requestTitle(r);
  return (
    <View testID={`req-${r.id}`} style={{ paddingVertical: space[3], paddingHorizontal: space[4], gap: space[1] }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
        <T v="bodyStrong" style={{ flex: 1 }}>
          {what}
        </T>
        <LeavePill s={r.status} testID={`req-${r.id}-status`} />
      </View>
      {r.sessions.map((s) => (
        <T key={s.id} v="small" tone="muted" num>
          {s.title} · {s.date === today ? "Today" : dateLabel(s.date)}
          {s.start ? `, ${inIndia(timeLabel(s.start))}` : ""}
        </T>
      ))}
      {r.reason ? <T v="small">{r.reason}</T> : null}
      {r.overLimit ? (
        <T v="small" style={{ color: c.warnFg }}>
          Asked with no leaves left
        </T>
      ) : null}
      {r.adminNote ? (
        <View style={{ marginTop: space[1], backgroundColor: c.bg, borderRadius: 12, borderTopLeftRadius: 4, paddingVertical: space[2], paddingHorizontal: space[3] }}>
          <T v="caption" tone="muted">
            From the admin
          </T>
          <T v="small">{r.adminNote}</T>
        </View>
      ) : null}
      {r.status === "pending" ? (
        <View style={{ alignItems: "flex-start" }}>
          <Button kind="text" label="Cancel request" onPress={onCancel} testID={`req-${r.id}-cancel`} />
        </View>
      ) : null}
    </View>
  );
}

const RANGE_PILL = { pending: "pending", approved: "approved", declined: "rejected" } as const;

/** Leave requests and days off together, newest first. */
export function requestsAndDaysOff(requests: LeaveRequest[], ranges: W.ClinicOpdAwayRange[]): ({ type: "leave"; r: LeaveRequest } | { type: "days"; r: W.ClinicOpdAwayRange })[] {
  const all = [...requests.map((r) => ({ type: "leave" as const, r, at: r.createdAt })), ...ranges.map((r) => ({ type: "days" as const, r, at: r.createdAt }))];
  return all.sort((a, b) => b.at.localeCompare(a.at)).map(({ type, r }) => ({ type, r }) as { type: "leave"; r: LeaveRequest } | { type: "days"; r: W.ClinicOpdAwayRange });
}

/** One stretch of days off OPD in My requests: take it back while it waits, or before it starts. */
function DaysOffRow({ r, editableFrom, busy, onTakeBack }: { r: W.ClinicOpdAwayRange; editableFrom: string; busy: boolean; onTakeBack: () => void }) {
  const canTakeBack = r.status === "pending" || (r.status === "approved" && r.from >= editableFrom);
  return (
    <View testID={`days-${r.id}`} style={{ paddingVertical: space[3], paddingHorizontal: space[4], gap: space[1] }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
        <T v="bodyStrong" style={{ flex: 1 }}>
          OPD leave
        </T>
        <LeavePill s={RANGE_PILL[r.status]} testID={`days-${r.id}-status`} />
      </View>
      <T v="small" tone="muted" num>
        {rangeLine(r)}
      </T>
      {r.reason ? <T v="small">{r.reason}</T> : null}
      {r.byAdmin ? (
        <T v="small" tone="muted">
          Set by the admin
        </T>
      ) : null}
      {canTakeBack ? (
        <View style={{ alignItems: "flex-start" }}>
          <Button kind="text" label="Take back" busy={busy} needsServer onPress={onTakeBack} testID={`days-${r.id}-take-back`} />
        </View>
      ) : null}
    </View>
  );
}

function LeaveSkeleton() {
  return (
    <View style={{ gap: space[4] }}>
      <Skeleton h={128} r={12} />
      <Skeleton h={52} r={12} />
      <Skeleton h={160} r={12} />
    </View>
  );
}

/**
 * The rows a send added, so they drop into the list. `mark()` notes the requests on screen as a
 * request is sent; the next list that comes back gives the rows that are new against that note.
 * Only that list drops rows in, so rows the admin adds later arrive like any other row.
 */
export function useDropIn(page: LeavePage | undefined): [ReadonlySet<string> | undefined, () => void] {
  const [sent, setSent] = React.useState<{ ids: ReadonlySet<string>; page: LeavePage; landed?: LeavePage } | null>(null);
  // The first list that differs from the one noted is the one that brings the new rows.
  if (sent && !sent.landed && page && page !== sent.page) setSent({ ...sent, landed: page });
  const mark = React.useCallback(() => {
    if (page) setSent({ ids: new Set(page.requests.map((r) => r.id)), page });
  }, [page]);
  // Only while that list is the one on screen; any later list (the admin's changes) arrives plainly.
  const landed = sent?.landed && page === sent.landed ? sent : null;
  const drop = landed ? new Set(page!.requests.filter((r) => !landed.ids.has(r.id)).map((r) => r.id)) : undefined;
  return [drop, mark];
}

/**
 * Leave: one start, "What do you need?" (leave, OPD leave, online, leave
 * early), then my requests with where each one stands and how many leaves are
 * left. While asking, the number of leaves shows once a day is picked. An answer opens its short form (./ask); sending says so and
 * the list updates. No companion:
 * leave decisions are never decorated.
 */
export function LeaveScreen() {
  const q = useLeave();
  const qc = useQueryClient();
  const c = useTheme();
  const ended = useMe().data?.batchEnded === true;
  const online = useMyOnline().data;
  const [ask, setAsk] = React.useState<{ kind: AskKind; days?: string; done?: boolean } | null>(null);
  // "I can't come" on a day opens the form with that day picked, once.
  const { day } = useLocalSearchParams<{ day?: string }>();
  const [dayUsed, setDayUsed] = React.useState<string | null>(null);
  if (typeof day === "string" && day !== dayUsed && q.data) {
    setDayUsed(day);
    const from = askForDay(askParts(q.data, online).sessions, day);
    if (from) setAsk({ kind: from.what, days: from.days });
  }
  const today = todayIST();
  const refresh = () => void qc.invalidateQueries({ queryKey: clinicKeys.all });
  // The requests on screen when a new one was sent: any row not in it is the new one, and drops into the list.
  const [drop, markSent] = useDropIn(q.data);
  const done = () => {
    markSent();
    setAsk((x) => (x ? { ...x, done: true } : x));
    refresh();
  };
  // Cancel asks first; the sheet's button then sends once (busy at once, a second tap ignored).
  const [asking, setAsking] = React.useState<LeaveRequest | null>(null);
  const [cancelling, setCancelling] = React.useState<string | null>(null);
  const lock = React.useRef(false);
  const cancel = async (id: string) => {
    if (lock.current) return;
    lock.current = true;
    setCancelling(id);
    try {
      await clinicCalls.cancelLeave(id);
      haptic.success();
      toast.show("Request cancelled");
      setAsking(null);
      refresh();
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
    } finally {
      lock.current = false;
      setCancelling(null);
    }
  };
  const [daysBusy, setDaysBusy] = React.useState<string | null>(null);
  const takeBackDays = async (id: string) => {
    if (daysBusy) return;
    setDaysBusy(id);
    try {
      await planCalls.removeRange(id);
      haptic.success();
      toast.show("Taken back");
      refresh();
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
    } finally {
      setDaysBusy(null);
    }
  };
  const p0 = q.data;
  const field = p0 ? <FieldCard title={p0.pending ? `${p0.pending} ${p0.pending === 1 ? "request is" : "requests are"} waiting` : "Nothing waiting"} meta={p0.pending ? "You get a notification when the admin decides." : "Ask below when you need a day off."} live={p0.pending > 0} /> : null;
  return (
    <AreaProvider area="home">
      <OwnHeader drags />
      <Screen area="home" safeTop top={<BackBar home="/home" />} title={ask ? undefined : "Leave"} field={ask ? null : field} testID="clinic-leave" onRefresh={() => {
          void q.refetch();
          void qc.invalidateQueries({ queryKey: onlineKeys.mine });
        }} refreshing={q.isRefetching}>
        <ClinicLoaded q={q} what="your leave" skeleton={<LeaveSkeleton />}>
          {(p) => {
            if (ask?.done && !ended) return <SentQ line="You will get a notification when it is decided." label="See my requests" onPress={() => setAsk(null)} testID="ask-done" />;
            const parts = askParts(p, online);
            if (ask && !ended) return <AskForm key={ask.days} start={ask.kind} days={ask.days} parts={parts} left={p.left} onDone={done} onClose={() => setAsk(null)} />;
            return (
            <View style={{ gap: space[5] }}>
              {/* The asks come first, so Ask for leave is on screen without scrolling. */}
              {ended ? (
                <T v="small" tone="muted" testID="leave-batch-ended">
                  {ENDED_ASKS}
                </T>
              ) : (
                <View style={{ gap: space[3] }} testID="leave-actions">
                  {parts.kinds.length ? (
                    <ChoiceQ label="What do you need?" required value={[]} options={parts.kinds} names={ASK_NAMES} notes={ASK_NOTES} onPick={(k) => setAsk({ kind: k as AskKind })} testID="ask-what" />
                  ) : (
                    <T v="small" tone="muted" testID="ask-none">
                      {LEAVE_WORDS.none}
                    </T>
                  )}
                </View>
              )}
              <View style={{ gap: space[2] }} testID="leave-mine">
                <Label>What I asked for</Label>
                <T v="small" tone={p.left <= 0 ? "alert" : "muted"} num testID="leave-left-line">
                  {p.left <= 0 ? "No leaves left. You can still ask. If the admin approves, your attendance is not cut." : `${p.left} of ${p.allowance} leaves left`}
                  {p.pending ? `, ${p.pending} waiting` : ""}
                </T>
                {p.requests.length || p.daysOff?.ranges.length ? (
                  <StoneList drop={drop}>
                    {requestsAndDaysOff(p.requests, p.daysOff?.ranges ?? []).map((x) =>
                      x.type === "leave" ? (
                        <RequestRow key={x.r.id} r={x.r} today={today} onCancel={() => setAsking(x.r)} />
                      ) : (
                        <DaysOffRow key={x.r.id} r={x.r} editableFrom={p.daysOff!.editableFrom} busy={daysBusy === x.r.id} onTakeBack={() => void takeBackDays(x.r.id)} />
                      ),
                    )}
                  </StoneList>
                ) : (
                  <QuietEmpty sketch="tray" title="No requests yet" body="What you ask for shows here, with the admin's answer." />
                )}
              </View>
              {ended ? null : <AttendOnlinePart />}
              <ConfirmStep
                open={!!asking}
                onClose={() => setAsking(null)}
                title="Cancel this request?"
                body={asking ? `${requestTitle(asking)}. The admin will not see it any more.` : undefined}
                yes="Cancel request"
                busy={!!cancelling}
                onYes={() => asking && void cancel(asking.id)}
                testID="req-confirm"
              />
            </View>
            );
          }}
        </ClinicLoaded>
      </Screen>
    </AreaProvider>
  );
}
