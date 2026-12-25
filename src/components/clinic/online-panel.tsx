"use client";

import * as React from "react";

import { textButton } from "@/components/ds/parts";
import type { ClinicOnlineRequest, ClinicOnlineRequestBody, ClinicOnlineRequestResult, ClinicOnlineStatus } from "@/lib/clinic/types";
import { cn } from "@/lib/utils";
import { dayShort, timeRange, type StatusTone } from "./format";
import type { Res } from "./result";
import { StatusText } from "./sessions";

/**
 * Online attendance: a student who cannot come to an in-person class watches
 * the recording and asks to be marked present online. Asking is one of the
 * answers to "What do you need?" (LeaveAsk); this is the row it becomes in
 * "My requests".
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
