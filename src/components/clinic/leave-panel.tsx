"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { chipClass, fieldClass, labelClass, primaryButton, quietButton, textButton } from "@/components/ds/parts";
import type { ClinicOpdAwayRange, ClinicOpdAwayRangeBody } from "@/lib/app-api/contract";
import type { ClinicEarlyLeaveBody, ClinicLeaveBody, ClinicLeaveRequest, ClinicMyLeave, ClinicMyLeaveDaysOff, ClinicMyLeaveDaysOffFields, ClinicMySession } from "@/lib/clinic/types";
import { cn } from "@/lib/utils";
import { SuccessMark } from "@/components/ds/motion";
import { KIND_LABEL, LEAVE_STATUS_LABEL, clock, dayShort, timeRange } from "./format";
import type { Res } from "./result";
import { StatusText } from "./sessions";
import { AwayCalendar, SAVE_BAR } from "./away-calendar";
import { LEAVE_WORDS, leaveCountLine, leaveItemNote, leaveOpenDays, leaveOverLine, leavePickedIds, type AwayDraft } from "./away-cal";
import { localDate } from "@/lib/clinic/time";

/**
 * Leave: how many are left, ask for one or more sessions off or for days off
 * OPD (a stretch of dates), ask to leave one session early (free), and the
 * student's own requests. Asking works with no leaves left too: the admin decides.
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
  return sessions.filter((s) => s.required && s.status !== "cancelled" && s.my.status === "upcoming" && !s.my.leaveId);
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

export function LeavePanel({ data, upcoming, actions, ended }: { data: ClinicMyLeave & ClinicMyLeaveDaysOffFields; upcoming: ClinicMySession[]; actions: LeaveActions; /** The batch has ended: no new asks, this line instead. History stays. */ ended?: string }) {
  const router = useRouter();
  const b = data.balance;
  const daysOff = actions.daysOff && data.daysOff ? { info: data.daysOff, act: actions.daysOff } : null;
  const [today] = React.useState(() => data.daysOff?.today ?? localDate(Date.now()));
  const [what, setWhat] = React.useState<"sessions" | "days">("sessions");
  // Changes the server has confirmed, kept until the refreshed rows arrive (then the server's rows are the truth).
  const [confirmed, setConfirmed] = React.useState<LeaveChange[]>([]);
  const [seen, setSeen] = React.useState(data.requests);
  if (seen !== data.requests) {
    setSeen(data.requests);
    setConfirmed([]);
  }
  const base = React.useMemo(() => confirmed.reduce(applyLeaveChange, data.requests), [confirmed, data.requests]);
  // Changes still on their way: shown at once, gone again by themselves if the send fails.
  const [shown, change] = React.useOptimistic(base, applyLeaveChange);
  const [, startTransition] = React.useTransition();

  /** Show `c` at once, send it, keep it when the server says yes. Resolves with the error in words, or null. */
  const send = React.useCallback(
    (c: LeaveChange, call: () => Promise<Res<unknown>>, keep: (data: unknown) => LeaveChange) =>
      new Promise<string | null>((resolve) => {
        startTransition(async () => {
          change(c);
          const res = await call().catch(() => ({ ok: false as const, error: UNREACHABLE }));
          if (!res.ok) {
            resolve(res.error || UNREACHABLE);
            return;
          }
          startTransition(() => setConfirmed((d) => [...d, keep(res.data)]));
          router.refresh();
          resolve(null);
        });
      }),
    [change, router],
  );

  // Sessions already asked for (on the screen) leave the picker at once.
  const asked = new Set(shown.filter((r) => r.status === "pending" && r.kind === "leave").flatMap((r) => r.sessions.map((s) => s.id)));
  const waiting = Math.max(b.pending, shown.filter((r) => r.status === "pending" && r.kind === "leave").length);

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      {ended ? (
        <p data-batch-ended className="type-small text-muted-foreground">
          {ended}
        </p>
      ) : (
      <>
      <section aria-labelledby="ask-leave" className="flex min-w-0 flex-col gap-3">
        <h2 id="ask-leave" className="type-h3">
          Ask for leave
        </h2>
        {daysOff ? (
          <div role="radiogroup" aria-label="What you need" className="flex min-w-0 flex-wrap gap-2">
            {(
              [
                ["sessions", "Leave"],
                ["days", "Days off OPD"],
              ] as const
            ).map(([id, label]) => (
              <button key={id} type="button" role="radio" aria-checked={what === id} onClick={() => setWhat(id)} className={chipClass(what === id)}>
                {label}
              </button>
            ))}
          </div>
        ) : null}
        {daysOff && what === "days" ? (
          <DaysOffForm info={daysOff.info} add={daysOff.act.add} />
        ) : (
          <RequestForm
            sessions={leaveable(upcoming).filter((s) => !asked.has(s.id))}
            left={b.left}
            today={today}
            send={(body, picked) => send({ type: "add", request: draftRequest("leave", picked, body.reason) }, () => actions.request(body), (d) => ({ type: "add", request: d as ClinicLeaveRequest }))}
          />
        )}
      </section>
      <EarlyForm
        sessions={upcoming.filter((s) => s.status !== "cancelled" && s.required && s.my.status !== "on_leave")}
        send={(body, session) => send({ type: "add", request: draftRequest("early", [session], body.reason, body.leaveAt) }, () => actions.early(body), (d) => ({ type: "add", request: d as ClinicLeaveRequest }))}
      />
      </>
      )}

      <div className="flex min-w-0 flex-col gap-3" data-leave-balance>
      <div className="flex min-w-0 flex-wrap items-end gap-x-10 gap-y-3">
        <p className="flex flex-col">
          <span className="type-display type-num">{b.left}</span>
          <span className="type-small text-muted-foreground">Leaves left</span>
        </p>
        <p className="flex flex-col pb-1">
          <span className="type-h3 type-num">{b.allowance}</span>
          <span className="type-caption text-muted-foreground">Allowed</span>
        </p>
        <p className="flex flex-col pb-1">
          <span className="type-h3 type-num">{b.used}</span>
          <span className="type-caption text-muted-foreground">Used</span>
        </p>
        {waiting ? (
          <p className="flex flex-col pb-1">
            <span className="type-h3 type-num">{waiting}</span>
            <span className="type-caption text-muted-foreground">Waiting</span>
          </p>
        ) : null}
      </div>
      {b.left <= 0 ? (
        <p data-no-leave className="type-small font-semibold text-status-pending-fg">
          No leaves left. You can still ask. If the admin approves, your attendance is not cut.
        </p>
      ) : null}
      </div>

      <section aria-labelledby="my-requests" className="flex min-w-0 flex-col gap-2">
        <h2 id="my-requests" className="type-h3">
          My requests
        </h2>
        {shown.length || daysOff?.info.ranges.length ? (
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {myRequestsOrder(shown, daysOff?.info.ranges ?? []).map((x) =>
              x.type === "leave" ? (
                <RequestRow key={x.r.id} r={x.r} withdraw={() => send({ type: "cancel", id: x.r.id }, () => actions.cancel(x.r.id), () => ({ type: "cancel", id: x.r.id }))} />
              ) : (
                <DaysOffRow key={x.r.id} r={x.r} info={daysOff!.info} remove={daysOff!.act.remove} />
              ),
            )}
          </ul>
        ) : (
          <p className="border-y border-[var(--ds-hairline)] py-6 type-small text-muted-foreground">No requests yet.</p>
        )}
      </section>
    </div>
  );
}

/** The done band: lands once with the tick (still with Reduce Motion), one plain line under it. */
function SentBand({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" data-sent-band className="ds-success flex min-w-0 items-start gap-3">
      <SuccessMark size={32} />
      <div className="flex min-w-0 flex-col">
        <p className="type-body font-semibold">Sent</p>
        <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{children}</p>
      </div>
    </div>
  );
}

function sessionLabel(s: { date: string; start: string; title: string }) {
  return `${dayShort(s.date)}, ${clock(s.start)}, ${s.title}`;
}

function RequestRow({ r, withdraw }: { r: ClinicLeaveRequest; withdraw: () => Promise<string | null> }) {
  const [err, setErr] = React.useState<string | null>(null);
  const draft = r.id.startsWith("draft-");
  const what = r.kind === "early" ? `Leave early${r.leaveAt ? ` at ${r.leaveAt.includes("T") ? r.leaveAt : clock(r.leaveAt)}` : ""}` : r.kind === "missed" ? "Missed OPD day" : r.cost === 1 ? "1 leave" : `${r.cost} leaves`;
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
  return `lv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const NO_DAYS: AwayDraft = { days: [], spans: [] };

/**
 * Ask for leave on the calendar: one day at a time, or several days in a row
 * (tap the first day, then the last). Only days with an upcoming session can
 * be tapped; a picked day asks for its session(s). What is sent is the same as
 * before (session ids), so nothing changes for the admin.
 */
function RequestForm({ sessions, left, today, send }: { sessions: ClinicMySession[]; left: number; today: string; send: (body: ClinicLeaveBody, picked: ClinicMySession[]) => Promise<string | null> }) {
  const [draft, setDraft] = React.useState<AwayDraft>(NO_DAYS);
  const [reason, setReason] = React.useState("");
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  // One id per filled form, kept when it did not go, so sending again never makes a second request.
  const formId = React.useRef<string | null>(null);
  const days = React.useMemo(() => leaveOpenDays(sessions), [sessions]);
  const picked = leavePickedIds(draft, sessions);
  const countLine = leaveCountLine(picked.length, left);
  const overLine = leaveOverLine(picked.length, left);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!picked.length || !reason.trim()) {
      setMsg({ ok: false, text: !picked.length ? "Pick at least one day." : "Write a reason." });
      return;
    }
    // On the tap: the request shows in My requests, the form clears and says Sent.
    formId.current ??= leaveFormId();
    const body = { sessionIds: picked, reason: reason.trim(), clientId: formId.current };
    const chosen = picked.map((id) => sessions.find((s) => s.id === id)!).filter(Boolean);
    const before = { draft, reason };
    setDraft(NO_DAYS);
    setReason("");
    setMsg({ ok: true, text: "You will get a notice when the admin decides." });
    const err = await send(body, chosen);
    if (!err) formId.current = null;
    if (err) {
      // It did not go: the request leaves the list by itself; the form gets its days and words back.
      setDraft(before.draft);
      setReason(before.reason);
      setMsg({ ok: false, text: `Not sent. ${err}` });
    }
  }

  return (
    <>
      {days.length ? (
        <form onSubmit={submit} className="flex min-w-0 flex-col gap-4" data-leave-form>
          <AwayCalendar
            open={days}
            value={draft}
            onChange={(d) => {
              setMsg(null);
              setDraft(d);
            }}
            today={today}
            label={LEAVE_WORDS.label}
            idPrefix="leave"
            words={LEAVE_WORDS}
            itemNote={(it) => leaveItemNote(it, draft, sessions)}
            summary={
              <div className="flex min-w-0 flex-col gap-1">
                <p aria-live="polite" data-testid="leave-count" className={cn("type-num", countLine ? "type-body font-semibold" : "type-small text-muted-foreground")}>
                  {countLine ?? LEAVE_WORDS.noneYet}
                </p>
                {overLine ? (
                  <p data-testid="leave-over" className="type-small font-semibold text-status-pending-fg">
                    {overLine}
                  </p>
                ) : null}
              </div>
            }
          />
          <label className="flex min-w-0 flex-col gap-1.5">
            <span className={labelClass}>Reason</span>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={LEAVE_REASON_MAX} className={cn(fieldClass, "min-h-24 resize-y")} />
            <LettersLeft text={reason} max={LEAVE_REASON_MAX} />
          </label>
          <div className={SAVE_BAR} data-save-bar>
            {msg ? (
              msg.ok ? (
                <SentBand>{msg.text}</SentBand>
              ) : (
                <p role="alert" className="type-small text-status-alert-fg [overflow-wrap:anywhere]">
                  {msg.text}
                </p>
              )
            ) : null}
            <button type="submit" className={cn(primaryButton, "ds-press sm:self-start")}>
              Send request
            </button>
          </div>
        </form>
      ) : (
        <>
          {msg?.ok ? <SentBand>{msg.text}</SentBand> : null}
          <p className="border-y border-[var(--ds-hairline)] py-6 type-small text-muted-foreground">{LEAVE_WORDS.none}</p>
        </>
      )}
    </>
  );
}

function EarlyForm({ sessions, send }: { sessions: ClinicMySession[]; send: (body: ClinicEarlyLeaveBody, session: ClinicMySession) => Promise<string | null> }) {
  const [sessionId, setSessionId] = React.useState("");
  const [at, setAt] = React.useState("");
  const [reason, setReason] = React.useState("");
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  // One id per filled form, kept when it did not go (as on the leave form).
  const formId = React.useRef<string | null>(null);
  if (!sessions.length) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const session = sessions.find((s) => s.id === sessionId);
    if (!session || !at || !reason.trim()) {
      setMsg({ ok: false, text: "Pick the session, the time and write a reason." });
      return;
    }
    const before = { sessionId, at, reason };
    setSessionId("");
    setAt("");
    setReason("");
    setMsg({ ok: true, text: "It does not use a leave." });
    formId.current ??= leaveFormId();
    const err = await send({ sessionId: session.id, leaveAt: at, reason: reason.trim(), clientId: formId.current }, session);
    if (!err) formId.current = null;
    if (err) {
      setSessionId(before.sessionId);
      setAt(before.at);
      setReason(before.reason);
      setMsg({ ok: false, text: `Not sent. ${err}` });
    }
  }

  return (
    <details className="group min-w-0 border-y border-[var(--ds-hairline)]">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 type-body font-semibold outline-hidden focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        Leave a session early
        <span aria-hidden className="text-muted-foreground transition-transform duration-[var(--ds-state)] group-open:rotate-180">
          ▾
        </span>
      </summary>
      <form onSubmit={submit} className="flex min-w-0 flex-col gap-4 pb-4">
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className={labelClass}>Session</span>
          <select value={sessionId} onChange={(e) => setSessionId(e.target.value)} className={fieldClass}>
            <option value="">Pick one</option>
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {dayShort(s.date)}, {timeRange(s.start, s.end)}, {s.title || KIND_LABEL[s.kind]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1.5 sm:w-48">
          <span className={labelClass}>Leave at</span>
          <input type="time" value={at} onChange={(e) => setAt(e.target.value)} className={fieldClass} />
        </label>
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className={labelClass}>Reason</span>
          <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} className={fieldClass} />
        </label>
        <button type="submit" className={cn(quietButton, "ds-press sm:self-start")}>
          Ask to leave early
        </button>
        {msg ? (
          msg.ok ? (
            <SentBand>{msg.text}</SentBand>
          ) : (
            <p role="alert" className="type-small text-status-alert-fg [overflow-wrap:anywhere]">
              {msg.text}
            </p>
          )
        ) : null}
      </form>
    </details>
  );
}

/** "40 letters left", only near the limit. */
function LettersLeft({ text, max }: { text: string; max: number }) {
  const left = max - text.length;
  if (left > 80) return null;
  return (
    <span className="type-caption text-muted-foreground type-num">
      {left === 1 ? "1 letter left" : `${left} letters left`}
    </span>
  );
}

/** Leave requests and days off together, newest first (as the student sent them). */
export function myRequestsOrder(
  requests: ClinicLeaveRequest[],
  ranges: ClinicOpdAwayRange[],
): ({ type: "leave"; r: ClinicLeaveRequest } | { type: "days"; r: ClinicOpdAwayRange })[] {
  const all = [
    ...requests.map((r) => ({ type: "leave" as const, r, at: r.createdAt })),
    ...ranges.map((r) => ({ type: "days" as const, r, at: r.createdAt })),
  ];
  // Drafts (sending now) have no time yet: they go first.
  const key = (x: { r: { id: string }; at: string }) => (x.r.id.startsWith("draft-") ? "9" : x.at);
  return all
    .sort((a, b) => key(b).localeCompare(key(a)))
    .map(
      ({ type, r }) =>
        ({ type, r }) as
          { type: "leave"; r: ClinicLeaveRequest } | { type: "days"; r: ClinicOpdAwayRange },
    );
}

const daysIn = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000) + 1;

/** "Mon 4 Jan to Sun 31 Jan, 28 days" */
export function daysOffText(r: { from: string; to: string; days: number }): string {
  return r.from === r.to
    ? dayShort(r.from)
    : `${dayShort(r.from)} to ${dayShort(r.to)}, ${r.days} days`;
}

/** What happens to days off picked now: counted at once, or sent to the admin (and why). */
export function daysOffNote(
  info: Pick<ClinicMyLeaveDaysOff, "editableFrom" | "maxDays">,
  from: string,
  to: string,
): string | null {
  if (!from || !to || to < from) return null;
  if (from < info.editableFrom)
    return `Starts before ${dayShort(info.editableFrom)}, so the admin decides. It does not use a leave.`;
  if (daysIn(from, to) > info.maxDays)
    return `More than ${info.maxDays} days, so the admin decides. It does not use a leave.`;
  return "Counts at once. It does not use a leave.";
}

/**
 * Days off OPD: a first and a last day, and why. The same stretch the OPD page makes (the
 * planner keeps the student off those days). Sent from here it always goes in: starting soon
 * or longer than the limit, it waits for the admin.
 */
function DaysOffForm({
  info,
  add,
}: {
  info: ClinicMyLeaveDaysOff;
  add: NonNullable<LeaveActions["daysOff"]>["add"];
}) {
  const router = useRouter();
  const id = React.useId();
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const [reason, setReason] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  const note = daysOffNote(info, from, to);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!from || !to) return setMsg({ ok: false, text: "Pick your first and last day off." });
    if (to < from)
      return setMsg({ ok: false, text: "The last day is before the first day. Swap them." });
    if (from < info.today) return setMsg({ ok: false, text: "Pick today or a later day." });
    if (reason.trim().length < 2)
      return setMsg({ ok: false, text: "Write the reason, so the admin can decide." });
    setBusy(true);
    setMsg(null);
    const r = await add({ from, to, reason: reason.trim(), ask: true }).catch(() => ({
      ok: false as const,
      error: UNREACHABLE,
    }));
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: `Not sent. ${r.error || UNREACHABLE}` });
    const waits = r.data.range?.status === "pending";
    setMsg({
      ok: true,
      text: waits
        ? "The admin reads your reason and decides. You will get a notice."
        : `No OPD days for you from ${dayShort(from)} to ${dayShort(to)}.`,
    });
    setFrom("");
    setTo("");
    setReason("");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="flex min-w-0 flex-col gap-4" data-days-off-form>
      <div className="flex min-w-0 flex-wrap items-end gap-3">
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className={labelClass}>First day off</span>
          <input
            id={`${id}-f`}
            type="date"
            min={info.today}
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className={cn(fieldClass, "w-48")}
          />
        </label>
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className={labelClass}>Last day off</span>
          <input
            id={`${id}-t`}
            type="date"
            min={from || info.today}
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className={cn(fieldClass, "w-48")}
          />
        </label>
      </div>
      {note ? <p className="type-small text-muted-foreground">{note}</p> : null}
      <label className="flex min-w-0 flex-col gap-1.5">
        <span className={labelClass}>Reason</span>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          maxLength={info.reasonMax}
          className={cn(fieldClass, "min-h-24 resize-y")}
        />
        <LettersLeft text={reason} max={info.reasonMax} />
      </label>
      <button type="submit" disabled={busy} className={cn(primaryButton, "ds-press sm:self-start")}>
        {busy ? "Sending" : "Send request"}
      </button>
      {msg ? (
        msg.ok ? (
          <SentBand>{msg.text}</SentBand>
        ) : (
          <p role="alert" className="type-small [overflow-wrap:anywhere] text-status-alert-fg">
            {msg.text}
          </p>
        )
      ) : null}
    </form>
  );
}

const RANGE_WORD = { pending: "Waiting", approved: "Approved", declined: "Not approved" } as const;
const RANGE_TONE = { pending: "warn", approved: "ok", declined: "alert" } as const;

/** One stretch of days off in My requests. Take back while it waits, or before it starts. */
function DaysOffRow({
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
        <span className="type-body font-semibold">Days off OPD</span>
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
