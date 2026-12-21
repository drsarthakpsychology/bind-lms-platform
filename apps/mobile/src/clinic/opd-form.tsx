import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { Button, Field, Stone, SwitchRow, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Press } from "@/motion";
import { space, useTheme } from "@/theme";
import { clinicKeys } from "./api";
import { AwayCalendar } from "./away-calendar";
import { awayItems, marksIn, startAllDays, type AwayDraft } from "./away-cal";
import { todayIST } from "./logic";
import { firstGap, formView, fromTimePref, moreAsk, OPD_FORM, reviewLines, roundAway, startDraft, stepGap, stepsFor, submitAll, toTimePref, type FormState, type FormStep, type SubmitDeps } from "./opd-form-logic";
import { planCalls } from "./plan-api";
import { roundCalls, roundKeys, timePrefLabel } from "./rounds";
import { TimeChoice } from "./screens/pref-part";
import { DEFAULT_TIMES, teamCalls, WEEKDAY_LONG, WEEKDAY_SHORT } from "./teams";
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

export type StepBar = { line: { text: string; alert: boolean } | null; back: (() => void) | null; backLabel: string; primary: { label: string; busy: boolean; onPress: () => void; testID: string } };

type Team = (W.ClinicMyTeam & { mode?: "rotation" | "round" }) | null | undefined;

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

/** A row of choices that look the same as the time choice (one picked). */
function Pick<T extends string | number | null>({ options, value, onChange, label, testID }: { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string; testID: string }) {
  const c = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
      {options.map((o) => {
        const on = value === o.id;
        return (
          <Press
            key={String(o.id)}
            testID={`${testID}-${String(o.id)}`}
            accessibilityRole="radio"
            accessibilityState={{ selected: on, checked: on }}
            accessibilityLabel={o.label}
            feel="select"
            scale={0.94}
            onPress={() => onChange(o.id)}
            innerStyle={{ minHeight: 44, minWidth: 56, paddingHorizontal: space[3], borderRadius: 22, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: on ? c.ink : c.cardLine, backgroundColor: on ? c.ink : "transparent" }}
          >
            <T v="small" style={{ color: on ? c.bg : c.ink }}>
              {o.label}
            </T>
          </Press>
        );
      })}
    </View>
  );
}

function Steps({ a, round, team, deps, timeLabel, pin, testID, onCancel, onDone }: { a: W.ClinicOpdAvailability; round?: W.ClinicMyRound | null; team?: Team; deps: SubmitDeps; timeLabel: (s: W.ClinicOpdShift) => string; pin?: (bar: StepBar | null) => void; testID: string; onCancel?: () => void; onDone: () => void }) {
  const qc = useQueryClient();
  const c = useTheme();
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
  const today = todayIST();
  const open = React.useMemo(() => a.openDates.filter((d) => (!a.editableFrom || d >= a.editableFrom) && !a.blocked.includes(d)), [a]);
  const ctx = { askTime: a.canEditDetails, askAway: a.canEdit && open.length > 0, more };
  const i = steps.indexOf(at);
  const marked = marksIn(s.draft);
  const allDays = s.allDays && marked === 0;
  const cur = { ...s, allDays };
  const gap = stepGap(at, cur, ctx);
  const set = (p: Partial<FormState>) => setS((x) => ({ ...x, ...p }));
  const go = (to: FormStep) => {
    setTried(false);
    setErr(null);
    setAt(to);
  };

  const submit = async () => {
    if (busy) return;
    const missing = firstGap(steps, cur, ctx);
    if (missing !== "review") return go(missing);
    setBusy(true);
    setErr(null);
    const r = await submitAll({ a, base, s: cur, more, round }, deps);
    setBusy(false);
    void qc.invalidateQueries({ queryKey: clinicKeys.all });
    void qc.invalidateQueries({ queryKey: roundKeys.mine });
    if (!r.ok) {
      haptic.warn();
      return setErr(r.error);
    }
    haptic.success();
    toast.show(r.waits ? OPD_FORM.savedWait(a.maxRangeDays ?? 31) : OPD_FORM.saved);
    onDone();
  };

  const onNext = () => {
    if (gap) {
      haptic.warn();
      return setTried(true);
    }
    go(steps[i + 1]!);
  };
  const line = err ? { text: err, alert: true } : tried && gap ? { text: gap, alert: true } : null;
  const back = i > 0 ? () => go(steps[i - 1]!) : (onCancel ?? null);
  const backLabel = i > 0 ? OPD_FORM.back : "Cancel";
  // The pinned bar always runs the latest handlers.
  const submitRef = React.useRef(submit);
  const nextRef = React.useRef(onNext);
  const backRef = React.useRef(back);
  const primary = at === "review" ? { label: busy ? OPD_FORM.sending : OPD_FORM.submit, busy, onPress: () => void submitRef.current(), testID: `${testID}-submit` } : { label: OPD_FORM.next, busy: false, onPress: () => nextRef.current(), testID: `${testID}-next` };
  React.useLayoutEffect(() => {
    submitRef.current = submit;
    nextRef.current = onNext;
    backRef.current = back;
  });
  const hasBack = Boolean(back);
  React.useEffect(() => {
    pin?.({ line, back: hasBack ? () => backRef.current?.() : null, backLabel, primary: { ...primary } });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the bar changes with these; the handlers are read through refs
  }, [pin, at, busy, line?.text, hasBack, backLabel]);

  const clipped = more.weekdays.length && round?.round ? roundAway(s.draft, round.round.openDates, round.round.maxUnavailable).clipped : false;

  return (
    <View style={{ gap: space[5] }} testID={`${testID}-steps`}>
      <T v="caption" tone="muted" testID={`${testID}-step-line`} accessibilityLiveRegion="polite">
        {OPD_FORM.stepOf(i + 1, steps.length)}
      </T>

      {at === "time" ? (
        <View style={{ gap: space[3] }} testID={`${testID}-step-time`}>
          <T v="h2" accessibilityRole="header">
            {OPD_FORM.timeQ}
          </T>
          {a.canEditDetails ? <TimeChoice value={s.shift ? toTimePref(s.shift) : null} times={round?.round?.times ?? team?.times ?? DEFAULT_TIMES} onChange={(t) => set({ shift: fromTimePref(t) })} /> : <T>{s.shift ? timeLabel(s.shift) : "Not chosen"}</T>}
        </View>
      ) : null}

      {at === "dates" ? (
        <View style={{ gap: space[3] }} testID={`${testID}-step-dates`}>
          <T v="h2" accessibilityRole="header">
            {OPD_FORM.datesQ}
          </T>
          {a.canEdit && open.length ? (
            <>
              <T v="small" tone="muted">
                {OPD_FORM.datesHelp}
              </T>
              <AwayCalendar open={open} value={s.draft} onChange={(draft) => set({ draft })} today={today} testID={`${testID}-away`} />
              <SwitchRow title={OPD_FORM.allDays} meta={marked > 0 ? OPD_FORM.allDaysBusy : undefined} value={allDays} disabled={marked > 0} onChange={(v) => set({ allDays: v })} testID={`${testID}-all-days`} />
            </>
          ) : (
            <T v="small" tone="muted">
              {a.canEdit ? OPD_FORM.noDatesLeft : OPD_FORM.closed}
            </T>
          )}
        </View>
      ) : null}

      {at === "more" ? (
        <View style={{ gap: space[5] }} testID={`${testID}-step-more`}>
          <T v="h2" accessibilityRole="header">
            {OPD_FORM.moreQ}
          </T>
          {more.weekdays.length ? (
            <View style={{ gap: space[2] }}>
              <T v="bodyStrong">{OPD_FORM.daysQ}</T>
              <T v="small" tone="muted">
                {OPD_FORM.daysHelp}
              </T>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
                {more.weekdays.map((d) => {
                  const on = s.weekdays.includes(d);
                  return (
                    <Press
                      key={d}
                      testID={`${testID}-day-${d}`}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: on }}
                      accessibilityLabel={WEEKDAY_LONG[d]}
                      feel="select"
                      scale={0.94}
                      onPress={() => set({ weekdays: on ? s.weekdays.filter((x) => x !== d) : [...s.weekdays, d].sort((x, y) => x - y) })}
                      innerStyle={{ minHeight: 44, minWidth: 56, paddingHorizontal: space[3], borderRadius: 22, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: on ? c.ink : c.cardLine, backgroundColor: on ? c.ink : "transparent" }}
                    >
                      <T v="small" style={{ color: on ? c.bg : c.ink }}>
                        {WEEKDAY_SHORT[d]}
                      </T>
                    </Press>
                  );
                })}
              </View>
            </View>
          ) : null}
          {more.fixedDay ? (
            <View style={{ gap: space[2] }}>
              <T v="bodyStrong">{OPD_FORM.fixedQ}</T>
              <T v="small" tone="muted">
                {OPD_FORM.fixedHelp}
              </T>
              <Pick<number | null> label={OPD_FORM.fixedQ} testID={`${testID}-fixed`} value={s.fixedDay} onChange={(v) => set({ fixedDay: v })} options={[{ id: null, label: OPD_FORM.fixedNone }, ...[1, 2, 3, 4, 5, 6].map((d) => ({ id: d as number | null, label: WEEKDAY_SHORT[d]! }))]} />
              {s.fixedDay !== null ? <Field label={OPD_FORM.fixedWhy} value={s.fixedWhy} onChangeText={(t: string) => set({ fixedWhy: t })} maxLength={300} testID={`${testID}-fixed-why`} /> : null}
            </View>
          ) : null}
        </View>
      ) : null}

      {at === "review" ? (
        <View style={{ gap: space[3] }} testID={`${testID}-step-review`}>
          <T v="h2" accessibilityRole="header">
            {OPD_FORM.review}
          </T>
          <Stone>
            <View>
              {reviewLines(cur, more, timeLabel).map((l) => (
                <Row key={l.label} label={l.label} value={l.value} action={<Button kind="text" small full={false} label={OPD_FORM.change} onPress={() => go(l.step)} testID={`${testID}-change-${l.step}-${l.label === "Same day every week" ? "fixed" : "x"}`} />} />
              ))}
            </View>
          </Stone>
          {clipped && round?.round ? (
            <T v="small" tone="muted">
              {OPD_FORM.roundClipped(round.round.maxUnavailable)}
            </T>
          ) : null}
        </View>
      ) : null}

      {pin ? null : <StepFooter bar={{ line, back, backLabel, primary }} testID={testID} />}
      <TellAdmin />
    </View>
  );
}

/** Back and Next (or Submit), with the line saying what is missing. Pinned at the bottom by the screen, or inline. */
export function StepFooter({ bar, testID = "opd-form" }: { bar: StepBar; testID?: string }) {
  return (
    <View style={{ gap: space[2] }} testID={`${testID}-bar`}>
      {bar.line ? (
        <T v="small" tone={bar.line.alert ? "alert" : "muted"} accessibilityRole={bar.line.alert ? "alert" : undefined} testID={`${testID}-gap`}>
          {bar.line.text}
        </T>
      ) : null}
      <View style={{ flexDirection: "row", gap: space[2] }}>
        {bar.back ? (
          <View style={{ flex: 1 }}>
            <Button kind="quiet" label={bar.backLabel} disabled={bar.primary.busy} onPress={bar.back} testID={`${testID}-back`} />
          </View>
        ) : null}
        <View style={{ flex: 2 }}>
          <Button label={bar.primary.label} busy={bar.primary.busy} needsServer={bar.primary.testID.endsWith("submit")} onPress={bar.primary.onPress} testID={bar.primary.testID} />
        </View>
      </View>
    </View>
  );
}
