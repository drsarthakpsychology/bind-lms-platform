"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { DateGrid } from "@/components/clinic/date-grid";
import { WEEKDAYS_SHORT } from "@/components/clinic/format";
import type { Res } from "@/components/clinic/result";
import { closeWords, timeChoice } from "@/components/clinic/round-format";
import type {
  ClinicRemindResult,
  ClinicRoundAdmin,
  ClinicRoundOpenBody,
  ClinicRoundPatchBody,
  ClinicTimePref,
} from "@/lib/app-api/contract";
import { addDays, localDate } from "@/lib/clinic/time";
import { cn } from "@/lib/utils";
import { Block, Empty, Field, Figures, Notice, Status, btn, control, table } from "../../_v2/kit";
import { TIME_WORD, answeredLine, countsLine, datesOn, periodWords, remindAsk } from "./round-logic";

/**
 * OPD schedule, step 1 (admin): open a round of preferences, watch who has
 * answered, remind, close, give more time, cancel, and fill the form for one
 * student. View-only admins see everything and no buttons.
 */

export type PrefsActions = {
  open: (body: ClinicRoundOpenBody) => Promise<Res<ClinicRoundAdmin>>;
  patch: (id: string, body: ClinicRoundPatchBody) => Promise<Res<ClinicRoundAdmin>>;
  remind: (id: string) => Promise<Res<ClinicRemindResult>>;
};

type Line = { tone: "ok" | "alert"; text: string } | null;

/** One action at a time: pending at once, a second tap ignored, the answer shown, the page refreshed. */
export function useAct() {
  const router = useRouter();
  const busy = React.useRef(false);
  const [pending, setPending] = React.useState<string | null>(null);
  const [msg, setMsg] = React.useState<Line>(null);
  async function act<T>(key: string, fn: () => Promise<Res<T>>, ok?: (data: T) => string | null, refresh = true): Promise<boolean> {
    if (busy.current) return false;
    busy.current = true;
    setPending(key);
    setMsg(null);
    const r = await fn().catch(() => ({ ok: false as const, error: "Could not reach the server." }));
    busy.current = false;
    setPending(null);
    if (!r.ok) {
      setMsg({ tone: "alert", text: r.error });
      return false;
    }
    const line = ok?.(r.data) ?? null;
    if (line) setMsg({ tone: "ok", text: line });
    if (refresh) router.refresh();
    return true;
  }
  return { pending, msg, setMsg, act };
}

export function Msg({ msg }: { msg: Line }) {
  if (!msg) return null;
  return (
    <p role={msg.tone === "alert" ? "alert" : "status"} className={cn("type-small [overflow-wrap:anywhere]", msg.tone === "alert" ? "text-status-alert-fg" : "text-muted-foreground")}>
      {msg.text}
    </p>
  );
}

/** A confirm in place: the question, what happens, the button and Back. */
export function Confirm({ title, body, yes, pending, onYes, onBack, danger = false, children }: { title: string; body?: React.ReactNode; yes: string; pending: boolean; onYes: () => void; onBack: () => void; danger?: boolean; children?: React.ReactNode }) {
  return (
    <div role="group" aria-label="Confirm" className="flex min-w-0 flex-col gap-2 border-y border-[var(--ds-hairline)] py-3">
      <p className="type-small font-semibold [overflow-wrap:anywhere]">{title}</p>
      {body ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{body}</p> : null}
      {children}
      <span className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={pending} className={danger ? btn.danger : btn.ink} onClick={onYes}>
          {pending ? "Saving" : yes}
        </button>
        <button type="button" disabled={pending} className={btn.ghost} onClick={onBack}>
          Back
        </button>
      </span>
    </div>
  );
}

/** India date and time five days from now at 9 pm (the default closing time). */
function defaultClose(now: number): { on: string; time: string } {
  return { on: addDays(localDate(now), 5), time: "21:00" };
}

/** B1 and B9: open preferences for a period (or start the next period). */
export function OpenRound({ data, open, canWrite }: { data: ClinicRoundAdmin; open: PrefsActions["open"]; canWrite: boolean }) {
  const [now] = React.useState(() => Date.now());
  const last = data.history[0] ?? null;
  const [start, setStart] = React.useState(data.defaults.startDate ?? "");
  const [end, setEnd] = React.useState(data.defaults.endDate ?? "");
  const [closeOn, setCloseOn] = React.useState(defaultClose(now).on);
  const [closeAt, setCloseAt] = React.useState(defaultClose(now).time);
  const [copy, setCopy] = React.useState(false);
  const [asking, setAsking] = React.useState(false);
  const { pending, msg, act } = useAct();
  const title = last ? "Start the next period" : "Open preferences";
  if (!canWrite) return <Empty>No OPD preferences are being taken right now.</Empty>;
  const okDates = Boolean(start && end && end >= start);
  return (
    <Block title={title}>
      <form
        className="flex min-w-0 flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (okDates) setAsking(true);
        }}
      >
        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="OPD starts on">
            <input type="date" required value={start} onChange={(e) => setStart(e.target.value)} className={control} />
          </Field>
          <Field label="OPD ends on">
            <input type="date" required value={end} min={start || undefined} onChange={(e) => setEnd(e.target.value)} className={control} />
          </Field>
          {!copy ? (
            <>
              <Field label="Students can answer until" hint="India time">
                <input type="date" required value={closeOn} onChange={(e) => setCloseOn(e.target.value)} className={control} />
              </Field>
              <Field label="At">
                <input type="time" required value={closeAt} onChange={(e) => setCloseAt(e.target.value)} className={control} />
              </Field>
            </>
          ) : null}
        </div>
        {last ? (
          <fieldset className="flex min-w-0 flex-col gap-1">
            <legend className="type-small font-semibold">Their answers</legend>
            <label className="flex min-h-11 items-center gap-3 lg:min-h-9">
              <input type="radio" name="copy" checked={!copy} onChange={() => setCopy(false)} className="size-5 accent-[var(--link)]" />
              <span className="type-small">Ask students again (the form starts with their last answers)</span>
            </label>
            <label className="flex min-h-11 items-center gap-3 lg:min-h-9">
              <input type="radio" name="copy" checked={copy} onChange={() => setCopy(true)} className="size-5 accent-[var(--link)]" />
              <span className="type-small">Use their last answers (go straight to leads)</span>
            </label>
          </fieldset>
        ) : null}
        {!asking ? (
          <button type="submit" disabled={!okDates || pending !== null} className={cn(btn.primary, "self-start")}>
            {copy ? "Start with last answers" : "Open preferences"}
          </button>
        ) : (
          <Confirm
            title={copy ? `Start ${periodWords(start, end)} with the last answers?` : `Open preferences for ${periodWords(start, end)}?`}
            body={copy ? "Nobody is told now. You go straight to picking leads." : `${data.answered.total} students will be told now.`}
            yes={copy ? "Start" : "Open preferences"}
            pending={pending !== null}
            onBack={() => setAsking(false)}
            onYes={() =>
              void act("open", () =>
                open({
                  cohortId: data.cohortId!,
                  startDate: start,
                  endDate: end,
                  ...(copy && last ? { copyFromRoundId: last.id } : { closesOn: closeOn, closesTime: closeAt, notify: true }),
                }),
              ).then((ok) => ok && setAsking(false))
            }
          />
        )}
        <Msg msg={msg} />
      </form>
    </Block>
  );
}

type Person = ClinicRoundAdmin["people"][number];

/** B2: who has answered, the buttons while open, and each student's answer. */
export function PrefsTab({ data, actions, canWrite }: { data: ClinicRoundAdmin; actions: PrefsActions; canWrite: boolean }) {
  const r = data.round;
  const [filter, setFilter] = React.useState<"all" | "none">("all");
  const [ask, setAsk] = React.useState<null | "remind" | "close" | "cancel" | "extend" | "reopen">(null);
  const [now] = React.useState(() => Date.now());
  const [closeOn, setCloseOn] = React.useState(defaultClose(now).on);
  const [closeAt, setCloseAt] = React.useState(defaultClose(now).time);
  const [filling, setFilling] = React.useState<string | null>(null);
  const { pending, msg, act } = useAct();
  if (!r || r.status === "cancelled" || r.status === "published") return <OpenRound data={data} open={actions.open} canWrite={canWrite} />;
  const rows = filter === "none" ? data.people.filter((p) => !p.answered) : data.people;
  const missing = data.answered.total - data.answered.count;
  const taking = r.status === "collecting" && r.open;

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-5)]">
      <div className="flex min-w-0 flex-col gap-2">
        <p className="type-h3 type-num">{answeredLine(data)}</p>
        <p className="type-small text-muted-foreground">
          {periodWords(r.startDate, r.endDate)}. {taking ? `Open until ${closeWords(r.closesAt)} India time.` : "Answers are closed."}
        </p>
        <Figures
          items={[
            { value: data.counts.morning, label: "Morning" },
            { value: data.counts.evening, label: "Evening" },
            { value: data.counts.either, label: "Either" },
            { value: data.counts.none, label: "Not answered" },
          ]}
        />
        <p className="sr-only">{countsLine(data.counts)}</p>
      </div>

      {canWrite ? (
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {taking && missing > 0 ? (
              <button type="button" disabled={pending !== null} className={btn.quiet} onClick={() => setAsk("remind")}>
                Remind those who have not
              </button>
            ) : null}
            {taking ? (
              <>
                <button type="button" disabled={pending !== null} className={btn.quiet} onClick={() => setAsk("close")}>
                  Close now
                </button>
                <button type="button" disabled={pending !== null} className={btn.quiet} onClick={() => setAsk("extend")}>
                  Give more time
                </button>
              </>
            ) : r.status === "collecting" || r.status === "closed" || r.status === "draft" ? (
              <button type="button" disabled={pending !== null} className={btn.quiet} onClick={() => setAsk("reopen")}>
                Take answers again
              </button>
            ) : null}
            {r.status !== "publishing" ? (
              <button type="button" disabled={pending !== null} className={btn.danger} onClick={() => setAsk("cancel")}>
                Cancel this round
              </button>
            ) : null}
          </div>
          {ask === "remind" ? (
            <Confirm title={remindAsk(missing)} body="They get one notice with the closing time." yes="Remind" pending={pending !== null} onBack={() => setAsk(null)} onYes={() => void act("remind", () => actions.remind(r.id), (d) => `Reminded ${d.notified} ${d.notified === 1 ? "student" : "students"}.`).then((ok) => ok && setAsk(null))} />
          ) : null}
          {ask === "close" ? (
            <Confirm title="Close preferences now?" body="Students can no longer change their answer. You can pick leads and make the schedule next." yes="Close now" pending={pending !== null} onBack={() => setAsk(null)} onYes={() => void act("close", () => actions.patch(r.id, { action: "close" }), () => "Preferences are closed.").then((ok) => ok && setAsk(null))} />
          ) : null}
          {ask === "cancel" ? (
            <Confirm title="Cancel this round?" body="Answers are kept but not used. Nothing on the live schedule changes." yes="Cancel this round" danger pending={pending !== null} onBack={() => setAsk(null)} onYes={() => void act("cancel", () => actions.patch(r.id, { action: "cancel" }), () => "The round is cancelled.").then((ok) => ok && setAsk(null))} />
          ) : null}
          {ask === "extend" || ask === "reopen" ? (
            <Confirm
              title={ask === "extend" ? "Give more time until" : "Take answers again until"}
              yes="Save"
              pending={pending !== null}
              onBack={() => setAsk(null)}
              onYes={() => void act(ask, () => actions.patch(r.id, { action: ask, closesOn: closeOn, closesTime: closeAt }), () => "Saved.").then((ok) => ok && setAsk(null))}
            >
              <div className="flex min-w-0 flex-wrap gap-3">
                <Field label="Date" hint="India time">
                  <input type="date" value={closeOn} onChange={(e) => setCloseOn(e.target.value)} className={control} />
                </Field>
                <Field label="At">
                  <input type="time" value={closeAt} onChange={(e) => setCloseAt(e.target.value)} className={control} />
                </Field>
              </div>
            </Confirm>
          ) : null}
          <Msg msg={msg} />
        </div>
      ) : null}

      <Block
        title="Answers"
        count={rows.length}
        action={
          <span className="flex gap-1">
            <button type="button" aria-pressed={filter === "all"} className={cn(btn.ghost, filter === "all" && "bg-[var(--ds-tint)]")} onClick={() => setFilter("all")}>
              Everyone
            </button>
            <button type="button" aria-pressed={filter === "none"} className={cn(btn.ghost, filter === "none" && "bg-[var(--ds-tint)]")} onClick={() => setFilter("none")}>
              Not answered
            </button>
          </span>
        }
      >
        {rows.length ? (
          <div className="min-w-0 overflow-x-auto">
            <table className={table.root}>
              <thead>
                <tr>
                  <th className={table.th}>Name</th>
                  <th className={table.th}>Answered</th>
                  <th className={table.th}>Time of day</th>
                  <th className={table.th}>Days</th>
                  <th className={cn(table.th, "text-right")}>Dates away</th>
                  {canWrite && r.status !== "publishing" ? <th className={table.th}><span className="sr-only">Actions</span></th> : null}
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <React.Fragment key={p.userId}>
                    <tr className={table.tr}>
                      <td className={cn(table.td, "min-w-[9rem]")}>
                        <span className="font-semibold break-words">{p.name ?? "Student"}</span>
                        {p.roll ? <span className="ml-2 text-muted-foreground">{p.roll}</span> : null}
                        {p.lead ? <span className="ml-2 text-muted-foreground">Lead</span> : null}
                      </td>
                      <td className={table.td}>
                        {p.answered ? <Status tone="ok">{p.filledByAdmin ? "Filled by admin" : "Yes"}</Status> : <Status tone="warn">Not yet</Status>}
                      </td>
                      <td className={table.td}>{p.timePref ? `${TIME_WORD[p.timePref]}${p.source === "old" ? " (earlier pick)" : ""}` : "Not set"}</td>
                      <td className={table.td}>{p.weekdays.length ? p.weekdays.map((d) => WEEKDAYS_SHORT[d]).join(", ") : "None"}</td>
                      <td className={cn(table.td, table.num)}>{p.away}</td>
                      {canWrite && r.status !== "publishing" ? (
                        <td className={table.td}>
                          <button type="button" className={btn.ghost} onClick={() => setFilling(filling === p.userId ? null : p.userId)}>
                            Fill for this student
                          </button>
                        </td>
                      ) : null}
                    </tr>
                    {filling === p.userId ? (
                      <tr>
                        <td colSpan={6} className={table.td}>
                          <FillFor person={p} data={data} patch={actions.patch} onDone={() => setFilling(null)} />
                        </td>
                      </tr>
                    ) : null}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>Everyone has answered.</Empty>
        )}
      </Block>
    </div>
  );
}

/** The student's form, filled by the admin (no limit on dates away). */
function FillFor({ person, data, patch, onDone }: { person: Person; data: ClinicRoundAdmin; patch: PrefsActions["patch"]; onDone: () => void }) {
  const r = data.round!;
  const [time, setTime] = React.useState<ClinicTimePref>(person.answered && person.timePref ? person.timePref : (person.timePref ?? "either"));
  const [days, setDays] = React.useState<number[]>(person.weekdays);
  const [away, setAway] = React.useState<string[]>(person.awayDates);
  const [today] = React.useState(() => localDate(Date.now()));
  const open = React.useMemo(() => datesOn(r.startDate, r.endDate, data.defaults.weekdays, today), [r.startDate, r.endDate, data.defaults.weekdays, today]);
  const { pending, msg, act } = useAct();
  return (
    <form
      className="flex min-w-0 flex-col gap-3 py-2"
      onSubmit={(e) => {
        e.preventDefault();
        void act("fill", () => patch(r.id, { action: "pref", userId: person.userId, pref: { timePref: time, weekdays: [...days].sort((a, b) => a - b), unavailable: away } }), () => "Saved.").then((ok) => ok && onDone());
      }}
    >
      <Field label="Morning or evening">
        <select value={time} onChange={(e) => setTime(e.target.value as ClinicTimePref)} className={cn(control, "w-64")}>
          {(["morning", "evening", "either"] as const).map((p) => (
            <option key={p} value={p}>
              {timeChoice(p, data.times)}
            </option>
          ))}
        </select>
      </Field>
      <fieldset className="flex min-w-0 flex-col gap-1">
        <legend className="type-small font-semibold">Days that suit them</legend>
        <div className="flex flex-wrap gap-x-4">
          {data.defaults.weekdays.map((d) => (
            <label key={d} className="flex min-h-11 items-center gap-2 lg:min-h-9">
              <input type="checkbox" checked={days.includes(d)} onChange={(e) => setDays((x) => (e.target.checked ? [...x, d] : x.filter((y) => y !== d)))} className="size-5 accent-[var(--link)]" />
              <span className="type-small">{WEEKDAYS_SHORT[d]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="flex min-w-0 flex-col gap-1">
        <legend className="type-small font-semibold">Dates they cannot come</legend>
        <DateGrid label="Dates they cannot come" start={r.startDate} end={r.endDate} open={open} value={away} onChange={setAway} max={60} />
      </fieldset>
      <span className="flex flex-wrap gap-2">
        <button type="submit" disabled={pending !== null} className={btn.ink}>
          {pending ? "Saving" : "Save for this student"}
        </button>
        <button type="button" disabled={pending !== null} className={btn.ghost} onClick={onDone}>
          Cancel
        </button>
      </span>
      <Msg msg={msg} />
    </form>
  );
}

export function RoundNotReady() {
  return <Notice>OPD preferences are not switched on yet. They start once the OPD preferences database update is run.</Notice>;
}
