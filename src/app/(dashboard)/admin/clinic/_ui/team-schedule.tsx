"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { BATCH_LABEL } from "@/components/clinic/format";
import type { Res } from "@/components/clinic/result";
import type { ClinicDayDecisionBody, ClinicDayRequestQueue, ClinicScheduleSync, ClinicTeamSchedule } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { Block, Empty, Notice, Rows, RowItem, Status, Tag, btn, control } from "../../_v2/kit";
import { WEEKDAY_LONG, dayKeyLabel, scheduleSyncLine } from "./teams-logic";

/* ------------------------------------------------- fixed day requests */

const TONE = { pending: "warn", approved: "ok", rejected: "alert", withdrawn: "quiet" } as const;
const STATUS_LABEL = { pending: "Waiting", approved: "Approved", rejected: "Not approved", withdrawn: "Withdrawn" } as const;
type Req = ClinicDayRequestQueue["requests"][number];

export function DayRequestQueue({ data, decide, canWrite }: { data: ClinicDayRequestQueue; decide: (id: string, body: ClinicDayDecisionBody) => Promise<Res<unknown>>; canWrite: boolean }) {
  if (!data.ready) return <Notice>Same day every week requests are not switched on yet. They start once the OPD teams database update is run.</Notice>;
  if (!data.requests.length) return <Empty>Nothing here.</Empty>;
  return (
    <Rows label="Same day every week requests">
      {data.requests.map((r) => (
        <RequestRow key={r.id} r={r} decide={decide} canWrite={canWrite} />
      ))}
    </Rows>
  );
}

function RequestRow({ r, decide, canWrite }: { r: Req; decide: (id: string, body: ClinicDayDecisionBody) => Promise<Res<unknown>>; canWrite: boolean }) {
  const router = useRouter();
  const busy = React.useRef(false);
  const [pending, setPending] = React.useState<"approve" | "reject" | null>(null);
  const [note, setNote] = React.useState("");
  const [err, setErr] = React.useState<string | null>(null);
  async function go(decision: "approve" | "reject") {
    if (busy.current) return;
    busy.current = true;
    setPending(decision);
    setErr(null);
    const x = await decide(r.id, { decision, note: note.trim() || undefined }).catch(() => ({ ok: false as const, error: "Could not reach the server." }));
    busy.current = false;
    setPending(null);
    if (!x.ok) setErr(x.error);
    else router.refresh();
  }
  return (
    <RowItem>
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="min-w-0">
          <span className="type-body font-semibold [overflow-wrap:anywhere]">{r.name ?? "Student"}</span>
          {r.roll ? <span className="ml-2 type-small text-muted-foreground">{r.roll}</span> : null}
        </span>
        <Status tone={TONE[r.status]}>{STATUS_LABEL[r.status]}</Status>
      </div>
      <p className="type-small">
        <span className="font-semibold">Every {WEEKDAY_LONG[r.weekday]}</span>
        <span className="text-muted-foreground">
          {r.batch ? `, ${BATCH_LABEL[r.batch].toLowerCase()}` : ""}
          {r.teamName ? `, ${r.teamName}` : ""}
        </span>
      </p>
      {r.reason ? <p className="max-w-[65ch] type-small [overflow-wrap:anywhere]">{r.reason}</p> : null}
      {r.warning ? <Tag tone="warn" className="self-start">{r.warning}</Tag> : null}
      {r.decisionNote ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">Note: {r.decisionNote}</p> : null}
      {canWrite && r.status === "pending" ? (
        <div className="flex min-w-0 flex-col gap-2 md:flex-row md:items-center">
          <input aria-label={`Note for ${r.name ?? "this student"}`} placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} className={cn(control, "md:w-72")} />
          <div className="flex gap-2">
            <button type="button" disabled={pending !== null} onClick={() => go("approve")} className={btn.ink}>
              {pending === "approve" ? "Approving" : "Approve"}
            </button>
            <button type="button" disabled={pending !== null} onClick={() => go("reject")} className={btn.danger}>
              {pending === "reject" ? "Saving" : "Reject"}
            </button>
          </div>
        </div>
      ) : null}
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
    </RowItem>
  );
}

/* ----------------------------------------------------------- schedule */

export function TeamScheduleView({ data, update, canWrite }: { data: ClinicTeamSchedule; update: (body: { cohortId: string }) => Promise<Res<{ sync: ClinicScheduleSync }>>; canWrite: boolean }) {
  const router = useRouter();
  const busy = React.useRef(false);
  const [pending, setPending] = React.useState(false);
  const [msg, setMsg] = React.useState<{ tone: "ok" | "alert"; text: string } | null>(null);
  const [showAll, setShowAll] = React.useState(false);
  if (!data.ready) return <Notice>The team schedule is not switched on yet. It starts once the OPD teams database update is run.</Notice>;
  if (!data.teamsOn) return <Empty>No teams yet. Make teams first; the schedule then fills itself.</Empty>;

  async function run() {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setMsg(null);
    const r = await update({ cohortId: data.cohortId }).catch(() => ({ ok: false as const, error: "Could not reach the server." }));
    busy.current = false;
    setPending(false);
    if (!r.ok) setMsg({ tone: "alert", text: r.error });
    else {
      setMsg({ tone: "ok", text: scheduleSyncLine(r.data.sync) ?? "Up to date." });
      router.refresh();
    }
  }

  const waiting = data.pending.length + data.unplaced;
  const days = showAll ? data.days : data.days.slice(0, 40);
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-5)]">
      <div className="flex min-w-0 flex-col gap-2">
        <p className="type-small text-muted-foreground">
          Changes to teams and approved requests update the schedule by themselves. Days until {dayKeyLabel(data.freezeUntil)} stay as they are.
        </p>
        {waiting ? (
          <Notice>
            {data.pending.length ? `${data.pending.length} ${data.pending.length === 1 ? "student's" : "students'"} days would change. ` : ""}
            {data.unplaced ? `${data.unplaced} new ${data.unplaced === 1 ? "student goes" : "students go"} into a new team. ` : ""}
            Tap Update schedule to apply.
          </Notice>
        ) : (
          <p className="type-small font-semibold">The schedule is up to date.</p>
        )}
        {canWrite ? (
          <button type="button" disabled={pending} onClick={run} className={cn(waiting ? btn.primary : btn.quiet, "self-start")}>
            {pending ? "Updating" : "Update schedule"}
          </button>
        ) : null}
        {msg ? (
          <p role={msg.tone === "alert" ? "alert" : "status"} className={cn("type-small", msg.tone === "alert" ? "text-status-alert-fg" : "text-muted-foreground")}>
            {msg.text}
          </p>
        ) : null}
      </div>

      {data.pending.length ? (
        <Block title="What would change" count={data.pending.length}>
          <Rows label="Changes">
            {data.pending.map((c) => (
              <RowItem key={c.userId}>
                <span className="type-small font-semibold [overflow-wrap:anywhere]">{c.name ?? "Student"}</span>
                {c.added.length ? <span className="type-small [overflow-wrap:anywhere]">Gets: {c.added.map(dayKeyLabel).join("; ")}</span> : null}
                {c.removed.length ? <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">Loses: {c.removed.map(dayKeyLabel).join("; ")}</span> : null}
              </RowItem>
            ))}
          </Rows>
        </Block>
      ) : null}

      {data.overflow.length ? (
        <Notice>
          More people than seats on {data.overflow.length} {data.overflow.length === 1 ? "day" : "days"}: {data.overflow.slice(0, 6).map((o) => `${dayKeyLabel(`${o.date}|${o.batch}`)} (${o.people} for ${o.seats})`).join("; ")}
          {data.overflow.length > 6 ? "; and more" : ""}. Add seats in OPD settings or move someone.
        </Notice>
      ) : null}
      {data.short.length ? (
        <Notice>
          Fewer days than their team (not enough of their weekday): {data.short.map((s) => `${s.name ?? "Student"} (${s.missing} fewer)`).join(", ")}.
        </Notice>
      ) : null}

      <Block title="By day" count={data.days.length}>
        <Rows label="OPD days">
          {days.map((d) => {
            const over = d.people.length > d.seats;
            return (
              <RowItem key={`${d.date}|${d.batch}`}>
                <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <span className="type-small font-semibold">{dayKeyLabel(`${d.date}|${d.batch}`)}</span>
                  <span className="flex flex-wrap items-center gap-2">
                    {d.team ? <Tag>{d.team.name}</Tag> : <Tag tone="warn">No team</Tag>}
                    <span className={cn("type-small type-num", over ? "text-status-alert-fg" : "text-muted-foreground")}>
                      {d.people.length} of {d.seats} seats
                    </span>
                    {d.frozen ? <span className="type-caption text-muted-foreground">Fixed</span> : null}
                  </span>
                </div>
                {d.people.length ? (
                  <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">
                    {d.people.map((p) => (p.extra ? `${p.name ?? "Student"} (extra${p.teamName ? `, ${p.teamName}` : ""})` : p.name ?? "Student")).join(", ")}
                  </p>
                ) : null}
              </RowItem>
            );
          })}
        </Rows>
        {!showAll && data.days.length > days.length ? (
          <button type="button" className={cn(btn.quiet, "self-start")} onClick={() => setShowAll(true)}>
            Show all {data.days.length} days
          </button>
        ) : null}
      </Block>
    </div>
  );
}
