"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { fieldClass, labelClass, primaryButton, quietButton, textButton } from "@/components/ds/parts";
import type { ClinicBatch, ClinicChangeKind, ClinicChangeRequestBody, ClinicMyRound } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { radioProps } from "./pref-form";
import type { Res } from "./result";
import { CHANGE_SENT, CHANGE_STATUS, changeAsk, dayLine } from "./round-format";
import { StatusText } from "./sessions";

/**
 * Ask for a change after the schedule is published: a date I cannot come,
 * the other time of day, or something else. Nothing changes until the admin
 * decides. One waiting request at a time; it can be withdrawn while waiting.
 */

export type ChangeActions = {
  ask: (body: ClinicChangeRequestBody) => Promise<Res<ClinicMyRound>>;
  withdraw: (id: string) => Promise<Res<ClinicMyRound>>;
};

export function AskChange({ data, actions }: { data: ClinicMyRound; actions: ChangeActions }) {
  const router = useRouter();
  const busy = React.useRef(false);
  const [open, setOpen] = React.useState(false);
  const [kind, setKind] = React.useState<ClinicChangeKind | null>(null);
  const [fromDate, setFromDate] = React.useState("");
  const [reason, setReason] = React.useState("");
  const [pending, setPending] = React.useState<"send" | "withdraw" | null>(null);
  const [sent, setSent] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  if (!data.ready || !data.schedule) return null;
  const c = data.change;
  const mine: ClinicBatch | null = data.schedule.team?.batch ?? data.schedule.days[0]?.batch ?? null;
  const other: ClinicBatch | null = mine === "morning" ? "evening" : mine === "evening" ? "morning" : null;
  const days = data.schedule.days;
  if (!c && !data.canAskChange) return null;

  async function go(key: "send" | "withdraw", fn: () => Promise<Res<ClinicMyRound>>, after: () => void) {
    if (busy.current) return;
    busy.current = true;
    setPending(key);
    setErr(null);
    const r = await fn().catch(() => ({ ok: false as const, error: "Could not reach the server." }));
    busy.current = false;
    setPending(null);
    if (!r.ok) setErr(r.error);
    else {
      after();
      router.refresh();
    }
  }

  const ready = kind !== null && reason.trim().length >= 2 && (kind !== "date" || Boolean(fromDate)) && (kind !== "batch" || Boolean(other));
  const options: { id: ClinicChangeKind; label: string }[] = [
    ...(days.length ? [{ id: "date" as const, label: "I cannot come on one of my dates" }] : []),
    ...(other ? [{ id: "batch" as const, label: `Move me to the ${other}` }] : []),
    { id: "other", label: "Something else" },
  ];
  const ids = options.map((o) => o.id);

  return (
    <section aria-labelledby="opd-change" className="flex min-w-0 flex-col gap-3">
      {c ? (
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="opd-change" className="type-h3">
            My request
          </h2>
          <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="type-body font-semibold [overflow-wrap:anywhere]">{changeAsk(c)}</span>
            <StatusText tone={CHANGE_STATUS[c.status].tone}>{CHANGE_STATUS[c.status].text}</StatusText>
          </div>
          {c.reason ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{c.reason}</p> : null}
          {c.decisionNote ? <p className="type-small [overflow-wrap:anywhere]">Note: {c.decisionNote}</p> : null}
          {sent && c.status === "pending" ? (
            <p role="status" className="type-small">
              {CHANGE_SENT}
            </p>
          ) : null}
          {c.status === "pending" ? (
            <button type="button" disabled={pending !== null} className={cn(textButton, "self-start")} onClick={() => go("withdraw", () => actions.withdraw(c.id), () => setSent(false))}>
              {pending === "withdraw" ? "Withdrawing" : "Withdraw"}
            </button>
          ) : null}
        </div>
      ) : (
        <h2 id="opd-change" className="sr-only">
          Ask for a change
        </h2>
      )}

      {data.canAskChange && !open ? (
        <button type="button" className={cn(quietButton, "sm:self-start")} onClick={() => setOpen(true)}>
          Ask for a change
        </button>
      ) : null}

      {data.canAskChange && open ? (
        <form
          className="flex min-w-0 flex-col gap-3 border-t border-[var(--ds-hairline)] pt-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!ready || !kind) return;
            const body: ClinicChangeRequestBody = {
              kind,
              reason: reason.trim(),
              ...(kind === "date" ? { fromDate } : {}),
              ...(kind === "batch" && other ? { toBatch: other } : {}),
              ...(data.cohortId ? { cohortId: data.cohortId } : {}),
            };
            void go("send", () => actions.ask(body), () => {
              setOpen(false);
              setKind(null);
              setFromDate("");
              setReason("");
              setSent(true);
            });
          }}
        >
          <fieldset className="flex min-w-0 flex-col gap-2">
            <legend className={cn(labelClass, "mb-2")}>What do you need?</legend>
            <div role="radiogroup" aria-label="What do you need?" className="flex min-w-0 flex-col gap-2">
              {options.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={kind === o.id}
                  onClick={() => setKind(o.id)}
                  {...radioProps(ids, kind, setKind, o.id)}
                  className={cn(
                    "ds-press inline-flex min-h-12 items-center rounded-[var(--ds-radius)] border-[1.5px] px-4 text-left type-small font-semibold outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                    kind === o.id ? "border-foreground bg-foreground text-background" : "border-[var(--ds-card-line)] hover:border-foreground",
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </fieldset>
          {kind === "date" ? (
            <label className="flex min-w-0 flex-col gap-1.5">
              <span className={labelClass}>Which date</span>
              <select value={fromDate} onChange={(e) => setFromDate(e.target.value)} className={fieldClass}>
                <option value="">Pick a date</option>
                {days.map((d) => (
                  <option key={d.assignmentId} value={d.date}>
                    {dayLine(d)}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {kind ? (
            <label className="flex min-w-0 flex-col gap-1.5">
              <span className={labelClass}>Why</span>
              <textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} rows={3} className={cn(fieldClass, "py-3")} />
            </label>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={pending !== null || !ready} className={primaryButton}>
              {pending === "send" ? "Sending" : "Send request"}
            </button>
            <button type="button" disabled={pending !== null} onClick={() => setOpen(false)} className={quietButton}>
              Cancel
            </button>
          </div>
        </form>
      ) : null}
      {sent && !c ? (
        <p role="status" className="type-small">
          {CHANGE_SENT}
        </p>
      ) : null}
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
    </section>
  );
}
