import { useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { waitsForInternet } from "@/api/online";
import { Button, Stone, SwitchRow, T, toast, WaitingForInternet } from "@/ds";
import { Shell } from "@/forms/kit";
import { KitForm, StepFooter, type Hows, type StepBar } from "@/forms/kit-form";
import { LoadSwap } from "@/motion";
import { space } from "@/theme";
import { clinicKeys } from "./api";
import { AwayCalendar } from "./away-calendar";
import { awayItems, marksIn, startAllDays, type AwayDraft } from "./away-cal";
import { todayIST } from "./logic";
import { formView, fromTimePref, moreAsk, OPD_FORM, opdFields, opdHow, onceStretches, opdStart, opdState, readDates, roundAway, startDraft, submitAll, toTimePref, writeDates, type SubmitDeps } from "./opd-form-logic";
import { planCalls } from "./plan-api";
import { roundCalls, roundKeys, timePrefLabel } from "./rounds";
import { TimeChoice } from "./screens/pref-part";
import { DEFAULT_TIMES, teamCalls, WEEKDAY_LONG } from "./teams";
import { TellAdmin } from "./tell-admin";

/**
 * The ONE student OPD form in the app (rules in ./opd-form-logic): on the OPD
 * screen, on the availability screen and in the must-fill pop-up. One
 * question per screen with Back and Next and "Step 1 of 4"; a review card
 * with Change per step; Submit saves everything at once. "Problem filling
 * this? Tell the admin" under every step.
 *
 * `pin`: the screen pins Back and Next (or Submit) at the bottom, so they are
 * always in reach without scrolling past the calendar.
 */

export { StepFooter, type StepBar };

type Team = (W.ClinicMyTeam & { mode?: "rotation" | "round" }) | null | undefined;

/**
 * The form needs the round and the team before its first question. Until both are here: the loading
 * shape, or without internet the usual offline line (never grey for ever, never a form with questions missing).
 */
export function OpdFormGate({ round, team, skeleton, children }: { round: UseQueryResult<unknown>; team: UseQueryResult<unknown>; skeleton: React.ReactNode; children: React.ReactNode }) {
  const offline = [round, team].filter(waitsForInternet);
  return (
    <LoadSwap ready={offline.length > 0 || (!round.isPending && !team.isPending)} skeleton={skeleton}>
      {offline.length ? <WaitingForInternet onRetry={() => offline.forEach((q) => void q.refetch())} /> : children}
    </LoadSwap>
  );
}

/** The calls the form uses (the real ones by default; tests pass their own). */
export const DEFAULT_DEPS: SubmitDeps = {
  save: (b) => planCalls.saveAvailability(b),
  addRange: (b) => planCalls.addRange(b),
  removeRange: (id) => planCalls.removeRange(id),
  savePref: (b) => roundCalls.savePref(b),
  askFixedDay: (b) => teamCalls.ask(b),
};

export function OpdForm({ a, round, team, onSaved, pin, deps = DEFAULT_DEPS, testID = "opd-form" }: { a: W.ClinicOpdAvailability; round?: W.ClinicMyRound | null; team?: Team; onSaved?: () => void; pin?: (bar: StepBar | null) => void; deps?: SubmitDeps; testID?: string }) {
  const view = formView(a, round);
  const [editing, setEditing] = React.useState(view === "fill");
  // Just sent: the summary shows (with Change) even before the fresh answers arrive.
  const [sent, setSent] = React.useState(false);
  const times = round?.round?.times ?? team?.times ?? DEFAULT_TIMES;
  const timeLabel = (s: W.ClinicOpdShift) => timePrefLabel(toTimePref(s), times);
  const stepsShown = view !== "notYet" && view !== "locked" && (editing || (view === "fill" && !sent));
  React.useEffect(() => {
    if (!stepsShown) pin?.(null);
  }, [pin, stepsShown]);
  React.useEffect(() => () => pin?.(null), [pin]);

  if (view === "notYet") {
    return (
      <Box testID={testID}>
        <T tone="muted" testID={`${testID}-not-yet`}>
          {OPD_FORM.notYet}
        </T>
      </Box>
    );
  }
  if (!stepsShown) {
    return (
      <Box testID={testID}>
        <Summary a={a} round={round} timeLabel={timeLabel} testID={testID} />
        {view === "locked" ? (
          <T v="bodyStrong" testID={`${testID}-locked`}>
            {OPD_FORM.locked}
          </T>
        ) : (
          <Button kind="quiet" label={OPD_FORM.change} onPress={() => { setSent(false); setEditing(true); }} testID={`${testID}-change`} />
        )}
        <TellAdmin />
      </Box>
    );
  }
  return (
    <Box testID={testID}>
      <Steps
        a={a}
        round={round}
        team={team}
        deps={deps}
        timeLabel={timeLabel}
        pin={pin}
        testID={testID}
        onCancel={view === "summary" ? () => setEditing(false) : undefined}
        onDone={() => {
          setEditing(false);
          setSent(true);
          onSaved?.();
        }}
      />
    </Box>
  );
}

function Box({ children, testID }: { children: React.ReactNode; testID: string }) {
  return (
    <View style={{ gap: space[4] }} testID={testID}>
      <T v="h3" accessibilityRole="header">
        {OPD_FORM.title}
      </T>
      {children}
    </View>
  );
}

function Row({ label, value, action }: { label: string; value: string; action?: React.ReactNode }) {
  return (
    <View style={{ gap: 2, paddingVertical: space[2] }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[2] }}>
        <T v="small" tone="muted" style={{ flex: 1 }}>
          {label}
        </T>
        {action}
      </View>
      <T>{value}</T>
    </View>
  );
}

/** The saved answers on one card. */
function Summary({ a, round, timeLabel, testID }: { a: W.ClinicOpdAvailability; round?: W.ClinicMyRound | null; timeLabel: (s: W.ClinicOpdShift) => string; testID: string }) {
  const items = awayItems(startDraft(a));
  const pref = round?.round ? round.pref : null;
  return (
    <Stone testID={`${testID}-summary`}>
      <View>
        <Row label="Time" value={a.shift ? timeLabel(a.shift) : "Not chosen"} />
        <Row label={OPD_FORM.datesQ} value={items.length ? items.map((i) => (i.status === "pending" ? `${i.words} (${OPD_FORM.wait})` : i.words)).join(", ") : OPD_FORM.noAway} />
        {pref?.weekdays.length ? <Row label={OPD_FORM.daysQ} value={pref.weekdays.map((d) => WEEKDAY_LONG[d]).join(", ")} /> : null}
      </View>
    </Stone>
  );
}

/** The questions, on the form kit. Without `pin` the bar sits under them. */
function Steps({ a, round, team, deps, timeLabel, pin, testID, onCancel, onDone }: { a: W.ClinicOpdAvailability; round?: W.ClinicMyRound | null; team?: Team; deps: SubmitDeps; timeLabel: (s: W.ClinicOpdShift) => string; pin?: (bar: StepBar | null) => void; testID: string; onCancel?: () => void; onDone: () => void }) {
  const qc = useQueryClient();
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
  const [own, setOwn] = React.useState<StepBar | null>(null);
  const today = todayIST();
  const open = React.useMemo(() => a.openDates.filter((d) => (!a.editableFrom || d >= a.editableFrom) && !a.blocked.includes(d)), [a]);
  const ctx = { askTime: a.canEditDetails, askAway: a.canEdit && open.length > 0, more };
  const rules = opdHow(ctx, timeLabel);
  const how: Hows = {
    ...rules,
    time: {
      ...rules.time,
      draw: (q) => (
        <Shell label={q.label} required big error={q.error}>
          {ctx.askTime ? <TimeChoice value={q.value ? toTimePref(q.value as W.ClinicOpdShift) : null} times={round?.round?.times ?? team?.times ?? DEFAULT_TIMES} onChange={(t) => q.onChange(fromTimePref(t) ?? "")} /> : <T>{q.value ? timeLabel(q.value as W.ClinicOpdShift) : "Not chosen"}</T>}
        </Shell>
      ),
    },
    dates: {
      ...rules.dates,
      draw: (q) => {
        const { draft, allDays } = readDates(q.value);
        const marked = marksIn(draft);
        return (
          <Shell label={q.label} required big help={q.help} error={q.error}>
            {ctx.askAway ? (
              <>
                <AwayCalendar open={open} value={draft} onChange={(d) => q.onChange(writeDates(d, allDays))} today={today} testID={`${testID}-away`} />
                <SwitchRow title={OPD_FORM.allDays} meta={marked > 0 ? OPD_FORM.allDaysBusy : undefined} value={allDays && marked === 0} disabled={marked > 0} onChange={(on) => q.onChange(writeDates(draft, on))} testID={`${testID}-all-days`} />
              </>
            ) : (
              <T v="small" tone="muted">
                {a.canEdit ? OPD_FORM.noDatesLeft : OPD_FORM.closed}
              </T>
            )}
          </Shell>
        );
      },
    },
  };
  return (
    <View style={{ gap: space[5] }} testID={`${testID}-steps`}>
      <KitForm
        fields={opdFields(ctx)}
        apart
        how={how}
        initial={first}
        // Only a first answer waits on the phone: a change starts from what is saved, never from old marks.
        draftKey={!a.shift ? "opd-form" : null}
        sendLabel={OPD_FORM.submit}
        sendingLabel={OPD_FORM.sending}
        beforeSend={(v) =>
          more.weekdays.length && round?.round && roundAway(readDates(v.dates).draft, round.round.openDates, round.round.maxUnavailable).clipped ? (
            <T v="small" tone="muted">
              {OPD_FORM.roundClipped(round.round.maxUnavailable)}
            </T>
          ) : null
        }
        onClose={onCancel}
        onSend={async (v) => {
          const s = opdState(v);
          const r = await submitAll({ a, base, s, more, round }, await once(deps, s.draft.spans.filter((x) => !x.id)));
          void qc.invalidateQueries({ queryKey: clinicKeys.all });
          void qc.invalidateQueries({ queryKey: roundKeys.mine });
          if (!r.ok) return r;
          toast.show(r.waits ? OPD_FORM.savedWait(a.maxRangeDays ?? 31) : OPD_FORM.saved);
          onDone();
          return { ok: true };
        }}
        pin={pin ?? setOwn}
        testID={testID}
      />
      {!pin && own ? <StepFooter bar={own} testID={testID} /> : null}
      <TellAdmin />
    </View>
  );
}
