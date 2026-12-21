"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { WEEKDAYS_SHORT, dayShort } from "@/components/clinic/format";
import type { Res } from "@/components/clinic/result";
import type { ClinicRoundAdmin, ClinicRoundMakeBody, ClinicRoundPreview, ClinicSeatChange } from "@/lib/app-api/contract";
import { seatChangeDates } from "@/lib/clinic/seat-changes";
import { localDate } from "@/lib/clinic/time";
import { cn } from "@/lib/utils";
import { Block, Empty, Field, More, Notice, btn, control } from "../../_v2/kit";
import { Msg, useAct } from "./round";
import { moreLeadsText } from "@/lib/clinic/round-plan";
import { TEAM_RULE } from "@/lib/clinic/team-plan";
import { datesOn, leadEstimateOf, periodWords, remakeAsk, roomEstimate, roomLines, visitsFor } from "./round-logic";

/**
 * OPD schedule (admin): the dates, the OPD days of the week and the students
 * per day, morning and evening apart, with different numbers for some dates. The rest is under More with sensible defaults.
 * Make schedule makes a draft only; nothing is published.
 */
export function RoundMake({ data, make, canWrite, previewHref }: { data: ClinicRoundAdmin; make: (id: string, body: ClinicRoundMakeBody) => Promise<Res<ClinicRoundPreview>>; canWrite: boolean; previewHref: string }) {
  const router = useRouter();
  const r = data.round;
  const d = data.defaults;
  const [from, setFrom] = React.useState(d.startDate ?? r?.startDate ?? "");
  const [to, setTo] = React.useState(d.endDate ?? r?.endDate ?? "");
  const [weekdays, setWeekdays] = React.useState<number[]>(d.weekdays);
  // Students per day, morning and evening apart (owner, 20 Dec 2026), plus different numbers for some dates.
  const [seatsM, setSeatsM] = React.useState(d.seatsPerSession);
  const [seatsE, setSeatsE] = React.useState(d.seatsPerSession);
  const [caseTarget, setCaseTarget] = React.useState(d.caseTarget);
  const [perVisit, setPerVisit] = React.useState(d.casesPerVisit);
  const [holidays, setHolidays] = React.useState<string[]>([]);
  const [holiday, setHoliday] = React.useState("");
  const [changes, setChanges] = React.useState<ClinicSeatChange[]>(d.seatChanges ?? []);
  const [keep, setKeep] = React.useState(data.history.length > 0);
  const [today] = React.useState(() => localDate(Date.now()));
  const [asking, setAsking] = React.useState(false);
  // "Make anyway": too few leads, so some teams get more than the most per team.
  const [big, setBig] = React.useState(false);
  const { pending, msg, act } = useAct();

  if (!r || r.status === "cancelled") return null;
  if (r.status === "published" || r.status === "publishing") return <Empty>This schedule is published. Start the next period to make a new one.</Empty>;

  const stillOpen = r.status === "collecting" && r.open;
  const noLeads = !r.leadIds.length;
  const visits = visitsFor(caseTarget, perVisit);
  const dates = from && to && to >= from ? datesOn(from, to, weekdays, today).filter((x) => !holidays.includes(x)).length : 0;
  // Only students on the OPD list count, split the way the scheduler splits them.
  const est = leadEstimateOf(data.people, r.leadIds);
  const short = est.over.map((o) => moreLeadsText(o, TEAM_RULE.max));
  const room = roomEstimate({
    dates,
    leads: { morning: est.sides.morning.leads, evening: est.sides.evening.leads },
    students: { morning: est.sides.morning.students, evening: est.sides.evening.students },
    seats: { morning: seatsM, evening: seatsE },
    visits,
  });
  const lines = roomLines(room, visits);
  const outside = (from && from !== r.startDate) || (to && to !== r.endDate);
  // Making a draft again with hand changes asks first, as "Shuffle teams again" does.
  const ask = r.status === "draft" ? remakeAsk(r.edits) : null;
  const run = (fresh: boolean, bigTeams = big) => {
    const body: ClinicRoundMakeBody = {
      startDate: from,
      endDate: to,
      weekdays: [...weekdays].sort((a, b) => a - b),
      caseTarget,
      casesPerVisit: perVisit,
      seats: { morning: seatsM, evening: seatsE },
      // Sent only once there is (or was) a change, so an older server never sees an unknown field for nothing.
      ...(changes.length || d.seatChanges?.length ? { seatChanges: changes } : {}),
      ...(holidays.length ? { holidays } : {}),
      ...(data.liveTeams ? { keepTeams: keep } : {}),
      // Start fresh: a new shuffle that drops the hand moves. Keep: the same shuffle, moves kept.
      ...(fresh ? { reroll: true, keepHandMoves: false } : {}),
      ...(bigTeams ? { allowBigTeams: true } : {}),
    };
    void act("make", () => make(r.id, body), () => null, false).then((ok) => {
      if (ok) {
        setAsking(false);
        setBig(false);
        router.push(previewHref);
      }
    });
  };

  return (
    <form
      className="flex min-w-0 flex-col gap-[var(--ds-5)]"
      onSubmit={(e) => {
        e.preventDefault();
        if (ask) setAsking(true);
        else run(false);
      }}
    >
      {stillOpen ? <Notice>Preferences are still open. Close them first.</Notice> : null}
      {noLeads ? <Notice>Pick leads first.</Notice> : null}
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="From">
          <input type="date" required disabled={!canWrite} value={from} onChange={(e) => setFrom(e.target.value)} className={control} />
        </Field>
        <Field label="To">
          <input type="date" required disabled={!canWrite} value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className={control} />
        </Field>
      </div>
      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="type-small font-semibold">Students per day</legend>
        <div className="flex min-w-0 flex-wrap gap-3">
          <Field label="Morning">
            <input type="number" min={0} max={200} required disabled={!canWrite} value={seatsM} onChange={(e) => setSeatsM(Math.max(0, Number(e.target.value) || 0))} className={cn(control, "w-28")} />
          </Field>
          <Field label="Evening">
            <input type="number" min={0} max={200} required disabled={!canWrite} value={seatsE} onChange={(e) => setSeatsE(Math.max(0, Number(e.target.value) || 0))} className={cn(control, "w-28")} />
          </Field>
        </div>
        <SeatChanges value={changes} onChange={setChanges} canWrite={canWrite} min={from} max={to} />
      </fieldset>
      {outside ? <p className="type-small text-muted-foreground">Students told us their away dates for {periodWords(r.startDate, r.endDate)} only.</p> : null}
      <fieldset className="flex min-w-0 flex-col gap-1">
        <legend className="type-small font-semibold">OPD days of the week</legend>
        <div className="flex flex-wrap gap-x-4">
          {[1, 2, 3, 4, 5, 6, 0].map((w) => (
            <label key={w} className="flex min-h-11 items-center gap-2 lg:min-h-9">
              <input type="checkbox" disabled={!canWrite} checked={weekdays.includes(w)} onChange={(e) => setWeekdays((x) => (e.target.checked ? [...x, w] : x.filter((y) => y !== w)))} className="size-5 accent-[var(--link)]" />
              <span className="type-small">{WEEKDAYS_SHORT[w]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <More summary="More">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Cases for each student">
              <input type="number" min={1} max={100} disabled={!canWrite} value={caseTarget} onChange={(e) => setCaseTarget(Math.max(1, Number(e.target.value) || 1))} className={cn(control, "w-28")} />
            </Field>
            <Field label="Cases in one visit">
              <input type="number" min={1} max={20} disabled={!canWrite} value={perVisit} onChange={(e) => setPerVisit(Math.max(1, Number(e.target.value) || 1))} className={cn(control, "w-28")} />
            </Field>
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <span className="type-small font-semibold">Holidays (no OPD)</span>
            {canWrite ? (
              <span className="flex flex-wrap items-center gap-2">
                <input type="date" aria-label="Holiday date" value={holiday} min={from || undefined} max={to || undefined} onChange={(e) => setHoliday(e.target.value)} className={control} />
                <button
                  type="button"
                  disabled={!holiday || holidays.includes(holiday)}
                  className={btn.quiet}
                  onClick={() => {
                    setHolidays((h) => [...h, holiday].sort());
                    setHoliday("");
                  }}
                >
                  Add
                </button>
              </span>
            ) : null}
            {holidays.length ? (
              <ul className="flex flex-wrap gap-2">
                {holidays.map((h) => (
                  <li key={h}>
                    <button type="button" aria-label={`Remove ${dayShort(h)}`} className={btn.ghost} onClick={() => setHolidays((x) => x.filter((y) => y !== h))}>
                      {dayShort(h)} ×
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {data.liveTeams ? (
            <fieldset className="flex min-w-0 flex-col gap-1">
              <legend className="type-small font-semibold">Teams</legend>
              <label className="flex min-h-11 items-center gap-3 lg:min-h-9">
                <input type="radio" name="keep" disabled={!canWrite} checked={keep} onChange={() => setKeep(true)} className="size-5 accent-[var(--link)]" />
                <span className="type-small">Keep the teams you have</span>
              </label>
              <label className="flex min-h-11 items-center gap-3 lg:min-h-9">
                <input type="radio" name="keep" disabled={!canWrite} checked={!keep} onChange={() => setKeep(false)} className="size-5 accent-[var(--link)]" />
                <span className="type-small">Make new random teams</span>
              </label>
            </fieldset>
          ) : null}
        </div>
      </More>

      <Block title="Room">
        <ul className="flex min-w-0 flex-col gap-1">
          {lines.map((l) => (
            <li key={l.text} className={cn("type-small type-num [overflow-wrap:anywhere]", l.alert && "font-semibold text-status-alert-fg")}>
              {l.text}
            </li>
          ))}
        </ul>
        <p className="type-caption text-muted-foreground">An estimate from the leads you picked. The preview shows the real numbers.</p>
      </Block>

      {canWrite && !noLeads && (short.length || (msg?.tone === "alert" && msg.text.includes("make anyway"))) ? (
        <Notice>
          <span className="flex min-w-0 flex-col gap-2">
            {(short.length ? short : [msg!.text]).map((t) => (
              <span key={t} className="type-small [overflow-wrap:anywhere]">
                {t}
              </span>
            ))}
            <span className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={pending !== null || stillOpen || !weekdays.length || !dates}
                className={btn.quiet}
                onClick={() => {
                  setBig(true);
                  if (ask) setAsking(true);
                  else run(false, true);
                }}
              >
                Make anyway
              </button>
            </span>
          </span>
        </Notice>
      ) : null}
      {canWrite && asking && ask ? (
        <div role="group" aria-label="Confirm" className="flex min-w-0 flex-col gap-2 border-y border-[var(--ds-hairline)] py-3">
          <p className="type-small font-semibold">{ask}</p>
          <span className="flex flex-wrap gap-2">
            <button type="button" disabled={pending !== null} className={btn.ink} onClick={() => run(false)}>
              Keep my moves
            </button>
            <button type="button" disabled={pending !== null} className={btn.quiet} onClick={() => run(true)}>
              Start fresh
            </button>
            <button
              type="button"
              disabled={pending !== null}
              className={btn.ghost}
              onClick={() => {
                setAsking(false);
                setBig(false);
              }}
            >
              Back
            </button>
          </span>
        </div>
      ) : null}
      {canWrite ? (
        <>
          <button type="submit" disabled={pending !== null || stillOpen || noLeads || !weekdays.length || !dates} className={cn(btn.primary, "self-start")}>
            {pending ? "Making the schedule" : r.status === "draft" ? "Make schedule again" : "Make schedule"}
          </button>
          <p className="type-caption text-muted-foreground">Nothing is published. You see a preview first.</p>
        </>
      ) : null}
      <Msg msg={msg} />
    </form>
  );
}

const sideWords = (n: number | null) => (n === null ? "as usual" : n === 0 ? "no OPD" : String(n));

/**
 * Different numbers for a day, a week or any dates. Folded to one button
 * until asked for; the list shows what is set, each with Remove.
 */
export function SeatChanges({ value, onChange, canWrite, min, max }: { value: ClinicSeatChange[]; onChange: (v: ClinicSeatChange[]) => void; canWrite: boolean; min?: string; max?: string }) {
  const id = React.useId();
  const [open, setOpen] = React.useState(false);
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const [m, setM] = React.useState("");
  const [e, setE] = React.useState("");
  const num = (v: string) => (v.trim() === "" ? null : Math.max(0, Math.min(200, Math.floor(Number(v) || 0))));
  const ok = Boolean(from) && (!to || to >= from) && (m.trim() !== "" || e.trim() !== "");
  const add = () => {
    if (!ok) return;
    onChange([...value, { from, to: to || from, morning: num(m), evening: num(e) }]);
    setFrom("");
    setTo("");
    setM("");
    setE("");
    setOpen(false);
  };
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {value.length ? (
        <ul aria-label="Different numbers for some dates" className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
          {value.map((c, i) => (
            <li key={`${c.from}-${c.to}-${i}`} className="flex min-h-11 min-w-0 flex-wrap items-center justify-between gap-2 py-1">
              <span className="type-small type-num min-w-0 [overflow-wrap:anywhere]">
                {seatChangeDates(c, dayShort)}: morning {sideWords(c.morning)}, evening {sideWords(c.evening)}
              </span>
              {canWrite ? (
                <button type="button" aria-label={`Remove ${seatChangeDates(c, dayShort)}`} className={btn.ghost} onClick={() => onChange(value.filter((_, j) => j !== i))}>
                  Remove
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {canWrite && !open ? (
        <button type="button" className={cn(btn.quiet, "self-start")} onClick={() => setOpen(true)} aria-expanded={false} aria-controls={`${id}-f`}>
          Change for some dates
        </button>
      ) : null}
      {canWrite && open ? (
        <div id={`${id}-f`} role="group" aria-label="Change for some dates" className="flex min-w-0 flex-col gap-3 rounded-[var(--ds-radius,10px)] border border-[var(--ds-hairline)] p-3">
          <div className="flex min-w-0 flex-wrap gap-3">
            <Field label="First day">
              <input type="date" value={from} min={min || undefined} max={max || undefined} onChange={(x) => setFrom(x.target.value)} className={control} />
            </Field>
            <Field label="Last day (empty: one day)">
              <input type="date" value={to} min={from || min || undefined} max={max || undefined} onChange={(x) => setTo(x.target.value)} className={control} />
            </Field>
          </div>
          <div className="flex min-w-0 flex-wrap gap-3">
            <Field label="Morning (empty: as usual)">
              <input type="number" min={0} max={200} inputMode="numeric" value={m} onChange={(x) => setM(x.target.value)} className={cn(control, "w-28")} />
            </Field>
            <Field label="Evening (empty: as usual)">
              <input type="number" min={0} max={200} inputMode="numeric" value={e} onChange={(x) => setE(x.target.value)} className={cn(control, "w-28")} />
            </Field>
          </div>
          <p className="type-caption text-muted-foreground">0 means no OPD then. Make the schedule again to use it.</p>
          <span className="flex flex-wrap gap-2">
            <button type="button" disabled={!ok} className={btn.ink} onClick={add}>
              Add these dates
            </button>
            <button type="button" className={btn.ghost} onClick={() => setOpen(false)}>
              Cancel
            </button>
          </span>
        </div>
      ) : null}
    </div>
  );
}
