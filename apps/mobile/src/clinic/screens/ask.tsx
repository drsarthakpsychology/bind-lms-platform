import * as React from "react";
import { View } from "react-native";

import { Button, Chips, T } from "@/ds";
import { KitForm, type How, type Hows, type SendResult } from "@/forms/kit-form";
import { ChoiceQ, Shell, TextQ } from "@/forms/kit";
import type { Answers } from "@/forms/fields";
import { space } from "@/theme";
import { clinicCalls } from "../api";
import { AwayCalendar } from "../away-calendar";
import { LEAVE_WORDS, leaveCountLine, leaveItemNote, leaveOpenDays, leaveOverLine } from "../away-cal";
import type { ClinicSession, LeavePage } from "../contract";
import { ASK_NAMES, ASK_NOTES, askFields, askKinds, daysGap, daysWords, isOpd, pickedIds, readDays, readReason, reasonGap, REASONS, sentReason, shownSessions, writeDays, writeReason, type AskKind } from "../leave-form";
import { canLeaveEarly, earlyTimes, INDIA_TIME, inIndia, phoneAbroad, rangeLabel, relDay, sessionTitle, timeLabel, todayIST } from "../logic";
import { askByLine, classWhen, onlineCalls, onlineFormId, openChoices, type MyOnline } from "../online";

/** The longest reason for a session leave (the server keeps 500 letters). */
export const LEAVE_REASON_MAX = 500;

/** A fresh id for one leave form (letters, digits and -). Older servers ignore it. */
export function leaveFormId(): string {
  return `lv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Sessions still free to ask leave for: not in a waiting or approved leave request already. */
export function askable(page: Pick<LeavePage, "upcoming" | "requests">): ClinicSession[] {
  const taken = new Set(page.requests.filter((r) => r.kind === "leave" && (r.status === "pending" || r.status === "approved")).flatMap((r) => r.sessions.map((s) => s.id)));
  return page.upcoming.filter((s) => !taken.has(s.id));
}

/** What is asked: a class is a leave, an OPD day an OPD leave ("Leave for 2 classes. OPD leave for 1 day."). Null while nothing is picked. */
export function leaveSplit(picked: readonly Pick<ClinicSession, "kind">[]): string | null {
  const opd = picked.filter(isOpd).length;
  const cls = picked.length - opd;
  return [cls ? `Leave for ${cls} ${cls === 1 ? "class" : "classes"}.` : "", opd ? `OPD leave for ${opd} ${opd === 1 ? "day" : "days"}.` : ""].filter(Boolean).join(" ") || null;
}

/** Everything that can be asked for now. Online only when the server has it switched on. */
export function askParts(page: LeavePage, online: MyOnline | undefined) {
  const today = todayIST();
  const sessions = askable(page);
  const early = page.upcoming.filter((s) => canLeaveEarly(s, today)).slice(0, 8);
  const open = online?.ready ? openChoices(online) : { over: [], coming: [] };
  const classes = [...open.over, ...open.coming];
  return { today, sessions, early, classes, cohortId: online?.cohortId ?? null, kinds: askKinds({ sessions, online: classes.length, early: early.length }) };
}
export type AskParts = ReturnType<typeof askParts>;

/** A reason by tap; words only for Other, or when the student wants to add some (as on the website). */
const why = (max: number, placeholder: string): How => ({
  missing: "Pick a reason.",
  check: (v) => reasonGap(v, max),
  say: sentReason,
  draw: ({ value, onChange, error, ...q }) => {
    const { pick, more } = readReason(value);
    const other = pick === "Other";
    return (
      <View style={{ gap: space[5] }}>
        <ChoiceQ {...q} error={other ? undefined : error} options={REASONS} value={pick ? [pick] : []} onPick={(p) => onChange(writeReason(p, more))} />
        {pick ? <TextQ label={other ? "Write a short reason" : "Add a few words"} required={other} error={other ? error : undefined} value={more} onChange={(m) => onChange(writeReason(pick, m))} input={{ maxLength: max - 20, placeholder }} testID={`${q.testID}-more`} /> : null}
      </View>
    );
  },
});
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/**
 * Leave, OPD leave, online and leave early, one question at a time (rules in
 * ../leave-form, the same as on the website). What is sent is the same as ever.
 */
export function AskForm({ start, days, parts, left, onDone, onClose }: { start: AskKind; /** Opened from a day: it is already picked, so the reason comes first. */ days?: string; parts: AskParts; left: number; onDone: () => void; onClose: () => void }) {
  // The lists as they were when the form opened: a refresh behind it never takes an answer away.
  const [{ sessions, early, classes, kinds, today, cohortId }] = React.useState(parts);
  // One id per filled form, kept after a failure, so sending again never makes a second request.
  const formId = React.useRef<string | null>(null);
  const sentAs = React.useRef("");

  const how: Hows = {
    what: { names: ASK_NAMES, notes: ASK_NOTES },
    days: {
      draw: (p) => <DaysQuestion {...p} sessions={sessions} left={left} today={today} />,
      missing: "Pick at least one day.",
      check: (v, all) => daysGap(sessions, all.what, v),
      say: (v, all) => daysWords(sessions, all.what, v),
    },
    reason: why(LEAVE_REASON_MAX, "For example: family function"),
    classes: {
      missing: "Pick at least one class.",
      names: Object.fromEntries(classes.map((c) => [c.id, c.title])),
      notes: Object.fromEntries(classes.map((c) => [c.id, c.past ? `${classWhen(c, today)}. ${askByLine(c.askUntil)}` : classWhen(c, today)])),
      say: (v) => classes.filter((c) => v.includes(c.id)).map((c) => `${c.title}, ${classWhen(c, today)}`).join("\n"),
    },
    online_reason: why(200, "For example: college exam"),
    session: {
      clears: ["leave_at"],
      names: Object.fromEntries(early.map((s) => [s.id, sessionTitle(s)])),
      notes: Object.fromEntries(early.map((s) => [s.id, `${relDay(s.date, today)}, ${inIndia(rangeLabel(s.start, s.end))}`])),
      say: (v) => early.filter((s) => s.id === v).map((s) => `${sessionTitle(s)}, ${relDay(s.date, today)}`).join(""),
    },
    leave_at: {
      missing: "Pick the time you will leave.",
      check: (v, all) => (timesOf(early, all.session).includes(String(v)) ? null : "Pick the time you will leave."),
      draw: ({ values, ...p }) => <TimeQuestion {...p} times={timesOf(early, values.session)} />,
    },
    early_reason: why(200, "For example: doctor visit"),
  };

  async function send(a: Answers): Promise<SendResult> {
    if (a.what === "online") {
      const body = { sessionIds: a.classes as string[], ...(sentReason(a.online_reason) ? { reason: sentReason(a.online_reason) } : {}), ...(cohortId ? { cohortId } : {}) };
      // A changed form is a new request: a new key, so the server does not answer with the one sent before.
      const now = JSON.stringify(body);
      if (!formId.current || sentAs.current !== now) formId.current = onlineFormId();
      sentAs.current = now;
      await onlineCalls.ask({ ...body, clientId: formId.current });
    } else {
      formId.current ??= leaveFormId();
      if (a.what === "early") await clinicCalls.askEarly({ sessionId: text(a.session), leaveAt: text(a.leave_at), reason: sentReason(a.early_reason), clientId: formId.current });
      else await clinicCalls.askLeave({ sessionIds: pickedIds(sessions, a.what, a.days), reason: sentReason(a.reason), clientId: formId.current });
    }
    formId.current = null;
    onDone();
    return { ok: true };
  }

  return (
    <KitForm
      fields={askFields(kinds, { online: classes.map((c) => c.id), early: early.map((s) => s.id) })}
      how={how}
      initial={{ what: start, ...(days ? { days } : {}) }}
      startAt={days ? 2 : 1}
      draftKey="leave"
      sendLabel="Send request"
      beforeSend={(v) => (v.what === "leave" || v.what === "opd" ? <LeaveCount sessions={sessions} ids={pickedIds(sessions, v.what, v.days)} left={left} /> : null)}
      onSend={send}
      onClose={onClose}
      testID="ask"
    />
  );
}

function timesOf(early: readonly ClinicSession[], id: unknown): string[] {
  const s = early.find((x) => x.id === id);
  return s ? earlyTimes(s.start, s.end) : [];
}

function LeaveCount({ sessions, ids, left }: { sessions: ClinicSession[]; ids: string[]; left: number }) {
  const line = leaveCountLine(ids.length, left);
  const split = leaveSplit(sessions.filter((s) => ids.includes(s.id)));
  const over = leaveOverLine(ids.length, left);
  if (!line) return null;
  return (
    <View style={{ gap: space[1] }}>
      <T v="bodyStrong" num accessibilityLiveRegion="polite" testID="leave-count">
        {line}
      </T>
      {split ? (
        <T v="small" tone="muted" num testID="leave-split">
          {split}
        </T>
      ) : null}
      {over ? (
        <T v="small" tone="alert" testID="leave-over">
          {over}
        </T>
      ) : null}
    </View>
  );
}

type Drawn = Parameters<NonNullable<How["draw"]>>[0];

/** Only days with a session of the kind asked for can be tapped; a press shows the other kind too, so one request can still cover both. */
function DaysQuestion({ sessions, left, today, value, values, onChange, ...p }: Drawn & { sessions: ClinicSession[]; left: number; today: string }) {
  const days = readDays(value);
  const shown = shownSessions(sessions, values.what, days);
  return (
    <Shell {...p}>
      <AwayCalendar
        open={leaveOpenDays(shown)}
        value={days}
        onChange={(d) => onChange(writeDays({ ...d, ...(days.both ? { both: true } : {}) }))}
        today={today}
        words={LEAVE_WORDS}
        itemNote={(it) => leaveItemNote(it, days, shown)}
        summary={<LeaveCount sessions={sessions} ids={pickedIds(sessions, values.what, value)} left={left} />}
        testID="leave-cal"
      />
      {shown.length < sessions.length ? <Button kind="text" full={false} label={values.what === "opd" ? "Add my classes on the same day" : "Add my OPD on the same day"} onPress={() => onChange(writeDays({ ...days, both: true }))} testID="leave-both" /> : null}
    </Shell>
  );
}

function TimeQuestion({ times, value, onChange, ...p }: Omit<Drawn, "values"> & { times: string[] }) {
  return (
    <Shell {...p} help={phoneAbroad() ? INDIA_TIME : undefined}>
      {times.length ? (
        <Chips label="Leave at" value={value} onChange={onChange} options={times.map((t) => ({ id: t, name: timeLabel(t) }))} />
      ) : (
        <T v="small" tone="muted">
          This session is too short to leave early from.
        </T>
      )}
    </Shell>
  );
}
