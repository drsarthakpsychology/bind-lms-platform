"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { PersonPhoto } from "@/components/person/person-photo";
import { fieldClass, labelClass, primaryButton, quietButton, textButton } from "@/components/ds/parts";
import type { ClinicDayRequestBody, ClinicMyTeam, ClinicMyTeamRoundFields } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { WEEKDAYS } from "./format";
import type { Res } from "./result";
import { StatusText } from "./sessions";

/**
 * My team (name, lead, teammates) and my fixed day request: ask to always
 * come on one weekday, see whether it is approved, withdraw it. Shows nothing
 * before OPD teams are switched on.
 */

export type TeamActions = {
  ask: (body: ClinicDayRequestBody) => Promise<Res<unknown>>;
  withdraw: (id: string) => Promise<Res<unknown>>;
};

const REQ: Record<NonNullable<ClinicMyTeam["request"]>["status"], { text: string; tone: "ok" | "warn" | "alert" | "quiet" }> = {
  pending: { text: "Waiting", tone: "warn" },
  approved: { text: "Approved", tone: "ok" },
  rejected: { text: "Not approved", tone: "alert" },
  withdrawn: { text: "Withdrawn", tone: "quiet" },
};

/** `askHere` false: the ask lives in the OPD form (step 3); the request, its status and Withdraw still show here. */
export function TeamPanel({ data, actions, askHere = true }: { data: ClinicMyTeam & ClinicMyTeamRoundFields; actions: TeamActions; askHere?: boolean }) {
  if (!data.ready) return null;
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      <MyTeam data={data} />
      {data.batch && data.mode !== "round" && (askHere || data.request) ? <FixedDay data={data} actions={actions} askHere={askHere} /> : null}
    </div>
  );
}

function MyTeam({ data }: { data: ClinicMyTeam }) {
  const t = data.team;
  return (
    <section aria-labelledby="opd-team" className="flex min-w-0 flex-col gap-2">
      <h2 id="opd-team" className="type-h3">
        My team
      </h2>
      {t ? (
        <>
          <p className="type-body">
            <span className="font-semibold">{t.name}</span>
            {t.lead ? <span className="text-muted-foreground">. Lead: {t.lead.name ?? "not set"}</span> : null}
          </p>
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {t.members.map((m) => (
              <li key={m.userId} className="flex min-h-11 min-w-0 items-center justify-between gap-4 py-2">
                <span className="flex min-w-0 items-center gap-3 type-body [overflow-wrap:anywhere]">
                  <PersonPhoto id={m.userId} name={m.name ?? "Student"} />
                  <span className="min-w-0">{m.name ?? "Student"}</span>
                </span>
                {m.lead ? <span className="type-small text-muted-foreground">Lead</span> : null}
              </li>
            ))}
          </ul>
          <Link href="/team" className={cn(textButton, "self-start")}>
            Call or message my team
          </Link>
        </>
      ) : (
        <p className="border-y border-[var(--ds-hairline)] py-6 type-small text-muted-foreground">{data.batch ? "You are not in a team yet." : "Pick morning or evening first."}</p>
      )}
    </section>
  );
}

function FixedDay({ data, actions, askHere }: { data: ClinicMyTeam; actions: TeamActions; askHere: boolean }) {
  const router = useRouter();
  const busy = React.useRef(false);
  const [open, setOpen] = React.useState(false);
  const [day, setDay] = React.useState<number | null>(null);
  const [reason, setReason] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const r = data.request;

  async function go(fn: () => Promise<Res<unknown>>) {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setErr(null);
    const x = await fn().catch(() => ({ ok: false as const, error: "Could not reach the server." }));
    busy.current = false;
    setPending(false);
    if (!x.ok) setErr(x.error);
    else {
      setOpen(false);
      setReason("");
      setDay(null);
      router.refresh();
    }
  }

  return (
    <section aria-labelledby="opd-fixed" className="flex min-w-0 flex-col gap-3">
      <h2 id="opd-fixed" className="type-h3">
        Same day every week
      </h2>
      {r ? (
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="type-body font-semibold">Every {WEEKDAYS[r.weekday]}</span>
            <StatusText tone={REQ[r.status].tone}>{REQ[r.status].text}</StatusText>
          </div>
          {r.reason ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{r.reason}</p> : null}
          {r.decisionNote ? <p className="type-small [overflow-wrap:anywhere]">Note: {r.decisionNote}</p> : null}
          {r.status === "pending" || r.status === "approved" ? (
            <button type="button" disabled={pending} className={cn(textButton, "self-start")} onClick={() => go(() => actions.withdraw(r.id))}>
              {pending ? "Withdrawing" : "Withdraw"}
            </button>
          ) : null}
        </div>
      ) : null}
      {askHere && data.canRequest && !open ? (
        <button type="button" className={cn(quietButton, "sm:self-start")} onClick={() => setOpen(true)}>
          Ask to come on the same day every week
        </button>
      ) : null}
      {askHere && data.canRequest && open ? (
        <form
          className="flex min-w-0 flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (day === null) return;
            void go(() => actions.ask({ weekday: day, reason: reason.trim() }));
          }}
        >
          <span id="fixed-day" className={labelClass}>
            Day
          </span>
          <div role="radiogroup" aria-labelledby="fixed-day" className="grid min-w-0 grid-cols-3 gap-2 sm:grid-cols-6">
            {[1, 2, 3, 4, 5, 6].map((d) => (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={day === d}
                onClick={() => setDay(d)}
                className={cn(
                  "ds-press inline-flex min-h-11 items-center justify-center rounded-[var(--ds-radius)] border-[1.5px] px-2 type-small font-semibold outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                  day === d ? "border-foreground bg-foreground text-background" : "border-[var(--ds-card-line)] hover:border-foreground",
                )}
              >
                {WEEKDAYS[d]!.slice(0, 3)}
              </button>
            ))}
          </div>
          <label className="flex min-w-0 flex-col gap-1.5">
            <span className={labelClass}>Why</span>
            <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} required minLength={2} className={fieldClass} />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={pending || day === null || reason.trim().length < 2} className={primaryButton}>
              {pending ? "Sending" : "Send request"}
            </button>
            <button type="button" onClick={() => setOpen(false)} className={quietButton}>
              Cancel
            </button>
          </div>
        </form>
      ) : null}
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
    </section>
  );
}
