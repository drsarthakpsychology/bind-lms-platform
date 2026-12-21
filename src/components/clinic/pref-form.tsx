"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { labelClass, primaryButton, quietButton, textButton } from "@/components/ds/parts";
import type { ClinicMyRound, ClinicRoundPrefBody, ClinicTimePref } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { localDate } from "@/lib/clinic/time";
import { AwayCalendar, SAVE_BAR } from "./away-calendar";
import { asDays, draftFrom, type AwayDraft } from "./away-cal";
import { WEEKDAYS } from "./format";
import type { Res } from "./result";
import { PREF, offIndia, prefState, prefSummary, savedLine, timeChoice, tooFewLine } from "./round-format";

/**
 * My OPD preference: morning or evening, the days that suit me, the dates I
 * cannot come. Shown while a round is open or closed (before publish). A
 * preference, not a confirmed slot.
 */

const noop = () => () => undefined;
/** True when the device is not on India time. False on the server and in the first paint. */
export function useOffIndia(): boolean {
  return React.useSyncExternalStore(noop, () => offIndia(new Date().getTimezoneOffset()), () => false);
}

/** " India time" after a time, only when the device is elsewhere. */
export function IndiaTail() {
  const off = useOffIndia();
  return off ? <> India time</> : null;
}

/**
 * Arrow keys for a group of radio-style buttons: the arrows move to the next
 * or previous choice and pick it; only the picked one (or the first) is in the
 * Tab order.
 */
export function radioProps<T>(ids: readonly T[], value: T | null, set: (v: T) => void, id: T) {
  const i = ids.indexOf(id);
  const current = value === null ? -1 : ids.indexOf(value);
  return {
    tabIndex: i === (current < 0 ? 0 : current) ? 0 : -1,
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
      const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const next = (i + step + ids.length) % ids.length;
      set(ids[next]!);
      const group = e.currentTarget.closest('[role="radiogroup"]');
      (group?.querySelectorAll<HTMLElement>('[role="radio"]')[next])?.focus();
    },
  };
}

export type PrefActions = { save: (body: ClinicRoundPrefBody) => Promise<Res<ClinicMyRound>> };

const TIME_PREFS: ClinicTimePref[] = ["morning", "evening", "either"];

export function MyPreference({ data, actions }: { data: ClinicMyRound; actions: PrefActions }) {
  const router = useRouter();
  const state = prefState(data);
  const [editing, setEditing] = React.useState(state === "open_empty");
  const [saved, setSaved] = React.useState<string | null>(null);
  const [closedMsg, setClosedMsg] = React.useState<string | null>(null);
  if (state === "none" || state === "published" || !data.round) return null;

  return (
    <section aria-labelledby="opd-pref" className="flex min-w-0 flex-col gap-3">
      <h2 id="opd-pref" className="type-h3">
        {PREF.heading}
      </h2>
      {closedMsg ? (
        <p role="alert" className="type-small font-semibold [overflow-wrap:anywhere]">
          {closedMsg}
        </p>
      ) : null}
      {state === "open_empty" || (state === "open_filled" && editing) ? (
        <PrefForm
          data={data}
          save={actions.save}
          onCancel={state === "open_filled" ? () => setEditing(false) : undefined}
          onSaved={(d) => {
            setEditing(false);
            // Save once (newer servers): the answer is locked now.
            setSaved(d.locked === true ? null : savedLine());
            router.refresh();
          }}
          onClosed={(text) => {
            setEditing(false);
            setClosedMsg(text);
            router.refresh();
          }}
        />
      ) : null}
      {state === "open_filled" && !editing && data.pref ? (
        <div className="flex min-w-0 flex-col gap-1">
          <p className="type-body [overflow-wrap:anywhere]">{prefSummary(data.pref)}</p>
          {saved ? (
            <p role="status" className="type-small text-muted-foreground">
              {saved}
            </p>
          ) : null}
          <button type="button" className={cn(textButton, "self-start")} onClick={() => { setSaved(null); setEditing(true); }}>
            Change
          </button>
        </div>
      ) : null}
      {state === "open_locked" && data.pref ? (
        <div className="flex min-w-0 flex-col gap-1">
          <p className="type-body [overflow-wrap:anywhere]">{prefSummary(data.pref)}</p>
          <p role="status" className="type-small text-muted-foreground">
            {PREF.locked}
          </p>
        </div>
      ) : null}
      {state === "closed_filled" && data.pref ? (
        <div className="flex min-w-0 flex-col gap-1">
          <p className="type-body [overflow-wrap:anywhere]">{prefSummary(data.pref)}</p>
          <p className="type-small text-muted-foreground">{PREF.closedFilled}</p>
        </div>
      ) : null}
      {state === "closed_empty" ? <p className="type-body">{PREF.closedEmpty}</p> : null}
    </section>
  );
}

function PrefForm({
  data,
  save,
  onSaved,
  onCancel,
  onClosed,
}: {
  data: ClinicMyRound;
  save: PrefActions["save"];
  onSaved: (d: ClinicMyRound) => void;
  onCancel?: () => void;
  onClosed: (text: string) => void;
}) {
  const round = data.round!;
  const busy = React.useRef(false);
  const [time, setTime] = React.useState<ClinicTimePref | null>(data.pref?.timePref ?? null);
  const [days, setDays] = React.useState<number[]>(() => (data.pref?.weekdays ?? []).filter((d) => round.weekdays.includes(d)));
  const [away, setAway] = React.useState<string[]>(() => (data.pref?.unavailable ?? []).filter((d) => round.openDates.includes(d)));
  const [today] = React.useState(() => localDate(Date.now()));
  const [awayDraft, setAwayDraft] = React.useState<AwayDraft>(() => draftFrom(away));
  const [atLimit, setAtLimit] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  // Newer servers lock the answer after one save: ask first.
  const saveOnce = data.locked !== undefined;
  const [asking, setAsking] = React.useState(false);
  const yesRef = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (asking) yesRef.current?.focus();
  }, [asking]);

  function check(): boolean {
    if (!time) {
      setErr("Pick morning, evening or either.");
      return false;
    }
    if (days.length < round.minWeekdays) {
      setErr(tooFewLine(round.minWeekdays));
      return false;
    }
    setErr(null);
    return true;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy.current) return;
    if (saveOnce && !asking) {
      if (check()) setAsking(true);
      return;
    }
    await send();
  }

  async function send() {
    if (busy.current || !check() || !time) return;
    busy.current = true;
    setPending(true);
    setErr(null);
    const r = await save({ roundId: round.id, timePref: time, weekdays: [...days].sort((a, b) => a - b), unavailable: away }).catch(() => ({ ok: false as const, error: "Could not reach the server." }));
    busy.current = false;
    setPending(false);
    setAsking(false);
    if (r.ok) onSaved(r.data);
    else if ("code" in r && r.code === "conflict") onClosed(r.error);
    else setErr(r.error);
  }

  return (
    <form onSubmit={submit} className="flex min-w-0 flex-col gap-5" noValidate>
      <p className="max-w-[60ch] type-small text-muted-foreground">{PREF.lead}</p>

      {round.openDates.length ? (
        <fieldset className="flex min-w-0 flex-col gap-2" data-testid="pref-sec-away">
          <legend className={cn(labelClass, "mb-1")}>{PREF.away}</legend>
          <p className="max-w-[60ch] type-small text-muted-foreground">{PREF.awayHelp}</p>
          <AwayCalendar
            label={PREF.away}
            open={round.openDates}
            value={awayDraft}
            today={today}
            limit={round.maxUnavailable}
            onLimit={() => setAtLimit(true)}
            onChange={(next) => {
              setAtLimit(false);
              setAwayDraft(next);
              setAway(asDays(next, round.openDates));
            }}
            idPrefix="pref-away"
          />
          {atLimit ? (
            <p role="status" className="type-small font-semibold">
              {PREF.atLimit}
            </p>
          ) : null}
        </fieldset>
      ) : null}

      <fieldset className="flex min-w-0 flex-col gap-2" data-testid="pref-sec-time">
        <legend className={cn(labelClass, "mb-2")}>{PREF.time}</legend>
        <div role="radiogroup" aria-label={PREF.time} className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-3">
          {TIME_PREFS.map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={time === p}
              onClick={() => setTime(p)}
              {...radioProps(TIME_PREFS, time, setTime, p)}
              className={cn(
                "ds-press inline-flex min-h-12 items-center justify-center rounded-[var(--ds-radius)] border-[1.5px] px-4 text-center type-small font-semibold outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                time === p ? "border-foreground bg-foreground text-background" : "border-[var(--ds-card-line)] hover:border-foreground",
              )}
            >
              {timeChoice(p, round.times)}
            </button>
          ))}
        </div>
      </fieldset>

      {round.weekdays.length ? (
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className={cn(labelClass, "mb-1")}>{PREF.days}</legend>
          <p className="max-w-[60ch] type-small text-muted-foreground">{PREF.daysHelp}</p>
          <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {round.weekdays.map((d) => {
              const on = days.includes(d);
              return (
                <label
                  key={d}
                  className={cn(
                    "ds-press flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--ds-radius)] border-[1.5px] px-3 type-small font-semibold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                    on ? "border-foreground" : "border-[var(--ds-card-line)] hover:border-foreground",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={(e) => setDays((x) => (e.target.checked ? [...x, d] : x.filter((y) => y !== d)))}
                    className="size-5 shrink-0 accent-[var(--link)]"
                  />
                  {WEEKDAYS[d]}
                </label>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {asking ? (
        <div role="group" aria-labelledby="opd-pref-confirm" className="flex min-w-0 flex-col gap-3 border-y border-[var(--ds-hairline)] py-3">
          <p id="opd-pref-confirm" className="type-body font-semibold [overflow-wrap:anywhere]">
            {PREF.confirmSave}
          </p>
          <div className="flex flex-wrap gap-2">
            <button ref={yesRef} type="button" disabled={pending} onClick={() => void send()} className={cn(primaryButton, "sm:self-start")}>
              {pending ? PREF.saving : PREF.confirmYes}
            </button>
            <button type="button" disabled={pending} onClick={() => setAsking(false)} className={quietButton}>
              {PREF.goBack}
            </button>
          </div>
        </div>
      ) : (
        <div className={cn(SAVE_BAR, "flex-row flex-wrap")} data-save-bar>
          <button type="submit" disabled={pending} className={cn(primaryButton, "sm:self-start")}>
            {pending ? PREF.saving : PREF.save}
          </button>
          {onCancel ? (
            <button type="button" disabled={pending} onClick={onCancel} className={quietButton}>
              Cancel
            </button>
          ) : null}
        </div>
      )}
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
    </form>
  );
}
