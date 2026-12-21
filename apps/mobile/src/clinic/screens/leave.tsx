import { useQueryClient } from "@tanstack/react-query";
import { Check as CheckIcon } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { messageOf } from "@/api/errors";
import { BackBar, OwnHeader, Button, Chips, Field, FieldCard, Label, QuietEmpty, Screen, Sheet, Skeleton, Stone, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Press, ProgressRing, RollingNumber } from "@/motion";
import { AreaProvider, layout, space, useTheme } from "@/theme";
import { clinicCalls, clinicKeys, useLeave } from "../api";
import { ClinicLoaded } from "../loaded";
import type { ClinicSession, LeavePage, LeaveRequest } from "../contract";
import { addDays, canLeaveEarly, dateLabel, earlyTimes, INDIA_TIME, inIndia, phoneAbroad, rangeLabel, relDay, requestTitle, sessionTitle, timeLabel, todayIST } from "../logic";
import { LeavePill, StoneList } from "../ui";
import { onlineKeys } from "../online";
import { planCalls } from "../plan-api";
import { rangeLine } from "../plan";
import { RangeSheet } from "../range-pick";
import type * as W from "@/api/contract";
import { AttendOnlinePart } from "./online-part";
import { useMe } from "@/api/queries";
import { AwayCalendar } from "../away-calendar";
import { LEAVE_WORDS, leaveCountLine, leaveItemNote, leaveOpenDays, leaveOverLine, leavePickedIds, type AwayDraft } from "../away-cal";

/** Shown instead of the ask buttons once every batch of this student has ended. */
export const ENDED_ASKS = "Your batch has ended, so new leave and online attendance requests are closed. Your history stays here.";

/** The longest reason for a session leave (the server keeps 500 letters). */
export const LEAVE_REASON_MAX = 500;

/** A whole-row tick: the row is the target (56px), the box shows the state. */
export function PickRow({ on, onPress, title, meta, radio, testID }: { on: boolean; onPress: () => void; title: string; meta?: string; radio?: boolean; testID?: string }) {
  const c = useTheme();
  return (
    <Press
      testID={testID}
      accessibilityRole={radio ? "radio" : "checkbox"}
      accessibilityState={radio ? { selected: on } : { checked: on }}
      accessibilityLabel={meta ? `${title}, ${meta}` : title}
      onPress={() => {
        haptic.select();
        onPress();
      }}
      scale={0.98}
      style={{ marginBottom: space[2] }}
      innerStyle={{ minHeight: layout.row, flexDirection: "row", alignItems: "center", gap: space[3], paddingVertical: space[2], paddingHorizontal: space[4], borderRadius: layout.radius, backgroundColor: on ? c.ink : c.card }}
    >
      {radio ? (
        <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: on ? 7 : 1.5, borderColor: on ? c.lime : c.fieldLine }} />
      ) : (
        <View style={{ width: 22, height: 22, borderRadius: 5, borderWidth: 1.5, borderColor: on ? c.lime : c.fieldLine, backgroundColor: on ? c.lime : "transparent", alignItems: "center", justifyContent: "center" }}>{on ? <CheckIcon size={15} strokeWidth={3} color={c.onLime} /> : null}</View>
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        <T v="bodyStrong" style={on ? { color: c.bg } : undefined}>
          {title}
        </T>
        {meta ? (
          <T v="small" tone={on ? undefined : "muted"} num style={on ? { color: c.bg, opacity: 0.8 } : undefined}>
            {meta}
          </T>
        ) : null}
      </View>
    </Press>
  );
}

const sessLine = (s: Pick<ClinicSession, "date" | "start" | "end">, today: string) => `${relDay(s.date, today)}, ${inIndia(rangeLabel(s.start, s.end))}`;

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

/** A fresh id for one leave form (letters, digits and -). Older servers ignore it. */
export function leaveFormId(): string {
  return `lv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Sessions still free to ask leave for: not in a waiting or approved leave request already. */
export function askable(page: Pick<LeavePage, "upcoming" | "requests">): ClinicSession[] {
  const taken = new Set(page.requests.filter((r) => r.kind === "leave" && (r.status === "pending" || r.status === "approved")).flatMap((r) => r.sessions.map((s) => s.id)));
  return page.upcoming.filter((s) => !taken.has(s.id));
}

const NO_DAYS: AwayDraft = { days: [], spans: [] };

/**
 * Ask for leave: pick the days on the calendar (one day at a time, or several
 * days in a row), write why. Only days with an upcoming session can be tapped;
 * a picked day asks for its session(s). What is sent is the same as before
 * (session ids), so the admin side is unchanged.
 */
export function AskSheet({ open, onClose, page, onDone }: { open: boolean; onClose: () => void; page: LeavePage; onDone: () => void }) {
  const today = todayIST();
  const sessions = React.useMemo(() => askable(page), [page]);
  const days = React.useMemo(() => leaveOpenDays(sessions), [sessions]);
  const [draft, setDraft] = React.useState<AwayDraft>(NO_DAYS);
  const [reason, setReason] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  // One id per filled form, kept after a failure, so Try again never sends a second request.
  const formId = React.useRef<string | null>(null);
  const picked = leavePickedIds(draft, sessions);
  const countLine = leaveCountLine(picked.length, page.left);
  const overLine = leaveOverLine(picked.length, page.left);
  const send = async () => {
    if (!picked.length) return setError("Pick at least one day.");
    if (reason.trim().length < 3) return setError("Write a short reason.");
    setError(null);
    setBusy(true);
    try {
      formId.current ??= leaveFormId();
      await clinicCalls.askLeave({ sessionIds: picked, reason: reason.trim(), clientId: formId.current });
      formId.current = null;
      haptic.success();
      toast.show("Sent. You will get a notification when it is decided.");
      setDraft(NO_DAYS);
      setReason("");
      onDone();
    } catch (e) {
      haptic.warn();
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sheet open={open} onClose={onClose} title="Ask for leave" testID="leave-sheet">
      <View style={{ gap: space[4] }}>
        <AwayCalendar
          open={days}
          value={draft}
          onChange={(d) => {
            setError(null);
            setDraft(d);
          }}
          today={today}
          disabled={busy}
          words={LEAVE_WORDS}
          itemNote={(it) => leaveItemNote(it, draft, sessions)}
          summary={
            <View style={{ gap: space[1] }}>
              <T v={countLine ? "bodyStrong" : "small"} tone={countLine ? undefined : "muted"} num accessibilityLiveRegion="polite" testID="leave-count">
                {countLine ?? LEAVE_WORDS.noneYet}
              </T>
              {overLine ? (
                <T v="small" tone="alert" testID="leave-over">
                  {overLine}
                </T>
              ) : null}
            </View>
          }
          testID="leave-cal"
        />
        {days.length ? (
          <>
            <Field label="Reason" value={reason} onChangeText={setReason} maxLength={LEAVE_REASON_MAX} area placeholder="For example: family function" testID="leave-reason" />
            {error ? (
              <T v="small" tone="alert" accessibilityRole="alert" testID="leave-error">
                {error}
              </T>
            ) : null}
            <Button label="Ask for leave" busy={busy} needsServer onPress={() => void send()} testID="leave-send" />
          </>
        ) : null}
      </View>
    </Sheet>
  );
}

/** Leave early: one session from today on, the time, why. Does not use a leave. */
function EarlySheet({ open, onClose, page, onDone }: { open: boolean; onClose: () => void; page: LeavePage; onDone: () => void }) {
  const today = todayIST();
  const options = page.upcoming.filter((s) => canLeaveEarly(s, today)).slice(0, 8);
  const [pick, setPick] = React.useState<string | null>(null);
  const [time, setTime] = React.useState("");
  const [reason, setReason] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  // One id per filled form, kept after a failure (as on Ask for leave).
  const formId = React.useRef<string | null>(null);
  const s = options.find((o) => o.id === pick) ?? null;
  const times = s ? earlyTimes(s.start, s.end) : [];
  const send = async () => {
    if (!s) return setError("Pick the session.");
    const at = times.includes(time) ? time : null;
    if (!at) return setError("Pick the time you will leave.");
    if (reason.trim().length < 3) return setError("Write a short reason.");
    setError(null);
    setBusy(true);
    try {
      formId.current ??= leaveFormId();
      await clinicCalls.askEarly({ sessionId: s.id, leaveAt: at, reason: reason.trim(), clientId: formId.current });
      formId.current = null;
      haptic.success();
      toast.show("Sent. You will get a notification when it is decided.");
      setPick(null);
      setTime("");
      setReason("");
      onDone();
    } catch (e) {
      haptic.warn();
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sheet open={open} onClose={onClose} title="Leave early" testID="early-sheet">
      <View style={{ gap: space[4] }}>
        <T v="small" tone="muted">
          This does not use a leave.
        </T>
        {options.length ? (
          <View accessibilityRole="radiogroup">
            {options.map((o) => (
              <PickRow
                key={o.id}
                radio
                on={pick === o.id}
                onPress={() => {
                  setPick(o.id);
                  setTime("");
                }}
                title={sessionTitle(o)}
                meta={sessLine(o, today)}
                testID={`early-pick-${o.id}`}
              />
            ))}
          </View>
        ) : (
          <T v="small" tone="muted" testID="early-empty">
            No session today or later to leave early from.
          </T>
        )}
        {s ? (
          <View style={{ gap: space[2] }} testID="early-times">
            <T v="small" tone="muted">
              {phoneAbroad() ? `Leave at, ${INDIA_TIME}` : "Leave at"}
            </T>
            {times.length ? (
              <Chips label="Leave at" value={time} onChange={setTime} options={times.map((t) => ({ id: t, name: timeLabel(t) }))} />
            ) : (
              <T v="small" tone="muted">
                This session is too short to leave early from.
              </T>
            )}
          </View>
        ) : null}
        {options.length ? (
          <>
            <Field label="Reason" value={reason} onChangeText={setReason} maxLength={200} testID="early-reason" />
            {error ? (
              <T v="small" tone="alert" accessibilityRole="alert" testID="early-error">
                {error}
              </T>
            ) : null}
            <Button label="Ask to leave early" busy={busy} needsServer onPress={() => send()} testID="early-send" />
          </>
        ) : null}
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
        <View style={{ marginTop: space[1], backgroundColor: c.bg, borderRadius: 14, borderTopLeftRadius: 4, paddingVertical: space[2], paddingHorizontal: space[3] }}>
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
          Days off OPD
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
      <Skeleton h={128} r={26} />
      <Skeleton h={52} r={26} />
      <Skeleton h={160} r={26} />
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
 * Leave: how many are left drawn as a ring, ask for leave (sessions) or to
 * leave one session early, and my requests with where each one stands.
 * Asking opens a sheet; sending says so and the list updates. No companion:
 * leave decisions are never decorated.
 */
export function LeaveScreen() {
  const q = useLeave();
  const qc = useQueryClient();
  const c = useTheme();
  const ended = useMe().data?.batchEnded === true;
  const [sheet, setSheet] = React.useState<"ask" | "early" | "days" | null>(null);
  const today = todayIST();
  const refresh = () => void qc.invalidateQueries({ queryKey: clinicKeys.all });
  // The requests on screen when a new one was sent: any row not in it is the new one, and drops into the list.
  const [drop, markSent] = useDropIn(q.data);
  const done = () => {
    markSent();
    setSheet(null);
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
  // Days off OPD: the same stretch as on the OPD page, sent from here with a reason (ask).
  const [daysBusy, setDaysBusy] = React.useState<string | null>(null);
  const askDays = async (from: string, to: string, reason: string) => {
    setDaysBusy("add");
    try {
      const r = await planCalls.addRange({ from, to, reason, ask: true });
      haptic.success();
      toast.show(r.range?.status === "pending" ? "Sent. The admin reads your reason and decides." : `Saved. No OPD days for you, ${rangeLine({ from, to })}.`);
      done();
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
    } finally {
      setDaysBusy(null);
    }
  };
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
      <OwnHeader />
      <Screen area="home" safeTop top={<BackBar home="/home" />} title="Leave" field={field} testID="clinic-leave" onRefresh={() => {
          void q.refetch();
          void qc.invalidateQueries({ queryKey: onlineKeys.mine });
        }} refreshing={q.isRefetching}>
        <ClinicLoaded q={q} what="your leave" skeleton={<LeaveSkeleton />}>
          {(p) => (
            <View style={{ gap: space[5] }}>
              {/* The asks come first, so Ask for leave is on screen without scrolling. */}
              {ended ? (
                <T v="small" tone="muted" testID="leave-batch-ended">
                  {ENDED_ASKS}
                </T>
              ) : (
                <View style={{ gap: space[3] }} testID="leave-actions">
                  <Button label="Ask for leave" onPress={() => setSheet("ask")} testID="leave-ask" />
                  <View style={{ flexDirection: "row", gap: space[3] }}>
                    {p.daysOff ? (
                      <View style={{ flex: 1 }}>
                        <Button kind="quiet" label="Days off OPD" onPress={() => setSheet("days")} testID="leave-days-off" />
                      </View>
                    ) : null}
                    <View style={{ flex: 1 }}>
                      <Button kind="quiet" label="Leave early" onPress={() => setSheet("early")} testID="leave-early" />
                    </View>
                  </View>
                </View>
              )}
              <Stone pad={space[5]} testID="leave-left-ring">
                <View style={{ flexDirection: "row", alignItems: "center", gap: space[5] }}>
                  <ProgressRing pct={p.allowance ? Math.max(0, Math.min(100, Math.round((p.left / p.allowance) * 100))) : 0} size={96} stroke={9} color={p.left > 0 ? (c.dark ? c.lime : c.brand) : c.danger} track={c.dark ? c.fieldTint : c.hairline} label={`${p.left} of ${p.allowance} leaves left`}>
                    <RollingNumber v="h1" value={Math.max(0, p.left)} />
                  </ProgressRing>
                  <View style={{ flex: 1, minWidth: 0, gap: space[1] }}>
                    <T v="h3">Leaves left</T>
                    <T v="small" tone="muted" num>
                      {p.used} used of {p.allowance}
                      {p.pending ? `, ${p.pending} waiting` : ""}
                    </T>
                    {p.left <= 0 ? (
                      <T v="small" tone="alert" testID="leave-left-line">
                        No leaves left. You can still ask. If the admin approves, your attendance is not cut.
                      </T>
                    ) : (
                      <T v="small" tone="muted">
                        Each session you miss uses one. Leaving early uses none.
                      </T>
                    )}
                  </View>
                </View>
              </Stone>
              <View style={{ gap: space[2] }} testID="leave-mine">
                <Label>My requests</Label>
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
                  <QuietEmpty sketch="tray" action={ended ? undefined : { label: "Ask for leave", onPress: () => setSheet("ask") }} title="No requests yet" body="What you ask for shows here, with the admin's answer." />
                )}
              </View>
              {ended ? null : <AttendOnlinePart />}
              <AskSheet open={sheet === "ask"} onClose={() => setSheet(null)} page={p} onDone={done} />
              <EarlySheet open={sheet === "early"} onClose={() => setSheet(null)} page={p} onDone={done} />
              {sheet === "days" && p.daysOff ? (
                <RangeSheet
                  open
                  title="Days off OPD"
                  first={p.daysOff.today}
                  last={addDays(p.daysOff.today, 182)}
                  max={p.daysOff.maxDays}
                  others={p.daysOff.ranges.filter((g) => g.status !== "declined")}
                  ask={{ editableFrom: p.daysOff.editableFrom, reasonMax: p.daysOff.reasonMax }}
                  busy={daysBusy === "add"}
                  onClose={() => setSheet(null)}
                  onSave={(f, t, r) => void askDays(f, t, r)}
                  testID="days-sheet"
                />
              ) : null}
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
          )}
        </ClinicLoaded>
      </Screen>
    </AreaProvider>
  );
}
