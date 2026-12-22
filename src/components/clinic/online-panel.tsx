"use client";

import * as React from "react";

import { fieldClass, labelClass, primaryButton, textButton } from "@/components/ds/parts";
import type { ClinicOnlineChoice, ClinicOnlineRequest, ClinicOnlineRequestBody, ClinicOnlineRequestResult, ClinicOnlineStatus } from "@/lib/clinic/types";
import { cn } from "@/lib/utils";
import { SuccessMark } from "@/components/ds/motion";
import { dayShort, timeRange, type StatusTone } from "./format";
import type { Res } from "./result";
import { StatusText } from "./sessions";

/**
 * Online attendance: a student who cannot come to an in-person class watches
 * the recording and asks to be marked present online. Pick classes (up to 2
 * days after they end, or coming ones), an optional reason, send. The Leave
 * page splits the old one panel: `OnlineAsk` is the request form (the "Attend
 * online" view), and the requests themselves join "My requests" (`OnlineRow`).
 */

export type OnlineActions = {
  request: (body: ClinicOnlineRequestBody) => Promise<Res<ClinicOnlineRequestResult>>;
  withdraw: (id: string) => Promise<Res<unknown>>;
};

const STATUS: Record<ClinicOnlineStatus, { text: string; tone: StatusTone }> = {
  pending: { text: "Waiting", tone: "warn" },
  approved: { text: "Approved, present online", tone: "ok" },
  declined: { text: "Not approved", tone: "alert" },
  withdrawn: { text: "Withdrawn", tone: "quiet" },
};

const formId = () => `on-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
const UNREACHABLE = "Could not reach the server. Check your connection and send again.";

/** The "Attend online" view: pick classes, an optional reason, send. */
export function OnlineAsk({ choices, request, onSubmitted }: { choices: ClinicOnlineChoice[]; request: OnlineActions["request"]; onSubmitted: (created: ClinicOnlineRequest[]) => void }) {
  const [picked, setPicked] = React.useState<string[]>([]);
  const [reason, setReason] = React.useState("");
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = React.useState(false);
  const idRef = React.useRef<string | null>(null);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!picked.length) return setMsg({ ok: false, text: "Pick at least one class." });
    idRef.current ??= formId();
    setBusy(true);
    setMsg(null);
    const res = await request({ sessionIds: picked, reason: reason.trim() || undefined, clientId: idRef.current }).catch(() => ({ ok: false as const, error: UNREACHABLE }));
    setBusy(false);
    if (!res.ok) return setMsg({ ok: false, text: `Not sent. ${res.error || UNREACHABLE}` });
    idRef.current = null;
    onSubmitted(res.data.requests);
    setPicked([]);
    setReason("");
    setMsg({ ok: true, text: "You will get a notice when the admin decides." });
  }

  const past = choices.filter((c) => c.past);
  const coming = choices.filter((c) => !c.past);

  return (
    <section aria-labelledby="online-att" className="flex min-w-0 flex-col gap-4">
      <h2 id="online-att" className="type-h3">
        Attend online
      </h2>
      <p className="max-w-[60ch] type-small text-muted-foreground">Cannot come to a class? Watch the recording and ask to be marked present online.</p>
      {choices.length ? (
        <form onSubmit={submit} className="flex min-w-0 flex-col gap-4">
          {past.length ? <ClassList legend="Classes that just happened" list={past} picked={picked} toggle={toggle} /> : null}
          {coming.length ? <ClassList legend="Coming classes" list={coming} picked={picked} toggle={toggle} /> : null}
          <label className="flex min-w-0 flex-col gap-1.5">
            <span className={labelClass}>Reason (optional)</span>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} maxLength={500} className={cn(fieldClass, "min-h-20 resize-y")} />
          </label>
          <button type="submit" disabled={busy} aria-busy={busy} className={cn(primaryButton, "ds-press sm:self-start")}>
            {busy ? "Sending" : picked.length > 1 ? `Send for ${picked.length} classes` : "Send request"}
          </button>
        </form>
      ) : (
        <p className="border-y border-[var(--ds-hairline)] py-6 type-small text-muted-foreground">No classes to ask for right now.</p>
      )}
      {msg ? (
        msg.ok ? (
          <div role="status" className="ds-success flex min-w-0 items-start gap-3">
            <SuccessMark size={32} />
            <div className="flex min-w-0 flex-col">
              <p className="type-body font-semibold">Sent</p>
              <p className="type-small text-muted-foreground">{msg.text}</p>
            </div>
          </div>
        ) : (
          <p role="alert" className="type-small text-status-alert-fg [overflow-wrap:anywhere]">
            {msg.text}
          </p>
        )
      ) : null}
    </section>
  );
}

function ClassList({ legend, list, picked, toggle }: { legend: string; list: ClinicOnlineChoice[]; picked: string[]; toggle: (id: string) => void }) {
  return (
    <fieldset className="min-w-0">
      <legend className={cn(labelClass, "pb-2")}>{legend}</legend>
      <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
        {list.map((s) => (
          <li key={s.id} className="min-w-0">
            <label className="flex min-h-14 min-w-0 cursor-pointer items-center gap-3 py-2">
              <input type="checkbox" checked={picked.includes(s.id)} onChange={() => toggle(s.id)} className="size-5 shrink-0 accent-[var(--link)]" />
              <span className="flex min-w-0 flex-col">
                <span className="type-body font-semibold [overflow-wrap:anywhere]">{s.title}</span>
                <span className="type-small text-muted-foreground type-num">
                  {dayShort(s.date)}, {timeRange(s.start, s.end)}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

/** One online request in "My requests". Withdraw while it waits. */
export function OnlineRow({ r, withdraw }: { r: ClinicOnlineRequest; withdraw: () => Promise<string | null> }) {
  const [err, setErr] = React.useState<string | null>(null);
  const st = STATUS[r.status];
  return (
    <li className="flex min-w-0 flex-col gap-1 py-3">
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="min-w-0">
          <span className="type-body font-semibold [overflow-wrap:anywhere]">{r.session.title}</span>
          <span className="ml-2 type-small text-muted-foreground type-num">
            {dayShort(r.session.date)}, {timeRange(r.session.start, r.session.end)}
          </span>
        </span>
        <StatusText tone={st.tone}>{st.text}</StatusText>
      </div>
      {r.reason ? <p className="type-small [overflow-wrap:anywhere]">{r.reason}</p> : null}
      {r.decisionNote ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">Admin: {r.decisionNote}</p> : null}
      {r.canWithdraw && r.status === "pending" ? (
        <button
          type="button"
          className={cn(textButton, "self-start")}
          onClick={async () => {
            setErr(null);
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
