"use client";

import { hoursWords } from "@/lib/times";
import * as React from "react";
import { useRouter } from "next/navigation";

import { ListFinder, useListFind } from "@/components/admin/list-finder";
import { StudentLink } from "@/components/admin/student-link";
import { BATCH_LABEL } from "@/components/clinic/format";
import { byName, type FindChip } from "@/lib/admin/find";
import type { Res } from "@/components/clinic/result";
import type { ClinicBatch, ClinicBatchTimes, ClinicBuildTeamsBody, ClinicTeam, ClinicTeamEditBody, ClinicTeamStudent, ClinicTeamsResult, ClinicTeamsView, ClinicTimesBody } from "@/lib/app-api/contract";
import type { TeamMessageBody, TeamMessageResult } from "@/lib/clinic/teams";
import { cn } from "@/lib/utils";
import { Block, Empty, Field, More, Notice, Rows, RowItem, Tag, btn, control } from "../../_v2/kit";
import { MoreMenu } from "../../_v2/more-menu";
import { NotDoingOpd, type AddToOpd } from "./not-doing-opd";
import { WEEKDAY_SHORT, clock12, messageLine, scheduleSyncLine } from "./teams-logic";

/**
 * OPD teams (admin): the times of morning and evening, picking leads and
 * making teams per time of day, and each team with its lead and members
 * (move a student after a confirm, take a student out, change the lead,
 * rename, delete an empty team). Every change updates the schedule by itself.
 */

export type TeamsActions = {
  make: (body: ClinicBuildTeamsBody) => Promise<Res<ClinicTeamsResult>>;
  change: (body: ClinicTeamEditBody) => Promise<Res<ClinicTeamsResult>>;
  saveTimes: (body: ClinicTimesBody) => Promise<Res<ClinicBatchTimes>>;
  message: (body: TeamMessageBody) => Promise<Res<TeamMessageResult>>;
  /** Puts a student on the OPD list (absent: no button). */
  addToOpd?: AddToOpd;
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
    const r = await fn().catch(() => ({ ok: false as const, error: "Could not reach the server. Check your internet, then try again." }));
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

/** `?show=` values: morning, evening, free, nobatch. */
export const TEAM_CHIPS: FindChip<ClinicTeamStudent>[] = [
  { id: "all", label: "Everyone" },
  { id: "morning", label: "Morning", test: (s) => s.batch === "morning" },
  { id: "evening", label: "Evening", test: (s) => s.batch === "evening" },
  { id: "free", label: "Not in a team", test: (s) => Boolean(s.batch) && !s.teamId },
  { id: "nobatch", label: "No time of day", test: (s) => !s.batch },
];
const person = (s: ClinicTeamStudent) => ({ name: s.name, roll: s.roll });
const NO_STUDENTS: ClinicTeamStudent[] = [];

export function TeamsAdmin({ data, actions, canWrite, find: findFirst }: { data: ClinicTeamsView; actions: TeamsActions; canWrite: boolean; /** The search and chip the address held. */ find?: { query?: string | null; chip?: string | null } }) {
  const students = data.ready ? data.students : NO_STUDENTS;
  const sorted = React.useMemo(() => [...students].sort(byName), [students]);
  const unplaced = React.useMemo(() => sorted.filter((s) => !s.teamId), [sorted]);
  const find = useListFind({ items: sorted, person, chips: TEAM_CHIPS, defaultChip: "all", initial: findFirst });
  if (!data.ready) return <Notice>OPD teams are not switched on yet. They start once the OPD teams database update is run.</Notice>;
  // While the finder narrows the list, only the teams of the students found are shown, with those students marked.
  const hit = find.narrowed ? new Set(find.rows.map((s) => s.userId)) : null;
  const noBatch = data.students.filter((s) => !s.batch && (!hit || hit.has(s.userId)));
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-6)]">
      {data.students.length > 0 ? <ListFinder {...find.bar} label="Find a student" sticky /> : null}
      {hit && !hit.size ? (
        <Empty>
          No student matches.{" "}
          <button type="button" onClick={find.clear} className="font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:underline">
            Show everyone
          </button>
        </Empty>
      ) : null}
      {(["morning", "evening"] as const).map((b) => (
        <BatchTeams key={b} batch={b} data={data} actions={actions} canWrite={canWrite} hit={hit} unplaced={unplaced} />
      ))}
      {noBatch.length ? (
        <Block title="No time of day yet" count={noBatch.length}>
          <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{noBatch.map((s) => s.name ?? "Student").join(", ")}</p>
        </Block>
      ) : null}
      {hit ? null : <NotDoingOpd cohortId={data.cohortId} people={[...(data.notDoing ?? [])].sort(byName)} add={actions.addToOpd} />}
      {hit ? null : (
        <More summary="Morning and evening times">
          <TimesForm cohortId={data.cohortId} times={data.times} save={actions.saveTimes} canWrite={canWrite} />
        </More>
      )}
    </div>
  );
}

function BatchTeams({ batch, data, actions, canWrite, hit, unplaced }: { batch: ClinicBatch; data: ClinicTeamsView; actions: TeamsActions; canWrite: boolean; /** The students the finder found (null: no filter). */ hit: Set<string> | null; unplaced: readonly ClinicTeamStudent[] }) {
  const every = data.teams.filter((t) => t.batch === batch);
  const teams = hit ? every.filter((t) => t.members.some((m) => hit.has(m.userId))) : every;
  const waiting = data.waiting.find((w) => w.batch === batch);
  const t = data.times[batch];
  if (hit) {
    // Found students who are not in a team yet: named, so the admin knows where they are.
    const free = data.students.filter((s) => s.batch === batch && !s.teamId && hit.has(s.userId));
    if (!teams.length && !free.length) return null;
    return (
      <Block title={`${BATCH_LABEL[batch]}, ${hoursWords(t.start, t.end)}`} count={teams.length ? `${teams.length} of ${every.length} ${every.length === 1 ? "team" : "teams"}` : undefined}>
        {free.length ? <p className="type-small [overflow-wrap:anywhere]">Not in a team yet: {free.map((s) => s.name ?? "Student").join(", ")}.</p> : null}
        {teams.length ? (
          <Rows label={`${BATCH_LABEL[batch]} teams`}>
            {teams.map((team) => (
              <TeamRow key={team.id} team={team} teams={data.teams} times={data.times} cohortId={data.cohortId} change={actions.change} message={actions.message} canWrite={canWrite} hit={hit} unplaced={unplaced} />
            ))}
          </Rows>
        ) : null}
      </Block>
    );
  }
  return (
    <Block title={`${BATCH_LABEL[batch]}, ${hoursWords(t.start, t.end)}`} count={teams.length ? `${teams.length} ${teams.length === 1 ? "team" : "teams"}` : undefined}>
      {waiting && waiting.count > 0 && canWrite ? <LeadPicker batch={batch} data={data} make={actions.make} /> : null}
      {waiting && waiting.count > 0 && !canWrite ? <p className="type-small text-muted-foreground">{waiting.count} not in a team yet.</p> : null}
      {teams.length ? (
        <Rows label={`${BATCH_LABEL[batch]} teams`} className={waiting && waiting.count > 0 && canWrite ? "-mt-2 border-t-0" : undefined}>
          {teams.map((team) => (
            <TeamRow key={team.id} team={team} teams={data.teams} times={data.times} cohortId={data.cohortId} change={actions.change} message={actions.message} canWrite={canWrite} unplaced={unplaced} />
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
  const line = w.hasTeams
    ? `${free.length} new ${free.length === 1 ? "student" : "students"}. They go into a new team. Pick a lead if you like.`
    : `${free.length} students. Tick about ${w.suggestedLeads} ${w.suggestedLeads === 1 ? "lead" : "leads"} (at least ${w.leadsNeeded}). Each lead gets a team, kept as even as possible.`;
  return (
    <div className="flex min-w-0 flex-col gap-3 border-y border-[var(--ds-hairline)] py-3">
      <p className="type-small">{line}</p>
      <fieldset className="min-w-0">
        <legend className="sr-only">Pick leads</legend>
        <ul className="grid min-w-0 grid-cols-1 gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
          {free.map((s) => (
            <li key={s.userId} className="min-w-0">
              <label className="flex min-h-11 min-w-0 cursor-pointer items-center gap-3 lg:pointer-fine:min-h-9">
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
          disabled={pending !== null || (!w.hasTeams && leads.length === 0)}
          className={btn.primary}
          onClick={() => act("make", () => make({ cohortId: data.cohortId, batch, leadIds: leads }), (d) => scheduleSyncLine(d.sync))}
        >
          {pending ? "Making teams" : leads.length ? `Make ${leads.length} ${leads.length === 1 ? "team" : "teams"}` : "Make a new team"}
        </button>
        {leads.length ? <span className="type-small type-num text-muted-foreground">About {perTeam} in each team.</span> : null}
      </div>
      <Msg msg={msg} />
    </div>
  );
}

/** Said before a move (or an add): a team of the other time of day changes the student's time of day too. */
export function webMoveLine(name: string, to: Pick<ClinicTeam, "name" | "batch">, from: ClinicBatch | null, times: ClinicBatchTimes): string {
  const head = from !== to.batch ? `${name}'s time of day changes to ${to.batch} (${hoursWords(times[to.batch].start, times[to.batch].end)}). ` : "";
  return `${head}Their OPD days change to ${to.name}'s days. Days already fixed stay. They get a notice.`;
}

type Ask = { kind: "move"; userId: string; name: string; to: ClinicTeam } | { kind: "remove"; userId: string; name: string } | { kind: "delete" };

function TeamRow({ team, teams, times, cohortId, change, message, canWrite, hit, unplaced }: { team: ClinicTeam; teams: readonly ClinicTeam[]; times: ClinicBatchTimes; cohortId: string; change: TeamsActions["change"]; message: TeamsActions["message"]; canWrite: boolean; hit?: Set<string> | null; unplaced: readonly ClinicTeamStudent[] }) {
  const [renaming, setRenaming] = React.useState(false);
  const [ask, setAsk] = React.useState<Ask | null>(null);
  const [name, setName] = React.useState(team.name);
  const [messaging, setMessaging] = React.useState(false);
  const [subject, setSubject] = React.useState("");
  const [text, setText] = React.useState("");
  const [alsoEmail, setAlsoEmail] = React.useState(false);
  const [adding, setAdding] = React.useState(false);
  const [pick, setPick] = React.useState("");
  const { pending, msg, act } = useAct();
  const pickedStudent = unplaced.find((x) => x.userId === pick);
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
          {canWrite && !renaming && team.members.length ? (
            <button type="button" className={btn.ghost} onClick={() => setMessaging((m) => !m)}>
              Message team
            </button>
          ) : null}
          {canWrite && !renaming && unplaced.length ? (
            <button type="button" className={btn.ghost} onClick={() => setAdding((a) => !a)}>
              Add student
            </button>
          ) : null}
          {canWrite && !renaming ? (
            <MoreMenu
              label={`More for ${team.name}`}
              disabled={pending !== null}
              items={[{ label: "Rename", onSelect: () => setRenaming(true) }, !team.members.length && { label: "Delete team", meta: "Nobody is in it.", danger: true, onSelect: () => setAsk({ kind: "delete" }) }]}
            />
          ) : null}
        </span>
      </div>
      <ul className="flex min-w-0 flex-col">
        {team.members.map((m) => (
          <li key={m.userId} data-found={hit?.has(m.userId) || undefined} className="flex min-h-11 min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-md py-1 data-[found]:bg-[color-mix(in_oklab,var(--link)_9%,transparent)] data-[found]:px-2 lg:pointer-fine:min-h-9">
            <span className="min-w-0 type-small [overflow-wrap:anywhere]">
              <StudentLink userId={m.userId} cohort={cohortId} className={m.lead ? undefined : "font-normal"}>
                {m.name ?? "Student"}
              </StudentLink>
              {m.lead ? <span className="ml-2 text-muted-foreground">Lead</span> : null}
              {m.fixedWeekday !== null ? <span className="ml-2 text-muted-foreground">Comes on {WEEKDAY_SHORT[m.fixedWeekday]}</span> : null}
            </span>
            {canWrite ? (
              <span className="flex items-center gap-1 max-sm:w-full sm:gap-2">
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
                    className={cn(control, "w-44 max-sm:flex-1")}
                    onChange={(e) => {
                      const to = e.target.value;
                      const t = others.find((x) => x.id === to);
                      if (t) setAsk({ kind: "move", userId: m.userId, name: m.name ?? "Student", to: t });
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
                <button type="button" disabled={pending !== null} className={btn.ghost} onClick={() => setAsk({ kind: "remove", userId: m.userId, name: m.name ?? "Student" })}>
                  Take out
                </button>
              </span>
            ) : null}
          </li>
        ))}
      </ul>
      {!team.members.length ? <p className="type-small text-muted-foreground">Nobody in this team.</p> : null}
      {messaging ? (
        <form
          className="flex min-w-0 flex-col gap-2 border-t border-[var(--ds-hairline)] pt-3"
          onSubmit={(e) => {
            e.preventDefault();
            void act(
              "message",
              () => message({ cohortId, teamId: team.id, subject: subject.trim() || undefined, text, ...(alsoEmail ? { alsoEmail } : {}) }),
              (d) => {
                setMessaging(false);
                setSubject("");
                setText("");
                setAlsoEmail(false);
                return messageLine(d);
              },
            );
          }}
        >
          <Field label="Subject (optional)">
            <input aria-label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={140} className={control} />
          </Field>
          <Field label={`Message to ${team.members.length} ${team.members.length === 1 ? "student" : "students"}`}>
            <textarea aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} rows={3} className={cn(control, "h-auto min-h-24 w-full py-2 leading-normal lg:pointer-fine:h-auto")} />
          </Field>
          <label className="flex min-h-11 items-center gap-2 type-small">
            <input type="checkbox" checked={alsoEmail} onChange={(e) => setAlsoEmail(e.target.checked)} className="size-5" />
            Also as email
          </label>
          <span className="flex flex-wrap items-center gap-2">
            <button type="submit" disabled={pending !== null || !text.trim()} className={btn.ink}>
              {pending === "message" ? "Sending" : "Send"}
            </button>
            <button type="button" disabled={pending !== null} className={btn.ghost} onClick={() => setMessaging(false)}>
              Cancel
            </button>
          </span>
        </form>
      ) : null}
      {adding ? (
        <div className="flex min-w-0 flex-col gap-2 border-t border-[var(--ds-hairline)] pt-3">
          <p className="type-small font-semibold [overflow-wrap:anywhere]">Add a student to {team.name}</p>
          <form
            className="flex min-w-0 flex-wrap items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!pickedStudent) return;
              void act(
                `add-${pickedStudent.userId}`,
                () => change({ cohortId, action: "move", teamId: team.id, userId: pickedStudent.userId }),
                (d) => {
                  setAdding(false);
                  setPick("");
                  return scheduleSyncLine(d.sync);
                },
              );
            }}
          >
            <select aria-label="Add a student" value={pick} disabled={pending !== null} onChange={(e) => setPick(e.target.value)} className={cn(control, "w-56")}>
              <option value="">Pick a student</option>
              {unplaced.map((s) => (
                <option key={s.userId} value={s.userId}>
                  {s.name ?? "Student"}
                  {s.roll ? ` (${s.roll})` : ""}
                </option>
              ))}
            </select>
            <button type="submit" disabled={pending !== null || !pick} className={btn.ink}>
              {pending === `add-${pick}` ? "Adding" : "Add"}
            </button>
            <button type="button" disabled={pending !== null} className={btn.ghost} onClick={() => setAdding(false)}>
              Cancel
            </button>
          </form>
          {pickedStudent ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{webMoveLine(pickedStudent.name ?? "Student", team, pickedStudent.batch, times)}</p> : null}
        </div>
      ) : null}
      {ask ? (
        <div role="group" aria-label="Confirm" className="flex min-w-0 flex-col gap-2 border-t border-[var(--ds-hairline)] pt-3">
          <p className="type-small font-semibold [overflow-wrap:anywhere]">
            {ask.kind === "move" ? `Move ${ask.name} to ${ask.to.name}?` : ask.kind === "remove" ? `Take ${ask.name} out of ${team.name}?` : `Delete ${team.name}?`}
          </p>
          <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">
            {ask.kind === "move"
              ? webMoveLine(ask.name, ask.to, team.batch, times)
              : ask.kind === "remove"
                ? `${ask.name} waits under not in a team. Their OPD days stay as they are until they join a team.`
                : "Nobody is in it, so no OPD days change."}
          </p>
          <span className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={pending !== null}
              className={ask.kind === "move" ? btn.ink : btn.ghost}
              onClick={() =>
                act(
                  "ask",
                  () =>
                    change(
                      ask.kind === "move"
                        ? { cohortId, action: "move", teamId: ask.to.id, userId: ask.userId }
                        : ask.kind === "remove"
                          ? { cohortId, action: "remove", teamId: team.id, userId: ask.userId }
                          : { cohortId, action: "delete", teamId: team.id },
                    ),
                  (d) => {
                    setAsk(null);
                    return ask.kind === "move" ? scheduleSyncLine(d.sync) : ask.kind === "remove" ? `${ask.name} is not in a team now.` : null;
                  },
                )
              }
            >
              {pending === "ask" ? "Saving" : ask.kind === "move" ? "Move" : ask.kind === "remove" ? "Take out" : "Delete team"}
            </button>
            <button type="button" disabled={pending !== null} className={btn.ghost} onClick={() => setAsk(null)}>
              Back
            </button>
          </span>
        </div>
      ) : null}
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
