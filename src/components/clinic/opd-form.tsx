"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { fieldClass, labelClass, primaryButton, quietButton, textButton } from "@/components/ds/parts";
import type { ClinicBatchTimes, ClinicMyRound, ClinicMyTeam, ClinicOpdAvailability, ClinicOpdAvailabilityBody, ClinicOpdShift } from "@/lib/app-api/contract";
import { localDate } from "@/lib/clinic/time";
import { cn } from "@/lib/utils";
import type { StretchActions } from "./availability-form";
import { startDraft } from "./availability-form";
import { AwayCalendar, SAVE_BAR } from "./away-calendar";
import { awayItems, marksIn, startAllDays, type AwayDraft } from "./away-cal";
import { WEEKDAYS } from "./format";
import { firstGap, formView, fromTimePref, moreAsk, OPD_FORM, reviewLines, roundAway, SHIFT_CHOICES, stepGap, stepsFor, submitAll, toTimePref, type FormState, type FormStep } from "./opd-form-logic";
import type { Res } from "./result";
import { timeChoice } from "./round-format";
import { TellAdmin, type TellAdminSend } from "./tell-admin";

/**
 * The ONE student OPD form (rules in ./opd-form-logic). One question per
 * screen with Back and Next and "Step 1 of 4"; a review card with Change per
 * step; Submit saves everything at once. Used on the OPD page and in the
 * must-fill pop-up. "Problem filling this? Tell the admin" under every step.
 */

export type OpdFormActions = {
  save: (body: ClinicOpdAvailabilityBody) => Promise<Res<unknown>>;
  stretch?: StretchActions;
  savePref?: (body: { roundId: string; timePref: "morning" | "evening" | "either"; weekdays: number[]; unavailable: string[] }) => Promise<Res<unknown>>;
  askFixedDay?: (body: { weekday: number; reason: string }) => Promise<Res<unknown>>;
  tellAdmin?: TellAdminSend;
};

type Team = (ClinicMyTeam & { mode?: "rotation" | "round" }) | null | undefined;

export function OpdForm({ a, round, team, actions, onSaved, times }: { a: ClinicOpdAvailability; round?: ClinicMyRound | null; team?: Team; actions: OpdFormActions; onSaved?: () => void; times?: ClinicBatchTimes | null }) {
  const view = formView(a, round);
  const [editing, setEditing] = React.useState(view === "fill");
  const [done, setDone] = React.useState<string | null>(null);
  const clock = times ?? round?.round?.times ?? null;
  const timeLabel = (s: ClinicOpdShift) => timeChoice(toTimePref(s), clock);

  if (view === "notYet") {
    return (
      <Shell>
        <p className="type-small text-muted-foreground" data-testid="opd-form-not-yet">
          {OPD_FORM.notYet}
        </p>
      </Shell>
    );
  }
  if (view === "locked" || (!editing && view === "summary") || (!editing && done)) {
    return (
      <Shell>
        <Summary a={a} round={round} timeLabel={timeLabel} />
        {done ? (
          <p role="status" className="type-small text-status-success-fg">
            {done}
          </p>
        ) : null}
        {view === "locked" ? (
          <p className="type-small font-semibold" data-testid="opd-form-locked">
            {OPD_FORM.locked}
          </p>
        ) : (
          <button type="button" className={cn(textButton, "self-start")} onClick={() => { setDone(null); setEditing(true); }} data-testid="opd-form-change">
            {OPD_FORM.change}
          </button>
        )}
        {actions.tellAdmin ? <TellAdmin send={actions.tellAdmin} /> : null}
      </Shell>
    );
  }
  return (
    <Shell>
      <Steps
        a={a}
        round={round}
        team={team}
        actions={actions}
        timeLabel={timeLabel}
        onCancel={view === "summary" ? () => setEditing(false) : undefined}
        onDone={(line) => {
          setDone(line);
          setEditing(false);
          onSaved?.();
        }}
      />
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const id = React.useId();
  return (
    <section aria-labelledby={`${id}-t`} className="flex min-w-0 flex-col gap-4" data-testid="opd-form">
      <h2 id={`${id}-t`} className="type-h3">
        {OPD_FORM.title}
      </h2>
      {children}
    </section>
  );
}

/** The saved answers on one card (read from what the server holds). */
function Summary({ a, round, timeLabel }: { a: ClinicOpdAvailability; round?: ClinicMyRound | null; timeLabel: (s: ClinicOpdShift) => string }) {
  const items = awayItems(startDraft(a));
  const pref = round?.round ? round.pref : null;
  return (
    <dl className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]" data-testid="opd-form-summary">
      <Row label="Time" value={a.shift ? timeLabel(a.shift) : "Not chosen"} />
      <Row label={OPD_FORM.datesQ} value={items.length ? items.map((i) => (i.status === "pending" ? `${i.words} (${OPD_FORM.wait})` : i.words)).join(", ") : OPD_FORM.noAway} />
      {pref?.weekdays.length ? <Row label={OPD_FORM.daysQ} value={pref.weekdays.map((d) => WEEKDAYS[d]).join(", ")} /> : null}
    </dl>
  );
}

function Row({ label, value, action }: { label: string; value: string; action?: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 py-3">
      <div className="flex min-w-0 items-baseline justify-between gap-3">
        <dt className={labelClass}>{label}</dt>
        {action}
      </div>
      <dd className="type-body [overflow-wrap:anywhere]">{value}</dd>
    </div>
  );
}

function Steps({ a, round, team, actions, timeLabel, onCancel, onDone }: { a: ClinicOpdAvailability; round?: ClinicMyRound | null; team?: Team; actions: OpdFormActions; timeLabel: (s: ClinicOpdShift) => string; onCancel?: () => void; onDone: (line: string) => void }) {
  const router = useRouter();
  const more = React.useMemo(() => moreAsk(round, team), [round, team]);
  const steps = stepsFor(more);
  const [base] = React.useState<AwayDraft>(() => startDraft(a));
  const [s, setS] = React.useState<FormState>(() => ({
    shift: a.shift ?? fromTimePref(round?.pref?.timePref),
    draft: base,
    allDays: startAllDays(Boolean(a.shift), base),
    weekdays: (round?.pref?.weekdays ?? []).filter((d) => more.weekdays.includes(d)),
    fixedDay: null,
    fixedWhy: "",
  }));
  const [at, setAt] = React.useState<FormStep>("time");
  const [tried, setTried] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const [today] = React.useState(() => localDate(Date.now()));
  const head = React.useRef<HTMLParagraphElement>(null);
  const open = React.useMemo(() => a.openDates.filter((d) => d >= a.editableFrom && !a.blocked.includes(d)), [a.openDates, a.editableFrom, a.blocked]);
  const ctx = { askTime: a.canEditDetails, askAway: a.canEdit && open.length > 0, more };
  const i = steps.indexOf(at);
  const gap = stepGap(at, s, ctx);
  const marked = marksIn(s.draft);
  const allDays = s.allDays && marked === 0;
  const set = (p: Partial<FormState>) => setS((x) => ({ ...x, ...p }));

  const go = (to: FormStep) => {
    setTried(false);
    setErr(null);
    setAt(to);
    // Focus the step line so a screen reader hears the new question; scroll it into view.
    requestAnimationFrame(() => {
      head.current?.focus();
      head.current?.scrollIntoView?.({ block: "nearest" });
    });
  };

  async function submit() {
    if (busy) return;
    const missing = firstGap(steps, { ...s, allDays }, ctx);
    if (missing !== "review") return go(missing);
    setBusy(true);
    setErr(null);
    const r = await submitAll({ a, base, s: { ...s, allDays }, more, round }, { save: actions.save, stretch: actions.stretch, savePref: actions.savePref, askFixedDay: actions.askFixedDay });
    setBusy(false);
    router.refresh();
    if (!r.ok) return setErr(r.error);
    onDone(r.waits ? OPD_FORM.savedWait(a.maxRangeDays ?? 31) : OPD_FORM.saved);
  }

  const clipped = more.weekdays.length && round?.round ? roundAway(s.draft, round.round.openDates, round.round.maxUnavailable).clipped : false;

  return (
    <div className="flex min-w-0 flex-col gap-5" data-testid="opd-form-steps" data-step={at}>
      <p ref={head} tabIndex={-1} className="type-caption font-semibold text-muted-foreground outline-none" data-testid="opd-form-step-line" aria-live="polite">
        {OPD_FORM.stepOf(i + 1, steps.length)}
      </p>

      {at === "time" ? (
        <fieldset className="flex min-w-0 flex-col gap-3" data-testid="opd-step-time">
          <legend className="mb-2 type-h3">{OPD_FORM.timeQ}</legend>
          {a.canEditDetails ? (
            <div role="radiogroup" aria-label={OPD_FORM.timeQ} className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-3">
              {SHIFT_CHOICES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={s.shift === c.id}
                  onClick={() => set({ shift: c.id })}
                  className={cn(
                    "ds-press inline-flex min-h-12 items-center justify-center rounded-[var(--ds-radius)] border-[1.5px] px-4 text-center type-small font-semibold outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                    s.shift === c.id ? "border-foreground bg-foreground text-background" : "border-[var(--ds-card-line)] hover:border-foreground",
                  )}
                >
                  {timeLabel(c.id)}
                </button>
              ))}
            </div>
          ) : (
            <p className="type-body">{s.shift ? timeLabel(s.shift) : "Not chosen"}</p>
          )}
        </fieldset>
      ) : null}

      {at === "dates" ? (
        <fieldset className="flex min-w-0 flex-col gap-3" data-testid="opd-step-dates">
          <legend className="mb-1 type-h3">{OPD_FORM.datesQ}</legend>
          {a.canEdit && open.length ? (
            <>
              <p className="max-w-[60ch] type-small text-muted-foreground">{OPD_FORM.datesHelp}</p>
              <AwayCalendar open={open} value={s.draft} onChange={(draft) => set({ draft })} today={today} label={OPD_FORM.datesQ} idPrefix="opd-form-away" />
              <label className={cn("flex min-h-11 min-w-0 items-center gap-3 type-body", marked > 0 && "text-muted-foreground")} data-testid="opd-form-all-days">
                <input type="checkbox" className="size-5 shrink-0 accent-[var(--ds-ink,currentColor)]" checked={allDays} disabled={marked > 0} onChange={(e) => set({ allDays: e.target.checked })} data-testid="opd-form-all-days-box" />
                <span>{OPD_FORM.allDays}</span>
              </label>
            </>
          ) : (
            <p className="type-small text-muted-foreground">{a.canEdit ? OPD_FORM.noDatesLeft : "Dates away cannot be changed right now. Ask the admin if you need to."}</p>
          )}
        </fieldset>
      ) : null}

      {at === "more" ? (
        <div className="flex min-w-0 flex-col gap-6" data-testid="opd-step-more">
          <p className="type-h3">{OPD_FORM.moreQ}</p>
          {more.weekdays.length ? (
            <fieldset className="flex min-w-0 flex-col gap-2">
              <legend className={cn(labelClass, "mb-1")}>{OPD_FORM.daysQ}</legend>
              <p className="max-w-[60ch] type-small text-muted-foreground">{OPD_FORM.daysHelp}</p>
              <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3">
                {more.weekdays.map((d) => {
                  const on = s.weekdays.includes(d);
                  return (
                    <label key={d} className={cn("ds-press flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--ds-radius)] border-[1.5px] px-3 type-small font-semibold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring", on ? "border-foreground" : "border-[var(--ds-card-line)] hover:border-foreground")}>
                      <input type="checkbox" checked={on} onChange={(e) => set({ weekdays: e.target.checked ? [...s.weekdays, d] : s.weekdays.filter((y) => y !== d) })} className="size-5 shrink-0 accent-[var(--link)]" />
                      {WEEKDAYS[d]}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ) : null}
          {more.fixedDay ? (
            <fieldset className="flex min-w-0 flex-col gap-2">
              <legend className={cn(labelClass, "mb-1")}>{OPD_FORM.fixedQ}</legend>
              <p className="max-w-[60ch] type-small text-muted-foreground">{OPD_FORM.fixedHelp}</p>
              <div role="radiogroup" aria-label={OPD_FORM.fixedQ} className="grid min-w-0 grid-cols-4 gap-2 sm:grid-cols-7">
                {[null, 1, 2, 3, 4, 5, 6].map((d) => (
                  <button
                    key={String(d)}
                    type="button"
                    role="radio"
                    aria-checked={s.fixedDay === d}
                    onClick={() => set({ fixedDay: d })}
                    className={cn(
                      "ds-press inline-flex min-h-11 items-center justify-center rounded-[var(--ds-radius)] border-[1.5px] px-2 type-small font-semibold outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                      s.fixedDay === d ? "border-foreground bg-foreground text-background" : "border-[var(--ds-card-line)] hover:border-foreground",
                    )}
                  >
                    {d === null ? OPD_FORM.fixedNone : WEEKDAYS[d]!.slice(0, 3)}
                  </button>
                ))}
              </div>
              {s.fixedDay !== null ? (
                <label className="flex min-w-0 flex-col gap-1.5">
                  <span className={labelClass}>{OPD_FORM.fixedWhy}</span>
                  <input value={s.fixedWhy} onChange={(e) => set({ fixedWhy: e.target.value })} maxLength={300} className={fieldClass} />
                </label>
              ) : null}
            </fieldset>
          ) : null}
        </div>
      ) : null}

      {at === "review" ? (
        <div className="flex min-w-0 flex-col gap-3" data-testid="opd-step-review">
          <p className="type-h3">{OPD_FORM.review}</p>
          <dl className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {reviewLines({ ...s, allDays }, more, timeLabel).map((l) => (
              <Row
                key={l.label}
                label={l.label}
                value={l.value}
                action={
                  <button type="button" className={textButton} onClick={() => go(l.step)} data-testid={`opd-review-change-${l.step}`}>
                    {OPD_FORM.change}
                  </button>
                }
              />
            ))}
          </dl>
          {clipped && round?.round ? <p className="type-small text-muted-foreground">{OPD_FORM.roundClipped(round.round.maxUnavailable)}</p> : null}
        </div>
      ) : null}

      <div className={SAVE_BAR} data-save-bar>
        {err ? (
          <p role="alert" className="type-small text-status-alert-fg">
            {err}
          </p>
        ) : tried && gap ? (
          <p role="alert" className="type-small text-status-alert-fg" data-testid="opd-form-gap">
            {gap}
          </p>
        ) : null}
        <div className="flex min-w-0 flex-wrap gap-2">
          {i > 0 ? (
            <button type="button" className={quietButton} disabled={busy} onClick={() => go(steps[i - 1]!)} data-testid="opd-form-back">
              {OPD_FORM.back}
            </button>
          ) : onCancel ? (
            <button type="button" className={quietButton} onClick={onCancel}>
              Cancel
            </button>
          ) : null}
          {at === "review" ? (
            <button type="button" className={primaryButton} disabled={busy} onClick={() => void submit()} data-testid="opd-form-submit">
              {busy ? OPD_FORM.sending : OPD_FORM.submit}
            </button>
          ) : (
            <button
              type="button"
              className={primaryButton}
              onClick={() => {
                if (gap) return setTried(true);
                go(steps[i + 1]!);
              }}
              data-testid="opd-form-next"
            >
              {OPD_FORM.next}
            </button>
          )}
        </div>
      </div>
      {actions.tellAdmin ? <TellAdmin send={actions.tellAdmin} /> : null}
    </div>
  );
}
