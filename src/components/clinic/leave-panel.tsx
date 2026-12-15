"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { fieldClass, labelClass, primaryButton, quietButton, textButton } from "@/components/ds/parts";
import type { ClinicEarlyLeaveBody, ClinicLeaveBody, ClinicLeaveRequest, ClinicMyLeave, ClinicMySession } from "@/lib/clinic/types";
import { cn } from "@/lib/utils";
import { SuccessMark } from "@/components/ds/motion";
import { KIND_LABEL, LEAVE_STATUS_LABEL, clock, dayShort, leaves, timeRange } from "./format";
import type { Res } from "./result";
import { StatusText } from "./sessions";

/**
 * Leave: how many are left, ask for one or more sessions off, ask to leave
 * one session early (free), and the student's own requests.
 */

export type LeaveActions = {
  request: (body: ClinicLeaveBody) => Promise<Res<ClinicLeaveRequest>>;
  early: (body: ClinicEarlyLeaveBody) => Promise<Res<ClinicLeaveRequest>>;
  cancel: (id: string) => Promise<Res<unknown>>;
};

/** Sessions a student can ask leave for: upcoming, required, not cancelled, not already on leave. */
export function leaveable(sessions: ClinicMySession[]): ClinicMySession[] {
  return sessions.filter((s) => s.required && s.status !== "cancelled" && s.my.status === "upcoming" && !s.my.leaveId);
}

/** The note under the picker: how this request sits against the leaves left. */
export function overLimitLine(picked: number, left: number): string | null {
  if (!picked) return null;
  if (picked <= left) return `Uses ${leaves(picked)}. ${leaves(left - picked)} left after this.`;
  return left > 0 ? `You have ${leaves(left)} left. This asks for ${picked}, so it goes over the limit and the admin decides.` : "No leaves left. You can still ask; the admin decides.";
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

export function LeavePanel({ data, upcoming, actions }: { data: ClinicMyLeave; upcoming: ClinicMySession[]; actions: LeaveActions }) {
  const router = useRouter();
  const b = data.balance;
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

      <RequestForm
        sessions={leaveable(upcoming).filter((s) => !asked.has(s.id))}
        left={b.left}
        send={(body, picked) => send({ type: "add", request: draftRequest("leave", picked, body.reason) }, () => actions.request(body), (d) => ({ type: "add", request: d as ClinicLeaveRequest }))}
      />
      <EarlyForm
        sessions={upcoming.filter((s) => s.status !== "cancelled" && s.required && s.my.status !== "on_leave")}
        send={(body, session) => send({ type: "add", request: draftRequest("early", [session], body.reason, body.leaveAt) }, () => actions.early(body), (d) => ({ type: "add", request: d as ClinicLeaveRequest }))}
      />

      <section aria-labelledby="my-requests" className="flex min-w-0 flex-col gap-2">
        <h2 id="my-requests" className="type-h3">
          My requests
        </h2>
        {shown.length ? (
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {shown.map((r) => (
              <RequestRow key={r.id} r={r} withdraw={() => send({ type: "cancel", id: r.id }, () => actions.cancel(r.id), () => ({ type: "cancel", id: r.id }))} />
            ))}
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

function RequestForm({ sessions, left, send }: { sessions: ClinicMySession[]; left: number; send: (body: ClinicLeaveBody, picked: ClinicMySession[]) => Promise<string | null> }) {
  const [picked, setPicked] = React.useState<string[]>([]);
  const [reason, setReason] = React.useState("");
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  // One id per filled form, kept when it did not go, so sending again never makes a second request.
  const formId = React.useRef<string | null>(null);
  const note = overLimitLine(picked.length, left);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!picked.length || !reason.trim()) {
      setMsg({ ok: false, text: !picked.length ? "Pick at least one session." : "Write a reason." });
      return;
    }
    // On the tap: the request shows in My requests, the form clears and says Sent.
    formId.current ??= leaveFormId();
    const body = { sessionIds: picked, reason: reason.trim(), clientId: formId.current };
    const chosen = sessions.filter((s) => picked.includes(s.id));
    const before = { picked, reason };
    setPicked([]);
    setReason("");
    setMsg({ ok: true, text: "You will get a notice when the admin decides." });
    const err = await send(body, chosen);
    if (!err) formId.current = null;
    if (err) {
      // It did not go: the request leaves the list by itself; the form gets its words back.
      setPicked(before.picked);
      setReason(before.reason);
      setMsg({ ok: false, text: `Not sent. ${err}` });
    }
  }

  return (
    <section aria-labelledby="ask-leave" className="flex min-w-0 flex-col gap-3">
      <h2 id="ask-leave" className="type-h3">
        Ask for leave
      </h2>
      {sessions.length ? (
        <form onSubmit={submit} className="flex min-w-0 flex-col gap-4">
          <fieldset className="min-w-0">
            <legend className={cn(labelClass, "pb-2")}>Sessions you will miss</legend>
            <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
              {sessions.map((s) => (
                <li key={s.id} className="min-w-0">
                  <label className="flex min-h-14 min-w-0 cursor-pointer items-center gap-3 py-2">
                    <input type="checkbox" checked={picked.includes(s.id)} onChange={() => toggle(s.id)} className="size-5 shrink-0 accent-[var(--link)]" />
                    <span className="flex min-w-0 flex-col">
                      <span className="type-body font-semibold [overflow-wrap:anywhere]">{s.title || KIND_LABEL[s.kind]}</span>
                      <span className="type-small text-muted-foreground type-num">
                        {dayShort(s.date)}, {timeRange(s.start, s.end)}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
          {note ? <p className={cn("type-small", picked.length > left ? "font-semibold text-status-pending-fg" : "text-muted-foreground")}>{note}</p> : null}
          <label className="flex min-w-0 flex-col gap-1.5">
            <span className={labelClass}>Reason</span>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} maxLength={300} className={cn(fieldClass, "min-h-20 resize-y")} />
          </label>
          <button type="submit" className={cn(primaryButton, "ds-press sm:self-start")}>
            Send request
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
      ) : (
        <>
          {msg?.ok ? <SentBand>{msg.text}</SentBand> : null}
          <p className="border-y border-[var(--ds-hairline)] py-6 type-small text-muted-foreground">No upcoming sessions to ask leave for.</p>
        </>
      )}
    </section>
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
