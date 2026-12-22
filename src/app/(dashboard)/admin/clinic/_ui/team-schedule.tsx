"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { BATCH_LABEL, dayShort } from "@/components/clinic/format";
import type { Res } from "@/components/clinic/result";
import { changeAsk, teamWord } from "@/components/clinic/round-format";
import type { ClinicBatch, ClinicDayDecisionBody, ClinicDayDecisionRoundFields, ClinicDayRequestQueue, ClinicDayRequestRoundFields, ClinicScheduleSync, ClinicTeamSchedule } from "@/lib/app-api/contract";
import { ListFinder } from "@/components/admin/list-finder";
import { matchesPerson } from "@/lib/admin/find";
import { cn } from "@/lib/utils";
import { Block, Empty, Notice, Rows, RowItem, Status, Tag, btn, control } from "../../_v2/kit";
import { Confirm } from "./round";
import { WEEKDAY_LONG, dayKeyLabel, scheduleSyncLine } from "./teams-logic";

const DAY_NOUN = { one: "day", many: "days" };

/* ------------------------------------------------- fixed day requests */

const TONE = { pending: "warn", approved: "ok", rejected: "alert", withdrawn: "quiet" } as const;
const STATUS_LABEL = { pending: "Waiting", approved: "Approved", rejected: "Not approved", withdrawn: "Withdrawn" } as const;
type Req = ClinicDayRequestQueue["requests"][number] & ClinicDayRequestRoundFields;
type Decide = (id: string, body: ClinicDayDecisionBody & ClinicDayDecisionRoundFields) => Promise<Res<unknown>>;
/** Live teams a "move me to the other time of day" request can go to. */
export type QueueTeam = { id: string; name: string; batch: ClinicBatch; size: number };

/** "No replacement" approve: the confirm's body. */
export function noReplacementLine(name: string, fromDate: string | null | undefined): string {
  return `${name} loses ${fromDate ? dayShort(fromDate) : "that date"} and gets no other day. ${name} is told.`;
}

/**
 * `label`: what the list is called (the OPD schedule page lists every kind of change request).
 * `notReady`: the line before the database update. `teams`: live teams for time of day changes.
 */
export function DayRequestQueue({
  data,
  decide,
  canWrite,
  label = "Same day every week requests",
  notReady = "Same day every week requests are not switched on yet. They start once the OPD teams database update is run.",
  teams = [],
}: {
  data: ClinicDayRequestQueue;
  decide: Decide;
  canWrite: boolean;
  label?: string;
  notReady?: string;
  teams?: readonly QueueTeam[];
}) {
  if (!data.ready) return <Notice>{notReady}</Notice>;
  if (!data.requests.length) return <Empty>Nothing here.</Empty>;
  return (
    <Rows label={label}>
      {data.requests.map((r) => (
        <RequestRow key={r.id} r={r} decide={decide} canWrite={canWrite} teams={teams} />
      ))}
    </Rows>
  );
}

/** What changing a decided request does, said before it is sent. */
export function changeLine(r: Pick<Req, "kind" | "status" | "fromDate" | "toBatch">, name: string): string {
  const to = r.status === "approved" ? "not approved" : "approved";
  if (r.kind === "date") return r.status === "approved" ? `${name} gets ${r.fromDate ? dayShort(r.fromDate) : "that date"} back and loses the date given instead, if it has not passed. ${name} is told.` : `${name} loses ${r.fromDate ? dayShort(r.fromDate) : "that date"} now. ${name} is told.`;
  if (r.kind === "batch") return r.status === "approved" ? `${name} moves back to the team they came from, from tomorrow. Days already gone or with cases logged stay. ${name} is told.` : `${name} moves to the ${r.toBatch ?? "other time of day"} from tomorrow. ${name} is told.`;
  return `It changes to ${to}. ${name} gets a notice with your note.`;
}

function RequestRow({ r, decide, canWrite, teams }: { r: Req; decide: Decide; canWrite: boolean; teams: readonly QueueTeam[] }) {
  const router = useRouter();
  const busy = React.useRef(false);
  const change = r.kind !== undefined && r.kind !== "weekday";
  const options = r.replacements ?? [];
  const toTeams = r.kind === "batch" ? [...teams].filter((t) => t.batch === r.toBatch).sort((a, b) => a.size - b.size) : [];
  const [pending, setPending] = React.useState<"approve" | "reject" | null>(null);
  const [note, setNote] = React.useState("");
  // The full slot (date|batch): a date has a morning and an evening session, so
  // the picker must remember which one the admin chose, not just the date.
  const [toKey, setToKey] = React.useState<string>(options[0] ? `${options[0].date}|${options[0].batch}` : "");
  const [toTeam, setToTeam] = React.useState<string>(toTeams[0]?.id ?? "");
  const [err, setErr] = React.useState<string | null>(null);
  const [asking, setAsking] = React.useState(false);
  // A decided request can be turned the other way (a note is needed; the student is told).
  const decided = r.status === "approved" || r.status === "rejected";
  const [changing, setChanging] = React.useState(false);
  const flip: "approve" | "reject" = r.status === "approved" ? "reject" : "approve";
  const picking = canWrite && (r.status === "pending" || (changing && flip === "approve"));
  const name = r.name ?? "Student";
  async function go(decision: "approve" | "reject", asChange = false) {
    if (busy.current) return;
    if (asChange && !note.trim()) return setErr("Write a short note for the student: why it changed.");
    busy.current = true;
    setPending(decision);
    setErr(null);
    const [toDate, toBatch] = toKey ? (toKey.split("|") as [string, string]) : ["", ""];
    const apply = decision === "approve" && r.kind === "date" ? { toDate: toDate || null, ...(toBatch ? { toBatch: toBatch as ClinicBatch } : {}) } : decision === "approve" && r.kind === "batch" && toTeam ? { toTeamId: toTeam } : undefined;
    const x = await decide(r.id, { decision, note: note.trim() || undefined, ...(asChange ? { change: true } : {}), ...(apply ? { apply } : {}) }).catch(() => ({ ok: false as const, error: "Could not reach the server. Check your internet, then try again." }));
    busy.current = false;
    setPending(null);
    if (!x.ok) setErr(x.error);
    else {
      setAsking(false);
      setChanging(false);
      setNote("");
      router.refresh();
    }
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
        <span className="font-semibold">{change ? changeAsk({ kind: r.kind as "date" | "batch" | "other", fromDate: r.fromDate ?? null, toBatch: r.toBatch ?? null }) : `Every ${WEEKDAY_LONG[r.weekday]}`}</span>
        <span className="text-muted-foreground">
          {r.batch ? `, ${BATCH_LABEL[r.batch].toLowerCase()}` : ""}
          {r.teamName ? `, ${change ? teamWord(r.teamName) : r.teamName}` : ""}
        </span>
      </p>
      {r.reason ? <p className="max-w-[65ch] type-small [overflow-wrap:anywhere]">{r.reason}</p> : null}
      {r.warning ? <Tag tone="warn" className="self-start">{r.warning}</Tag> : null}
      {r.decisionNote ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">Note: {r.decisionNote}</p> : null}
      {changing ? <p className="max-w-[65ch] type-small">{change ? changeLine(r, name) : `It changes to ${flip === "approve" ? "approved" : "not approved"}. ${name} is told and the schedule updates.`}</p> : null}
      {picking && r.kind === "date" ? (
        <fieldset className="flex min-w-0 flex-col gap-1">
          <legend className="type-small font-semibold">Give them instead</legend>
          {options.map((o) => {
            const key = `${o.date}|${o.batch}`;
            return (
              <label key={key} className="flex min-h-11 min-w-0 items-center gap-3 lg:min-h-9">
                <input type="radio" name={`to-${r.id}`} checked={toKey === key} onChange={() => setToKey(key)} className="size-5 shrink-0 accent-[var(--link)]" />
                <span className="type-small [overflow-wrap:anywhere]">
                  {dayShort(o.date)}, {o.batch}
                  {o.teamName ? `, ${teamWord(o.teamName)}` : ""}
                  <span className="text-muted-foreground">
                    , {o.freeSeats} free {o.freeSeats === 1 ? "seat" : "seats"}
                    {o.ticked ? ", a day they ticked" : ""}
                  </span>
                </span>
              </label>
            );
          })}
          <label className="flex min-h-11 items-center gap-3 lg:min-h-9">
            <input type="radio" name={`to-${r.id}`} checked={toKey === ""} onChange={() => setToKey("")} className="size-5 shrink-0 accent-[var(--link)]" />
            <span className="type-small">No replacement</span>
          </label>
        </fieldset>
      ) : null}
      {picking && r.kind === "batch" ? (
        toTeams.length ? (
          <label className="flex min-w-0 flex-col gap-1">
            <span className="type-small font-semibold">Move them to</span>
            <select value={toTeam} onChange={(e) => setToTeam(e.target.value)} className={cn(control, "md:w-72")}>
              {toTeams.map((t) => (
                <option key={t.id} value={t.id}>
                  {teamWord(t.name)} ({t.size})
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p className="type-small text-muted-foreground">The smallest {r.toBatch ?? "other"} team is picked.</p>
        )
      ) : null}
      {canWrite && r.status === "pending" ? (
        <div className="flex min-w-0 flex-col gap-2 md:flex-row md:items-center">
          <input aria-label={`Note for ${r.name ?? "this student"}`} placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} className={cn(control, "md:w-72")} />
          <div className="flex gap-2">
            <button type="button" disabled={pending !== null || asking} onClick={() => (r.kind === "date" && !toKey ? setAsking(true) : void go("approve"))} className={btn.ink}>
              {pending === "approve" ? "Approving" : "Approve"}
            </button>
            <button type="button" disabled={pending !== null} onClick={() => go("reject")} className={btn.danger}>
              {pending === "reject" ? "Saving" : change ? "Not approve" : "Reject"}
            </button>
          </div>
        </div>
      ) : null}
      {canWrite && decided && !changing ? (
        <div>
          <button type="button" onClick={() => setChanging(true)} className={btn.quiet}>
            Change to {flip === "approve" ? "approved" : "not approved"}
          </button>
        </div>
      ) : null}
      {canWrite && decided && changing ? (
        <div className="flex min-w-0 flex-col gap-2 md:flex-row md:items-center">
          <input aria-label={`Note for ${r.name ?? "this student"}: why it changed`} placeholder="Note to the student" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} className={cn(control, "md:w-72")} />
          <div className="flex gap-2">
            <button type="button" disabled={pending !== null} onClick={() => void go(flip, true)} className={flip === "approve" ? btn.ink : btn.danger}>
              {pending ? "Saving" : "Change it"}
            </button>
            <button type="button" disabled={pending !== null} onClick={() => { setChanging(false); setErr(null); }} className={btn.quiet}>
              Keep it
            </button>
          </div>
        </div>
      ) : null}
      {asking ? (
        <Confirm title="Approve with no replacement?" body={noReplacementLine(name, r.fromDate)} yes="Approve" pending={pending !== null} onBack={() => setAsking(false)} onYes={() => void go("approve")} />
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
  // Find a student: keep only the days that student comes on, with the name marked.
  const [who, setWho] = React.useState("");
  const slowWho = React.useDeferredValue(who);
  if (!data.ready) return <Notice>The team schedule is not switched on yet. It starts once the OPD teams database update is run.</Notice>;
  if (!data.teamsOn) return <Empty>No teams yet. Make teams first; the schedule then fills itself.</Empty>;

  async function run() {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setMsg(null);
    const r = await update({ cohortId: data.cohortId }).catch(() => ({ ok: false as const, error: "Could not reach the server. Check your internet, then try again." }));
    busy.current = false;
    setPending(false);
    if (!r.ok) setMsg({ tone: "alert", text: r.error });
    else {
      setMsg({ tone: "ok", text: scheduleSyncLine(r.data.sync) ?? "Up to date." });
      router.refresh();
    }
  }

  const waiting = data.pending.length + data.unplaced;
  const finding = slowWho.trim() !== "";
  const found = finding ? data.days.filter((d) => d.people.some((p) => matchesPerson({ name: p.name }, slowWho))) : data.days;
  const days = showAll || finding ? found : found.slice(0, 40);
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-5)]">
      <div className="flex min-w-0 flex-col gap-2">
        <p className="type-small text-muted-foreground">
          Changes to teams and approved requests update the schedule by themselves. Days until {dayKeyLabel(data.freezeUntil)} stay as they are.
        </p>
        {waiting ? (
          <Notice>
            {data.pending.length ? `${data.pending.length} ${data.pending.length === 1 ? "student's" : "students'"} days would change. ` : ""}
            {data.unplaced ? `${data.unplaced} new ${data.unplaced === 1 ? "student goes" : "students go"} into a new team.` : ""}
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

      <Block title="By day" count={finding ? undefined : data.days.length}>
        <ListFinder label="Find a student" query={who} onQuery={setWho} shown={found.length} total={data.days.length} noun={DAY_NOUN} narrowed={finding} onClear={() => setWho("")} sticky note={finding && found.length ? "Only the days this student comes on" : undefined} />
        {finding && !found.length ? (
          <Empty>
            No student with that name is on the schedule.{" "}
            <button type="button" onClick={() => setWho("")} className="font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:underline">
              Show every day
            </button>
          </Empty>
        ) : null}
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
                    {d.people.map((p, i) => {
                      const words = p.extra ? `${p.name ?? "Student"} (extra${p.teamName ? `, ${p.teamName}` : ""})` : p.name ?? "Student";
                      const hit = finding && matchesPerson({ name: p.name }, slowWho);
                      return (
                        <React.Fragment key={p.userId}>
                          {i ? ", " : ""}
                          {hit ? <mark className="rounded bg-[color-mix(in_oklab,var(--link)_14%,transparent)] px-0.5 font-semibold text-foreground">{words}</mark> : words}
                        </React.Fragment>
                      );
                    })}
                  </p>
                ) : null}
              </RowItem>
            );
          })}
        </Rows>
        {!showAll && !finding && data.days.length > days.length ? (
          <button type="button" className={cn(btn.quiet, "self-start")} onClick={() => setShowAll(true)}>
            Show all {data.days.length} days
          </button>
        ) : null}
      </Block>
    </div>
  );
}
