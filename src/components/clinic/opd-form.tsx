"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { labelClass, textButton } from "@/components/ds/parts";
import type { ClinicBatchTimes, ClinicMyRound, ClinicMyTeam, ClinicOpdAvailability, ClinicOpdAvailabilityBody, ClinicOpdShift } from "@/lib/app-api/contract";
import { localDate } from "@/lib/clinic/time";
import { cn } from "@/lib/utils";
import { GroupShell, TickField } from "@/components/forms/kit";
import { KitForm, type Hows } from "@/components/forms/kit-form";
import type { StretchActions } from "./availability-form";
import { startDraft } from "./availability-form";
import { AwayCalendar } from "./away-calendar";
import { awayItems, marksIn, startAllDays, type AwayDraft } from "./away-cal";
import { WEEKDAYS } from "./format";
import { formView, fromTimePref, moreAsk, OPD_FORM, opdFields, opdHow, onceStretches, opdStart, opdState, readDates, roundAway, submitAll, toTimePref, writeDates } from "./opd-form-logic";
import type { Res } from "./result";
import { timeChoice } from "./round-format";
import { TellAdmin, type TellAdminSend } from "./tell-admin";

/**
 * The ONE student OPD form (questions and rules in ./opd-form-logic), on the
 * form kit: one question per screen, a check screen with Change, and Submit
 * saves everything at once. Used on the OPD page and in the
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

export function OpdForm({ a, round, team, actions, onSaved, times, draftKey = null }: { a: ClinicOpdAvailability; /** Unsent first answers wait under this name (one per student). */ draftKey?: string | null; round?: ClinicMyRound | null; team?: Team; actions: OpdFormActions; onSaved?: () => void; times?: ClinicBatchTimes | null }) {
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
        // Only a first answer waits: a change starts from what is saved, never from old marks.
        draftKey={view === "fill" && !a.shift ? draftKey : null}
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

function Steps({ a, round, team, actions, timeLabel, onCancel, onDone, draftKey }: { a: ClinicOpdAvailability; round?: ClinicMyRound | null; team?: Team; actions: OpdFormActions; timeLabel: (s: ClinicOpdShift) => string; onCancel?: () => void; onDone: (line: string) => void; draftKey: string | null }) {
  const router = useRouter();
  const more = React.useMemo(() => moreAsk(round, team), [round, team]);
  const [base] = React.useState<AwayDraft>(() => startDraft(a));
  const [once] = React.useState(onceStretches);
  const [first] = React.useState(() =>
    opdStart({
      shift: a.shift ?? fromTimePref(round?.pref?.timePref),
      draft: base,
      allDays: startAllDays(Boolean(a.shift), base),
      weekdays: (round?.pref?.weekdays ?? []).filter((d) => more.weekdays.includes(d)),
      fixedDay: null,
      fixedWhy: "",
    }),
  );
  const [today] = React.useState(() => localDate(Date.now()));
  const open = React.useMemo(() => a.openDates.filter((d) => d >= a.editableFrom && !a.blocked.includes(d)), [a.openDates, a.editableFrom, a.blocked]);
  const ctx = { askTime: a.canEditDetails, askAway: a.canEdit && open.length > 0, more };
  const rules = opdHow(ctx, timeLabel);
  const how: Hows = {
    ...rules,
    ...(ctx.askTime ? {} : { time: { ...rules.time, draw: (q) => <Fixed {...q} text={q.value ? timeLabel(q.value as ClinicOpdShift) : "Not chosen"} /> } }),
    dates: {
      ...rules.dates,
      draw: (q) => {
        if (!ctx.askAway) return <Fixed {...q} text={a.canEdit ? OPD_FORM.noDatesLeft : "Dates away cannot be changed right now. Ask the admin if you need to."} />;
        const { draft, allDays } = readDates(q.value);
        const marked = marksIn(draft);
        return (
          <GroupShell role="group" id={q.id} label={q.label} required={q.required} help={q.help} error={q.error}>
            <AwayCalendar open={open} value={draft} onChange={(d) => q.onChange(writeDates(d, allDays))} today={today} label={OPD_FORM.datesQ} idPrefix="opd-form-away" />
            <div className="mt-4">
              <TickField id={`${q.id}-all`} label={OPD_FORM.allDays} required disabled={marked > 0} value={allDays && marked === 0} onChange={(on) => q.onChange(writeDates(draft, on))} />
            </div>
          </GroupShell>
        );
      },
    },
  };
  return (
    <div className="flex w-full max-w-xl min-w-0 flex-col gap-5" data-testid="opd-form-steps">
      <KitForm
        fields={opdFields(ctx)}
        apart
        how={how}
        initial={first}
        draftKey={draftKey}
        sendLabel={OPD_FORM.submit}
        beforeSend={(v) => {
          const clipped = more.weekdays.length && round?.round ? roundAway(readDates(v.dates).draft, round.round.openDates, round.round.maxUnavailable).clipped : false;
          return clipped ? <p className="type-small text-muted-foreground">{OPD_FORM.roundClipped(round!.round!.maxUnavailable)}</p> : null;
        }}
        onClose={onCancel}
        onSend={async (v) => {
          const s = opdState(v);
          const stretch = actions.stretch ? await once(actions.stretch, s.draft.spans.filter((x) => !x.id)) : undefined;
          const r = await submitAll({ a, base, s, more, round }, { save: actions.save, stretch, savePref: actions.savePref, askFixedDay: actions.askFixedDay });
          if (!r.ok) return r;
          router.refresh();
          onDone(r.waits ? OPD_FORM.savedWait(a.maxRangeDays ?? 31) : OPD_FORM.saved);
          return { ok: true };
        }}
      />
      {actions.tellAdmin ? <TellAdmin send={actions.tellAdmin} /> : null}
    </div>
  );
}

/** A question that cannot be answered now: what stands, or why. */
function Fixed({ id, label, text }: { id: string; label: string; text: string }) {
  return (
    <GroupShell role="group" id={id} label={label} required>
      <p className="type-body">{text}</p>
    </GroupShell>
  );
}
