"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { BATCH_LABEL } from "@/components/clinic/format";
import type { Res } from "@/components/clinic/result";
import type { ClinicBatch, ClinicBatchTimes, ClinicBuildTeamsBody, ClinicTeam, ClinicTeamEditBody, ClinicTeamsResult, ClinicTeamsView, ClinicTimesBody } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { Block, Empty, Field, More, Notice, Rows, RowItem, Tag, btn, control } from "../../_v2/kit";
import { WEEKDAY_SHORT, clock12, scheduleSyncLine } from "./teams-logic";

/**
 * OPD teams (admin): the times of morning and evening, picking leads and
 * making teams per time of day, and each team with its lead and members
 * (move a student, change the lead, rename). Every change updates the
 * schedule by itself.
 */

export type TeamsActions = {
  make: (body: ClinicBuildTeamsBody) => Promise<Res<ClinicTeamsResult>>;
  change: (body: ClinicTeamEditBody) => Promise<Res<ClinicTeamsResult>>;
  saveTimes: (body: ClinicTimesBody) => Promise<Res<ClinicBatchTimes>>;
};

/** One action at a time: pending at once, a second tap ignored, the answer shown. */
function useAct() {
  const router = useRouter();
  const busy = React.useRef(false);
  const [pending, setPending] = React.useState<string | null>(null);
  const [msg, setMsg] = React.useState<{ tone: "ok" | "alert"; text: string } | null>(null);
  async function act<T>(key: string, fn: () => Promise<Res<T>>, ok?: (data: T) => string | null) {
    if (busy.current) return;
    busy.current = true;
    setPending(key);
    setMsg(null);
    const r = await fn().catch(() => ({ ok: false as const, error: "Could not reach the server." }));
    busy.current = false;
    setPending(null);
    if (!r.ok) setMsg({ tone: "alert", text: r.error });
    else {
      const line = ok?.(r.data) ?? null;
      if (line) setMsg({ tone: "ok", text: line });
      router.refresh();
    }
  }
  return { pending, msg, act };
}

function Msg({ msg }: { msg: { tone: "ok" | "alert"; text: string } | null }) {
  if (!msg) return null;
  return (
    <p role={msg.tone === "alert" ? "alert" : "status"} className={cn("type-small [overflow-wrap:anywhere]", msg.tone === "alert" ? "text-status-alert-fg" : "text-muted-foreground")}>
      {msg.text}
    </p>
  );
}

export function TeamsAdmin({ data, actions, canWrite }: { data: ClinicTeamsView; actions: TeamsActions; canWrite: boolean }) {
  if (!data.ready) return <Notice>OPD teams are not switched on yet. They start once the OPD teams database update is run.</Notice>;
  const noBatch = data.students.filter((s) => !s.batch);
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-6)]">
      {(["morning", "evening"] as const).map((b) => (
        <BatchTeams key={b} batch={b} data={data} actions={actions} canWrite={canWrite} />
      ))}
      {noBatch.length ? (
        <Block title="No time of day yet" count={noBatch.length}>
          <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{noBatch.map((s) => s.name ?? "Student").join(", ")}</p>
        </Block>
      ) : null}
      <More summary="Morning and evening times">
        <TimesForm cohortId={data.cohortId} times={data.times} save={actions.saveTimes} canWrite={canWrite} />
      </More>
    </div>
  );
}

function BatchTeams({ batch, data, actions, canWrite }: { batch: ClinicBatch; data: ClinicTeamsView; actions: TeamsActions; canWrite: boolean }) {
  const teams = data.teams.filter((t) => t.batch === batch);
  const waiting = data.waiting.find((w) => w.batch === batch);
  const t = data.times[batch];
  return (
    <Block title={`${BATCH_LABEL[batch]}, ${clock12(t.start)} to ${clock12(t.end)}`} count={teams.length ? `${teams.length} ${teams.length === 1 ? "team" : "teams"}` : undefined}>
      {waiting && waiting.count > 0 && canWrite ? <LeadPicker batch={batch} data={data} make={actions.make} /> : null}
      {waiting && waiting.count > 0 && !canWrite ? <p className="type-small text-muted-foreground">{waiting.count} not in a team yet.</p> : null}
      {teams.length ? (
        <Rows label={`${BATCH_LABEL[batch]} teams`}>
          {teams.map((team) => (
            <TeamRow key={team.id} team={team} teams={data.teams} cohortId={data.cohortId} change={actions.change} canWrite={canWrite} />
          ))}
        </Rows>
      ) : waiting && waiting.count === 0 ? (
        <Empty>No {batch} students yet.</Empty>
      ) : null}
    </Block>
  );
}

function LeadPicker({ batch, data, make }: { batch: ClinicBatch; data: ClinicTeamsView; make: TeamsActions["make"] }) {
  const w = data.waiting.find((x) => x.batch === batch)!;
  const free = data.students.filter((s) => s.batch === batch && !s.teamId);
  const [leads, setLeads] = React.useState<string[]>([]);
  const { pending, msg, act } = useAct();
  const perTeam = leads.length ? Math.ceil(free.length / leads.length) : 0;
  const tooMany = leads.length > 0 && perTeam > data.rule.max;
  const line = w.hasTeams
    ? `${free.length} new ${free.length === 1 ? "student" : "students"}. They go into a new team. Pick a lead if you like.`
    : `${free.length} students. Tick about ${w.suggestedLeads} ${w.suggestedLeads === 1 ? "lead" : "leads"} (at least ${w.leadsNeeded}). Each lead gets a team of ${data.rule.min} to ${data.rule.max}.`;
  return (
    <div className="flex min-w-0 flex-col gap-3 border-y border-[var(--ds-hairline)] py-3">
      <p className="type-small">{line}</p>
      <fieldset className="min-w-0">
        <legend className="sr-only">Pick leads</legend>
        <ul className="grid min-w-0 grid-cols-1 gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
          {free.map((s) => (
            <li key={s.userId} className="min-w-0">
              <label className="flex min-h-11 min-w-0 cursor-pointer items-center gap-3 lg:min-h-9">
                <input
                  type="checkbox"
                  checked={leads.includes(s.userId)}
                  onChange={(e) => setLeads((l) => (e.target.checked ? [...l, s.userId] : l.filter((x) => x !== s.userId)))}
                  className="size-5 shrink-0 accent-[var(--link)]"
                />
                <span className="min-w-0 type-small [overflow-wrap:anywhere]">
                  {s.name ?? "Student"}
                  {s.roll ? <span className="ml-2 text-muted-foreground">{s.roll}</span> : null}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={pending !== null || (!w.hasTeams && leads.length === 0) || tooMany}
          className={btn.primary}
          onClick={() => act("make", () => make({ cohortId: data.cohortId, batch, leadIds: leads }), (d) => scheduleSyncLine(d.sync))}
        >
          {pending ? "Making teams" : leads.length ? `Make ${leads.length} ${leads.length === 1 ? "team" : "teams"}` : "Make a new team"}
        </button>
        {leads.length ? (
          <span className={cn("type-small type-num", tooMany ? "text-status-alert-fg" : "text-muted-foreground")}>
            {tooMany ? `Too many in each team. Pick ${w.leadsNeeded - leads.length} more.` : `About ${perTeam} in each team.`}
          </span>
        ) : null}
      </div>
      <Msg msg={msg} />
    </div>
  );
}

function TeamRow({ team, teams, cohortId, change, canWrite }: { team: ClinicTeam; teams: readonly ClinicTeam[]; cohortId: string; change: TeamsActions["change"]; canWrite: boolean }) {
  const [renaming, setRenaming] = React.useState(false);
  const [name, setName] = React.useState(team.name);
  const { pending, msg, act } = useAct();
  const others = teams.filter((t) => t.id !== team.id);
  return (
    <RowItem>
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        {renaming ? (
          <form
            className="flex min-w-0 flex-wrap items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void act("rename", () => change({ cohortId, action: "rename", teamId: team.id, name }), () => {
                setRenaming(false);
                return null;
              });
            }}
          >
            <input aria-label="Team name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className={cn(control, "w-56")} />
            <button type="submit" disabled={pending !== null || !name.trim()} className={btn.ink}>
              {pending === "rename" ? "Saving" : "Save"}
            </button>
            <button type="button" className={btn.ghost} onClick={() => { setRenaming(false); setName(team.name); }}>
              Cancel
            </button>
          </form>
        ) : (
          <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
            <span className="type-body font-semibold [overflow-wrap:anywhere]">{team.name}</span>
            <span className="type-small text-muted-foreground type-num">
              {team.members.length} {team.members.length === 1 ? "student" : "students"}, {team.days} OPD {team.days === 1 ? "day" : "days"} ahead
            </span>
          </span>
        )}
        <span className="flex flex-wrap items-center gap-2">
          {!team.leadId ? <Tag tone="warn">Pick a lead</Tag> : null}
          {team.small ? <Tag>Small</Tag> : null}
          {team.big ? <Tag tone="warn">Over 7</Tag> : null}
          {canWrite && !renaming ? (
            <button type="button" className={btn.ghost} onClick={() => setRenaming(true)}>
              Rename
            </button>
          ) : null}
        </span>
      </div>
      <ul className="flex min-w-0 flex-col">
        {team.members.map((m) => (
          <li key={m.userId} className="flex min-h-11 min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 lg:min-h-9">
            <span className="min-w-0 type-small [overflow-wrap:anywhere]">
              <span className={m.lead ? "font-semibold" : undefined}>{m.name ?? "Student"}</span>
              {m.lead ? <span className="ml-2 text-muted-foreground">Lead</span> : null}
              {m.fixedWeekday !== null ? <span className="ml-2 text-muted-foreground">Comes on {WEEKDAY_SHORT[m.fixedWeekday]}</span> : null}
            </span>
            {canWrite ? (
              <span className="flex flex-wrap items-center gap-2">
                {!m.lead ? (
                  <button type="button" disabled={pending !== null} className={btn.ghost} onClick={() => act(`lead-${m.userId}`, () => change({ cohortId, action: "lead", teamId: team.id, userId: m.userId }))}>
                    {pending === `lead-${m.userId}` ? "Saving" : "Make lead"}
                  </button>
                ) : null}
                {others.length ? (
                  <select
                    aria-label={`Move ${m.name ?? "student"} to`}
                    value=""
                    disabled={pending !== null}
                    className={cn(control, "w-44")}
                    onChange={(e) => {
                      const to = e.target.value;
                      if (to) void act(`move-${m.userId}`, () => change({ cohortId, action: "move", teamId: to, userId: m.userId }), (d) => scheduleSyncLine(d.sync));
                    }}
                  >
                    <option value="">{pending === `move-${m.userId}` ? "Moving" : "Move to"}</option>
                    {others.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({BATCH_LABEL[t.batch].toLowerCase()})
                      </option>
                    ))}
                  </select>
                ) : null}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
      <Msg msg={msg} />
    </RowItem>
  );
}

function TimesForm({ cohortId, times, save, canWrite }: { cohortId: string; times: ClinicBatchTimes; save: TeamsActions["saveTimes"]; canWrite: boolean }) {
  const [t, setT] = React.useState(times);
  const { pending, msg, act } = useAct();
  const set = (b: ClinicBatch, k: "start" | "end", v: string) => setT((x) => ({ ...x, [b]: { ...x[b], [k]: v } }));
  return (
    <form
      className="flex min-w-0 flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        void act("times", () => save({ cohortId, times: t }), () => "Saved.");
      }}
    >
      <div className="grid min-w-0 grid-cols-2 gap-3 md:grid-cols-4">
        {(["morning", "evening"] as const).flatMap((b) =>
          (["start", "end"] as const).map((k) => (
            <Field key={`${b}-${k}`} label={`${BATCH_LABEL[b]} ${k === "start" ? "from" : "to"}`}>
              <input type="time" value={t[b][k]} disabled={!canWrite} onChange={(e) => set(b, k, e.target.value)} className={control} />
            </Field>
          )),
        )}
      </div>
      {canWrite ? (
        <button type="submit" disabled={pending !== null} className={cn(btn.ink, "self-start")}>
          {pending ? "Saving" : "Save times"}
        </button>
      ) : null}
      <Msg msg={msg} />
    </form>
  );
}
