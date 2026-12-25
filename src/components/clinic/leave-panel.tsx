"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { primaryButton, quietButton, textButton } from "@/components/ds/parts";
import type { ClinicOpdAwayRange, ClinicOpdAwayRangeBody } from "@/lib/app-api/contract";
import type { ClinicEarlyLeaveBody, ClinicLeaveBalance, ClinicLeaveBody, ClinicLeaveRequest, ClinicMyLeave, ClinicMyLeaveDaysOff, ClinicMyLeaveDaysOffFields, ClinicMySession, ClinicOnlineChoice, ClinicOnlineRequest, ClinicOnlineRequestBody, ClinicOnlineRequestResult } from "@/lib/clinic/types";
import { cn } from "@/lib/utils";
import { KitForm, type How, type Hows, type SendResult } from "@/components/forms/kit-form";
import { ChoiceField, GroupShell, LongTextField, SentScreen } from "@/components/forms/kit";
import type { Answers } from "@/lib/forms/fields";
import { KIND_LABEL, LEAVE_STATUS_LABEL, clock, dayShort, timeRange } from "./format";
import type { Res } from "./result";
import { StatusText } from "./sessions";
import { AwayCalendar } from "./away-calendar";
import { LEAVE_WORDS, leaveCountLine, leaveItemNote, leaveOpenDays, leaveOverLine } from "./away-cal";
import { ASK_NAMES, ASK_NOTES, askFields, askForDay, askKinds, daysGap, daysWords, pickedIds, readDays, readReason, reasonGap, REASONS, sentReason, shownSessions, writeDays, writeReason, type AskKind } from "./leave-form";
import { addDays, localDate } from "@/lib/clinic/time";

/**
 * Leave: how many are left, ask for one or more sessions off or for days off
 * OPD (a stretch of dates), ask to leave one session early (free). Asking works
 * with no leaves left too: the admin decides. The Leave page splits the old
 * one-screen panel into views: asking (`LeaveAsk`, also online), the balance
 * line in `LeaveBalance`, and the requests in the Leave page's "My requests"
 * view (built from `RequestRow` and `DaysOffRow` here plus the online rows).
 */

export type LeaveActions = {
  request: (body: ClinicLeaveBody) => Promise<Res<ClinicLeaveRequest>>;
  early: (body: ClinicEarlyLeaveBody) => Promise<Res<ClinicLeaveRequest>>;
  cancel: (id: string) => Promise<Res<unknown>>;
  /** Days off OPD: the same stretches as on the OPD page (shown only when the server sends `daysOff`). */
  daysOff?: {
    add: (body: ClinicOpdAwayRangeBody) => Promise<Res<{ range: ClinicOpdAwayRange | null }>>;
    remove: (rangeId: string) => Promise<Res<unknown>>;
  };
};

/** The longest reason for a session leave (the database keeps 500 letters). */
export const LEAVE_REASON_MAX = 500;

/** Sessions a student can ask leave for: upcoming, required, not cancelled, not already on leave. */
export function leaveable(sessions: ClinicMySession[]): ClinicMySession[] {
  // A mark given before the class day never blocks a leave.
  const today = localDate(Date.now());
  return sessions.filter((s) => s.required && s.status !== "cancelled" && (s.my.status === "upcoming" || (s.date > today && s.my.status !== "on_leave")) && !s.my.leaveId);
}

const STATUS_TONE = { pending: "warn", approved: "ok", rejected: "alert", cancelled: "quiet" } as const;

/**
 * A change on the screen before (or just after) the server answers: a new
 * request shows at once, a withdrawn one shows as withdrawn at once. The
 * server's own rows replace these on the next refresh, so its answer (over
 * the limit, the real status) always wins.
 */
export type LeaveChange = { type: "add"; request: ClinicLeaveRequest } | { type: "cancel"; id: string };

export function applyLeaveChange(list: ClinicLeaveRequest[], c: LeaveChange): ClinicLeaveRequest[] {
  if (c.type === "add") return list.some((r) => r.id === c.request.id) ? list : [c.request, ...list];
  return list.map((r) => (r.id === c.id && r.status === "pending" ? { ...r, status: "cancelled" as const } : r));
}

/** A request as it will look while it is sent: waiting, with the sessions picked. */
export function draftRequest(kind: "leave" | "early", sessions: ClinicMySession[], reason: string, leaveAt: string | null = null): ClinicLeaveRequest {
  return {
    id: `draft-${kind}-${sessions.map((s) => s.id).join("-")}`,
    userId: "",
    cohortId: "",
    kind,
    sessions: sessions.map((s) => ({ id: s.id, date: s.date, start: s.start, title: s.title || KIND_LABEL[s.kind] })),
    leaveAt,
    reason,
    status: "pending",
    overLimit: false,
    cost: kind === "early" ? 0 : sessions.length,
    decidedAt: null,
    decisionNote: null,
    createdAt: new Date(0).toISOString(),
  };
}

const UNREACHABLE = "Could not reach the server.";

/** How the forms hand a change to the screen: show it, send it, keep it when the server agrees. */
export type LeaveSend = (c: LeaveChange, call: () => Promise<Res<unknown>>, keep: (data: unknown) => LeaveChange) => Promise<string | null>;

/** The compact leave-balance line above the views: leaves left, allowed, used, waiting. */
export function LeaveBalance({ balance, waiting }: { balance: ClinicLeaveBalance; waiting: number }) {
  const b = balance;
  return (
    <div data-leave-balance className="flex min-w-0 flex-col gap-1">
      <p className="type-body">
        <span className="type-num font-semibold">{b.left}</span> <span className="text-muted-foreground">leaves left</span>
        <span className="text-muted-foreground">
          {" "}· Allowed {b.allowance} · Used {b.used}
          {waiting ? ` · Waiting ${waiting}` : ""}
        </span>
      </p>
      {b.left <= 0 ? (
        <p data-no-leave className="type-small font-semibold text-status-pending-fg">
          No leaves left. You can still ask. If the admin approves, your attendance is not cut.
        </p>
      ) : null}
    </div>
  );
}

/** The online part of the start: which classes can be asked for, and how they are sent. */
export type AskOnline = { choices: ClinicOnlineChoice[]; request: (body: ClinicOnlineRequestBody) => Promise<Res<ClinicOnlineRequestResult>>; onSubmitted: (created: ClinicOnlineRequest[]) => void };

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const freshId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * One start for every kind of time away: "What do you need?" (leave, OPD
 * leave, online, leave early), then only the questions that kind has, one at a
 * time (rules in ./leave-form). What is sent is the same as ever.
 */
export function LeaveAsk({
  data,
  upcoming,
  actions,
  send,
  asked,
  ended,
  online,
  start,
  day,
  draftKey = null,
  onSeeRequests,
}: {
  data: ClinicMyLeave & ClinicMyLeaveDaysOffFields;
  upcoming: ClinicMySession[];
  actions: LeaveActions;
  send: LeaveSend;
  asked: Set<string>;
  /** The batch has ended: no new asks, this line instead. */
  ended?: string;
  /** Only when online attendance is switched on. */
  online?: AskOnline;
  /** Opened by a link that already says what is needed. */
  start?: AskKind;
  /** Opened from a day: it is already picked, so the reason comes first. */
  day?: string;
  draftKey?: string | null;
  onSeeRequests?: () => void;
}) {
  const [today] = React.useState(() => data.daysOff?.today ?? localDate(Date.now()));
  const [done, setDone] = React.useState<string | null>(null);
  // One id per filled form, kept when it did not go, so sending again never makes a second request.
  const formId = React.useRef<string | null>(null);
  const left = data.balance.left;

  if (ended) {
    return (
      <p data-batch-ended className="type-small text-muted-foreground">
        {ended}
      </p>
    );
  }
  if (done) {
    return (
      <SentScreen title="Sent">
        <p>{done}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {onSeeRequests ? (
            <button type="button" className={primaryButton} onClick={onSeeRequests}>
              See my requests
            </button>
          ) : null}
          <button type="button" className={quietButton} onClick={() => setDone(null)}>
            Ask for something else
          </button>
        </div>
      </SentScreen>
    );
  }

  const sessions = leaveable(upcoming).filter((s) => !asked.has(s.id));
  // The next four weeks: nobody plans to leave early further ahead, and the list stays short.
  const early = upcoming.filter((s) => s.date <= addDays(today, 27) && s.status !== "cancelled" && s.required && s.my.status !== "on_leave");
  const classes = online?.choices ?? [];
  const kinds = askKinds({ sessions, online: classes.length, early: early.length });
  if (!kinds.length) return <p className="border-y border-[var(--ds-hairline)] py-6 type-small text-muted-foreground">{LEAVE_WORDS.none}</p>;

  const how: Hows = {
    what: { names: ASK_NAMES, notes: ASK_NOTES },
    days: {
      draw: (p) => <DaysQuestion {...p} sessions={sessions} left={left} today={today} />,
      missing: "Pick at least one day.",
      check: (v, all) => daysGap(sessions, all.what, v),
      say: (v, all) => daysWords(sessions, all.what, v),
    },
    reason: why(LEAVE_REASON_MAX),
    classes: {
      names: Object.fromEntries(classes.map((c) => [c.id, c.title])),
      notes: Object.fromEntries(classes.map((c) => [c.id, `${dayShort(c.date)}, ${timeRange(c.start, c.end)}`])),
      say: (v) => classes.filter((c) => v.includes(c.id)).map((c) => `${c.title}, ${dayShort(c.date)}`).join("\n"),
    },
    online_reason: why(LEAVE_REASON_MAX),
    session: {
      names: Object.fromEntries(early.map((s) => [s.id, s.title || KIND_LABEL[s.kind]])),
      notes: Object.fromEntries(early.map((s) => [s.id, `${dayShort(s.date)}, ${timeRange(s.start, s.end)}`])),
      say: (v) => early.filter((s) => s.id === v).map((s) => `${s.title || KIND_LABEL[s.kind]}, ${dayShort(s.date)}`).join(""),
    },
    early_reason: why(200),
  };

  async function sendIt(a: Answers): Promise<SendResult> {
    const id = (formId.current ??= a.what === "online" ? freshId("on") : leaveFormId());
    let err: string | null;
    let line = "You will get a notice when the admin decides.";
    if (a.what === "online") {
      const res = await online!.request({ sessionIds: a.classes as string[], reason: sentReason(a.online_reason) || undefined, clientId: id }).catch(() => ({ ok: false as const, error: UNREACHABLE }));
      err = res.ok ? null : res.error || UNREACHABLE;
      if (res.ok) online!.onSubmitted(res.data.requests);
    } else if (a.what === "early") {
      const body = { sessionId: text(a.session), leaveAt: text(a.leave_at), reason: sentReason(a.early_reason), clientId: id };
      const session = early.find((s) => s.id === body.sessionId)!;
      err = await send({ type: "add", request: draftRequest("early", [session], body.reason, body.leaveAt) }, () => actions.early(body), (d) => ({ type: "add", request: d as ClinicLeaveRequest }));
      line = "It does not use a leave. You will get a notice when the admin decides.";
    } else {
      const body = { sessionIds: pickedIds(sessions, a.what, a.days), reason: sentReason(a.reason), clientId: id };
      const picked = body.sessionIds.map((x) => sessions.find((s) => s.id === x)!);
      err = await send({ type: "add", request: draftRequest("leave", picked, body.reason) }, () => actions.request(body), (d) => ({ type: "add", request: d as ClinicLeaveRequest }));
    }
    if (err) return { ok: false, error: `Not sent. ${err}` };
    formId.current = null;
    setDone(line);
    return { ok: true };
  }

  const known = start && kinds.includes(start) ? start : undefined;
  const picked = askForDay(sessions, day);
  return (
    <div data-leave-form className="mx-auto w-full max-w-xl">
      <KitForm
        fields={askFields(kinds, { online: classes.map((c) => c.id), early: early.map((s) => s.id) })}
        how={how}
        initial={picked ?? (known ? { what: known } : undefined)}
        startAt={picked ? 2 : known ? 1 : 0}
        draftKey={draftKey}
        sendLabel="Send request"
        beforeSend={(v) => (v.what === "leave" || v.what === "opd" ? <LeaveCount uses={pickedIds(sessions, v.what, v.days).length} left={left} /> : null)}
        onSend={sendIt}
      />
    </div>
  );
}

/** A reason by tap; words only for Other, or when the student wants to add some. */
const why = (max: number): How => ({
  missing: "Pick a reason.",
  check: (v) => reasonGap(v, max),
  say: sentReason,
  draw: ({ value, onChange, error, ...q }) => {
    const { pick, more } = readReason(value);
    const other = pick === "Other";
    return (
      <div className="flex min-w-0 flex-col gap-6">
        <ChoiceField {...q} error={other ? undefined : error} options={REASONS} value={pick} onChange={(p) => onChange(writeReason(p, more))} />
        {pick ? <LongTextField small id={`${q.id}-more`} label={other ? "Write a short reason" : "Add a few words"} required={other} error={other ? error : undefined} max={max - 20} rows={2} value={more} onChange={(m) => onChange(writeReason(pick, m))} /> : null}
      </div>
    );
  },
});

/** "This uses 3 leaves. You have 5 left.", and what asking for more means. Nothing until a day is picked. */
function LeaveCount({ uses, left }: { uses: number; left: number }) {
  const line = leaveCountLine(uses, left);
  const over = leaveOverLine(uses, left);
  if (!line) return <p aria-live="polite" data-testid="leave-count" className="sr-only" />;
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <p aria-live="polite" data-testid="leave-count" className="type-num type-body font-semibold">
        {line}
      </p>
      {over ? (
        <p data-testid="leave-over" className="type-small font-semibold text-status-pending-fg">
          {over}
        </p>
      ) : null}
    </div>
  );
}

/**
 * The calendar question: one day at a time, or several days in a row. Only days
 * with a session of the kind asked for can be tapped; a press shows the other
 * kind too, so one request can still cover both.
 */
function DaysQuestion({ id, label, required, help, error, value, onChange, values, sessions, left, today }: Parameters<NonNullable<How["draw"]>>[0] & { sessions: ClinicMySession[]; left: number; today: string }) {
  const days = readDays(value);
  const shown = shownSessions(sessions, values.what, days);
  const other = values.what === "opd" ? "classes" : "OPD";
  return (
    <GroupShell role="group" id={id} label={label} required={required} help={help} error={error}>
      <AwayCalendar
        open={leaveOpenDays(shown)}
        value={days}
        onChange={(d) => onChange(writeDays({ ...d, ...(days.both ? { both: true } : {}) }))}
        today={today}
        label={LEAVE_WORDS.label}
        idPrefix="leave"
        words={LEAVE_WORDS}
        itemNote={(it) => leaveItemNote(it, days, shown)}
        summary={<LeaveCount uses={pickedIds(sessions, values.what, value).length} left={left} />}
      />
      {shown.length < sessions.length ? (
        <button type="button" className={cn(textButton, "mt-2 self-start")} onClick={() => onChange(writeDays({ ...days, both: true }))}>
          Add my {other} on the same day
        </button>
      ) : null}
    </GroupShell>
  );
}

function sessionLabel(s: { date: string; start: string; title: string }) {
  return `${dayShort(s.date)}, ${clock(s.start)}, ${s.title}`;
}

/** One leave request in "My requests". Withdraw while it waits. */
export function RequestRow({ r, withdraw }: { r: ClinicLeaveRequest; withdraw: () => Promise<string | null> }) {
  const [err, setErr] = React.useState<string | null>(null);
  const draft = r.id.startsWith("draft-");
  const what = r.kind === "early" ? `Leave early${r.leaveAt ? ` at ${r.leaveAt.includes("T") ? r.leaveAt : clock(r.leaveAt)}` : ""}` : r.kind === "missed" ? "Missed OPD day" : r.sessions.length && r.sessions.every((s) => /^OPD\b/i.test(s.title)) ? "OPD leave" : r.cost === 1 ? "1 leave" : `${r.cost} leaves`;
  return (
    <li className="flex min-w-0 flex-col gap-1 py-3">
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="type-body font-semibold">{what}</span>
        <StatusText tone={STATUS_TONE[r.status]}>
          {LEAVE_STATUS_LABEL[r.status]}
          {r.overLimit && r.status === "pending" ? ", over the limit" : ""}
        </StatusText>
      </div>
      <ul className="flex min-w-0 flex-col type-small text-muted-foreground">
        {r.sessions.map((s) => (
          <li key={s.id} className="[overflow-wrap:anywhere]">
            {sessionLabel(s)}
          </li>
        ))}
      </ul>
      {r.reason ? <p className="type-small [overflow-wrap:anywhere]">{r.reason}</p> : null}
      {r.decisionNote ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">Admin: {r.decisionNote}</p> : null}
      {r.status === "pending" && !draft ? (
        <button
          type="button"
          className={cn(textButton, "self-start")}
          onClick={async () => {
            setErr(null);
            // The row shows as withdrawn at once; if the server says no, it goes back and says why.
            const e = await withdraw();
            if (e) setErr(`Not withdrawn. ${e}`);
          }}
        >
          Withdraw
        </button>
      ) : null}
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg [overflow-wrap:anywhere]">
          {err}
        </p>
      ) : null}
    </li>
  );
}

/** A fresh id for one leave form (letters, digits and -). */
export function leaveFormId(): string {
  return freshId("lv");
}

/** "Mon 4 Jan to Sun 31 Jan, 28 days" */
export function daysOffText(r: { from: string; to: string; days: number }): string {
  return r.from === r.to
    ? dayShort(r.from)
    : `${dayShort(r.from)} to ${dayShort(r.to)}, ${r.days} days`;
}

const RANGE_WORD = { pending: "Waiting", approved: "Approved", declined: "Declined" } as const;
const RANGE_TONE = { pending: "warn", approved: "ok", declined: "alert" } as const;

/** One stretch of days off in My requests. Take back while it waits, or before it starts. */
export function DaysOffRow({
  r,
  info,
  remove,
}: {
  r: ClinicOpdAwayRange;
  info: ClinicMyLeaveDaysOff;
  remove: (id: string) => Promise<Res<unknown>>;
}) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const canTakeBack =
    r.status === "pending" || (r.status === "approved" && r.from >= info.editableFrom);
  return (
    <li className="flex min-w-0 flex-col gap-1 py-3" data-days-off-row={r.id}>
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="type-body font-semibold">OPD leave</span>
        <StatusText tone={RANGE_TONE[r.status]}>{RANGE_WORD[r.status]}</StatusText>
      </div>
      <p className="type-small [overflow-wrap:anywhere] text-muted-foreground type-num">
        {daysOffText(r)}
      </p>
      {r.reason ? <p className="type-small [overflow-wrap:anywhere]">{r.reason}</p> : null}
      {r.byAdmin ? <p className="type-small text-muted-foreground">Set by the admin</p> : null}
      {canTakeBack ? (
        <button
          type="button"
          disabled={busy}
          className={cn(textButton, "self-start")}
          onClick={async () => {
            setBusy(true);
            setErr(null);
            const res = await remove(r.id).catch(() => ({
              ok: false as const,
              error: UNREACHABLE,
            }));
            setBusy(false);
            if (!res.ok) return setErr(`Not taken back. ${res.error || UNREACHABLE}`);
            router.refresh();
          }}
        >
          Take back
        </button>
      ) : null}
      {err ? (
        <p role="alert" className="type-small [overflow-wrap:anywhere] text-status-alert-fg">
          {err}
        </p>
      ) : null}
    </li>
  );
}
