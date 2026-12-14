"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { WEEKDAYS_SHORT, dayShort } from "@/components/clinic/format";
import type { Res } from "@/components/clinic/result";
import type { ClinicRoundAdmin, ClinicRoundMakeBody, ClinicRoundPreview } from "@/lib/app-api/contract";
import { localDate } from "@/lib/clinic/time";
import { cn } from "@/lib/utils";
import { Block, Empty, Field, More, Notice, btn, control } from "../../_v2/kit";
import { Msg, useAct } from "./round";
import { datesOn, leadSides, periodWords, remakeAsk, roomEstimate, roomLines, sideCounts, visitsFor } from "./round-logic";

/**
 * OPD schedule, step 3 (admin): the dates, the OPD days of the week and the
 * students in one session. The rest is under More with sensible defaults.
 * Make schedule makes a draft only; nothing is published.
 */
export function RoundMake({ data, make, canWrite, previewHref }: { data: ClinicRoundAdmin; make: (id: string, body: ClinicRoundMakeBody) => Promise<Res<ClinicRoundPreview>>; canWrite: boolean; previewHref: string }) {
  const router = useRouter();
  const r = data.round;
  const d = data.defaults;
  const [from, setFrom] = React.useState(d.startDate ?? r?.startDate ?? "");
  const [to, setTo] = React.useState(d.endDate ?? r?.endDate ?? "");
  const [weekdays, setWeekdays] = React.useState<number[]>(d.weekdays);
  const [seats, setSeats] = React.useState(d.seatsPerSession);
  const [split, setSplit] = React.useState(false);
  const [seatsM, setSeatsM] = React.useState(d.seatsPerSession);
  const [seatsE, setSeatsE] = React.useState(d.seatsPerSession);
  const [caseTarget, setCaseTarget] = React.useState(d.caseTarget);
  const [perVisit, setPerVisit] = React.useState(d.casesPerVisit);
  const [holidays, setHolidays] = React.useState<string[]>([]);
  const [holiday, setHoliday] = React.useState("");
  const [keep, setKeep] = React.useState(data.history.length > 0);
  const [today] = React.useState(() => localDate(Date.now()));
  const [asking, setAsking] = React.useState(false);
  const { pending, msg, act } = useAct();

  if (!r || r.status === "cancelled") return <Empty>Open preferences first.</Empty>;
  if (r.status === "published" || r.status === "publishing") return <Empty>This schedule is published. Start the next period to make a new one.</Empty>;

  const stillOpen = r.status === "collecting" && r.open;
  const noLeads = !r.leadIds.length;
  const visits = visitsFor(caseTarget, perVisit);
  const dates = from && to && to >= from ? datesOn(from, to, weekdays, today).filter((x) => !holidays.includes(x)).length : 0;
  const room = roomEstimate({
    dates,
    leads: leadSides(data.people, r.leadIds),
    students: sideCounts(data.people),
    seats: split ? { morning: seatsM, evening: seatsE } : { morning: seats, evening: seats },
    visits,
  });
  const lines = roomLines(room, visits);
  const outside = (from && from !== r.startDate) || (to && to !== r.endDate);
  // Making a draft again with hand changes asks first, as "Shuffle teams again" does.
  const ask = r.status === "draft" ? remakeAsk(r.edits) : null;
  const run = (fresh: boolean) => {
    const body: ClinicRoundMakeBody = {
      startDate: from,
      endDate: to,
      weekdays: [...weekdays].sort((a, b) => a - b),
      caseTarget,
      casesPerVisit: perVisit,
      ...(split ? { seats: { morning: seatsM, evening: seatsE } } : { seatsPerSession: seats }),
      ...(holidays.length ? { holidays } : {}),
      ...(data.liveTeams ? { keepTeams: keep } : {}),
      // Start fresh: a new shuffle that drops the hand moves. Keep: the same shuffle, moves kept.
      ...(fresh ? { reroll: true, keepHandMoves: false } : {}),
    };
    void act("make", () => make(r.id, body), () => null, false).then((ok) => {
      if (ok) {
        setAsking(false);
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
        <Field label="Students in one OPD session">
          {split ? (
            <span className="type-small text-muted-foreground">Set under More</span>
          ) : (
            <input type="number" min={1} max={200} required disabled={!canWrite} value={seats} onChange={(e) => setSeats(Math.max(1, Number(e.target.value) || 1))} className={cn(control, "w-28")} />
          )}
        </Field>
      </div>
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
          <label className="flex min-h-11 items-center gap-3 lg:min-h-9">
            <input type="checkbox" disabled={!canWrite} checked={split} onChange={(e) => setSplit(e.target.checked)} className="size-5 accent-[var(--link)]" />
            <span className="type-small">Different numbers for morning and evening</span>
          </label>
          {split ? (
            <div className="flex min-w-0 flex-wrap gap-3">
              <Field label="Morning session">
                <input type="number" min={0} max={200} disabled={!canWrite} value={seatsM} onChange={(e) => setSeatsM(Math.max(0, Number(e.target.value) || 0))} className={cn(control, "w-28")} />
              </Field>
              <Field label="Evening session">
                <input type="number" min={0} max={200} disabled={!canWrite} value={seatsE} onChange={(e) => setSeatsE(Math.max(0, Number(e.target.value) || 0))} className={cn(control, "w-28")} />
              </Field>
            </div>
          ) : null}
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
            <button type="button" disabled={pending !== null} className={btn.ghost} onClick={() => setAsking(false)}>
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
