import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { BackBar, Button, EmptyState, OwnHeader, Screen, Skeleton, Stone, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { AreaProvider, space } from "@/theme";
import { clinicKeys, useOpd } from "../api";
import { DateGrid } from "../date-grid";
import { ClinicLoaded } from "../loaded";
import { addDays, daysBetween, todayIST } from "../logic";
import { canTakeBack, durationLabel, DURATIONS, RANGE_STATE, rangeLine, SHIFT_NAME } from "../plan";
import { RangeSheet } from "../range-pick";
import { Line, StoneList } from "../ui";
import { planCalls } from "../plan-api";
import { DEFAULT_TIMES } from "../teams";
import { Pills, Stepper } from "../admin/kit";
import type { OpdPage } from "../contract";
import { NOT_SET_UP } from "./plan-part";
import { Sub, TimeChoice } from "./pref-part";

export const AVAIL_WORDS = {
  ranges: "Away for a week or more",
  rangesHelp: (max: number) => `Pick the first and last day. More than ${max} days in a row away, with any days away next to it, waits for the admin's OK.`,
  addRange: "Add days away",
  rangeSaved: (r: W.ClinicOpdAwayRange | null, line: string) => (r?.status === "pending" ? `Sent to the admin: ${line}. It counts once they approve.` : `Saved: ${line}.`),
  title: "Your OPD availability",
  length: "How long is your internship?",
  weeks: "How many weeks?",
  time: "Which time suits you?",
  away: "Dates you cannot come",
  awayHelp: "OPD runs Monday to Saturday. Tap any date you are away.",
  once: "You set how long and which time once. After that, ask the admin to change them.",
  fixed: "Ask the admin to change how long or which time.",
  closed: "Dates away cannot be changed right now. Ask the admin if you need to.",
  noDates: "No OPD dates to mark yet.",
  pickLength: "Choose how long your internship is.",
  pickTime: "Choose a time of day.",
  saved: (editableFrom: string, today: string) => {
    const n = editableFrom ? daysBetween(today, editableFrom) : 0;
    return n > 0 ? `Saved. You can add dates you are away until ${n} ${n === 1 ? "day" : "days"} before.` : "Saved.";
  },
};

const LENGTHS = DURATIONS.map((k) => ({ id: k, name: k === "other" ? "Other" : durationLabel(k, null) }));
/** The form keeps "either" (the time choice's word); the server calls it "both". */
const toShift = (t: W.ClinicTimePref | null): W.ClinicOpdShift | null => (t === "either" ? "both" : t);
const toPref = (s: W.ClinicOpdShift | null): W.ClinicTimePref | null => (s === "both" ? "either" : s);

/** What the Save button sends: length and time only while they can still be set; dates away from the first editable date on. */
export function availabilityBody(a: W.ClinicOpdAvailability, d: { durationKey: W.ClinicOpdDurationKey | null; weeks: number; shift: W.ClinicOpdShift | null; away: string[] }, cohortId?: string | null): { body: W.ClinicOpdAvailabilityBody } | { error: string } {
  const body: W.ClinicOpdAvailabilityBody = cohortId ? { cohortId } : {};
  if (a.canEditDetails) {
    if (!d.durationKey) return { error: AVAIL_WORDS.pickLength };
    if (!d.shift) return { error: AVAIL_WORDS.pickTime };
    body.durationKey = d.durationKey;
    body.durationWeeks = d.durationKey === "other" ? d.weeks : null;
    body.shift = d.shift;
  }
  if (a.canEdit) body.away = d.away.filter((x) => !a.editableFrom || x >= a.editableFrom).sort();
  return { body };
}

/** The availability form itself (also inside the OPD preferences pop-up). `onSaved` runs after a save that worked. */
export function Form({ p, onSaved }: { p: OpdPage; onSaved?: () => void }) {
  const plan = p.plan!;
  const a = plan.availability;
  const qc = useQueryClient();
  const today = todayIST();
  const [durationKey, setDurationKey] = React.useState<W.ClinicOpdDurationKey | null>(a.durationKey);
  const [weeks, setWeeks] = React.useState(a.durationWeeks ?? 6);
  const [shift, setShift] = React.useState<W.ClinicOpdShift | null>(a.shift);
  const [away, setAway] = React.useState<string[]>(a.away);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  // Only dates still open to change can be tapped; dates the admin blocked are not offered.
  const open = React.useMemo(() => a.openDates.filter((x) => (!a.editableFrom || x >= a.editableFrom) && !a.blocked.includes(x)), [a]);
  const changed = durationKey !== a.durationKey || shift !== a.shift || (durationKey === "other" && weeks !== a.durationWeeks) || away.join() !== a.away.join();
  const save = async () => {
    const r = availabilityBody(a, { durationKey, weeks, shift, away }, null);
    if ("error" in r) {
      haptic.warn();
      return setError(r.error);
    }
    setError(null);
    setBusy(true);
    try {
      const next = await planCalls.saveAvailability(r.body);
      qc.setQueryData(clinicKeys.opd, next);
      haptic.success();
      toast.show(AVAIL_WORDS.saved(next.plan?.availability.editableFrom ?? a.editableFrom, today));
      void qc.invalidateQueries({ queryKey: clinicKeys.all });
      onSaved?.();
    } catch (e) {
      haptic.warn();
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={{ gap: space[5] }}>
      {a.canEditDetails ? (
        <>
          <View style={{ gap: space[2] }}>
            <Pills label={AVAIL_WORDS.length} options={LENGTHS} value={durationKey} onChange={setDurationKey} testID="avail-length" />
            {durationKey === "other" ? (
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <T v="small" tone="muted">
                  {AVAIL_WORDS.weeks}
                </T>
                <Stepper label={AVAIL_WORDS.weeks} value={weeks} onChange={setWeeks} min={1} max={52} testID="avail-weeks" />
              </View>
            ) : null}
          </View>
          <Sub title={AVAIL_WORDS.time}>
            <TimeChoice value={toPref(shift)} times={DEFAULT_TIMES} onChange={(t) => setShift(toShift(t))} />
          </Sub>
          <T v="small" tone="muted" testID="avail-once">
            {AVAIL_WORDS.once}
          </T>
        </>
      ) : (
        <Stone quiet testID="avail-fixed">
          <View style={{ gap: 2 }}>
            <T v="bodyStrong">{[a.durationKey ? `Internship: ${durationLabel(a.durationKey, a.durationWeeks)}` : "", a.shift ? `Time: ${SHIFT_NAME[a.shift].toLowerCase()}` : ""].filter(Boolean).join(". ") || "Internship details are with the admin."}</T>
            <T v="small" tone="muted">
              {AVAIL_WORDS.fixed}
            </T>
          </View>
        </Stone>
      )}
      <Sub title={AVAIL_WORDS.away} help={a.canEdit && open.length ? AVAIL_WORDS.awayHelp : undefined}>
        {!a.canEdit ? (
          <T v="small" tone="muted">
            {AVAIL_WORDS.closed}
          </T>
        ) : open.length ? (
          <DateGrid from={open[0]!} to={open[open.length - 1]!} open={open} picked={away.filter((x) => open.includes(x))} onChange={(next) => setAway([...away.filter((x) => !open.includes(x)), ...next].sort())} testID="avail-away" />
        ) : (
          <T v="small" tone="muted">
            {AVAIL_WORDS.noDates}
          </T>
        )}
      </Sub>
      {a.ranges ? <Stretches a={a} /> : null}
      {error ? (
        <T v="small" tone="alert" accessibilityRole="alert" testID="avail-error">
          {error}
        </T>
      ) : null}
      {a.canEdit || a.canEditDetails ? <Button label={busy ? "Saving" : "Save"} busy={busy} needsServer disabled={!changed && !a.canEditDetails} onPress={() => void save()} testID="avail-save" /> : null}
    </View>
  );
}

/**
 * Away for a week or more: each stretch with where it stands (counted, waiting
 * for the admin, not approved), a way to add one on a calendar, and Take back
 * while it is allowed (with Undo, which sends the same stretch again).
 */
function Stretches({ a }: { a: W.ClinicOpdAvailability }) {
  const qc = useQueryClient();
  const [adding, setAdding] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const max = a.maxRangeDays ?? 31;
  const ranges = a.ranges ?? [];
  const keep = (plan: W.ClinicMyOpdPlan | null) => {
    if (plan) qc.setQueryData<OpdPage>(clinicKeys.opd, (old) => (old ? { ...old, plan } : old));
    void qc.invalidateQueries({ queryKey: clinicKeys.all });
  };
  const add = async (from: string, to: string, reason: string, again = false) => {
    setBusy(true);
    try {
      const r = await planCalls.addRange({ from, to, ...(reason ? { reason } : {}) });
      haptic.success();
      setAdding(false);
      keep(r.plan);
      toast.show(again ? `Undone. ${AVAIL_WORDS.rangeSaved(r.range, rangeLine({ from, to }))}` : AVAIL_WORDS.rangeSaved(r.range, rangeLine({ from, to })));
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  const takeBack = async (g: W.ClinicOpdAwayRange) => {
    // One press, one take back: a second tap while it is on its way does nothing.
    if (busy) return;
    setBusy(true);
    try {
      const r = await planCalls.removeRange(g.id);
      haptic.success();
      keep(r.plan);
      toast.show(`Taken back: ${rangeLine(g)}.`, { action: { label: "Undo", onPress: () => void add(g.from, g.to, g.reason ?? "", true) } });
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sub title={AVAIL_WORDS.ranges} help={a.canEdit ? AVAIL_WORDS.rangesHelp(max) : undefined}>
      {ranges.length ? (
        <StoneList testID="avail-ranges">
          {ranges.map((g) => (
            <Line key={g.id} testID={`avail-range-${g.id}`}>
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <T v="bodyStrong" num>
                  {rangeLine(g)}
                </T>
                <T v="small" tone={g.status === "declined" ? "alert" : "muted"} testID={`avail-range-${g.id}-state`}>
                  {RANGE_STATE[g.status]}
                </T>
              </View>
              {a.canEdit && canTakeBack(g, a.editableFrom) ? <Button small kind="text" full={false} label="Take back" disabled={busy} onPress={() => void takeBack(g)} testID={`avail-range-${g.id}-back`} /> : null}
            </Line>
          ))}
        </StoneList>
      ) : null}
      {a.canEdit && a.editableFrom ? <Button kind="quiet" label={AVAIL_WORDS.addRange} onPress={() => setAdding(true)} testID="avail-range-add" /> : null}
      {adding ? <RangeSheet open title={AVAIL_WORDS.addRange} first={a.editableFrom} last={addDays(a.editableFrom, 182)} max={max} others={[...ranges.filter((g) => g.status !== "declined"), ...a.away.map((d) => ({ from: d, to: d }))]} busy={busy} onClose={() => setAdding(false)} onSave={(f, t, r) => void add(f, t, r)} testID="avail-range-sheet" /> : null}
    </Sub>
  );
}

/** Your OPD availability: internship length and time of day (set once), and the dates you cannot come. */
export function AvailabilityScreen() {
  const q = useOpd();
  return (
    <AreaProvider area="home">
      <OwnHeader />
      <Screen area="home" safeTop plain top={<BackBar home="/clinic/opd" />} title={AVAIL_WORDS.title} testID="clinic-availability" onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
        <ClinicLoaded q={q} what="your OPD availability" skeleton={<Skeleton h={320} r={26} />}>
          {(p: OpdPage) => (p.plan ? <Form key={p.plan.availability.editableFrom} p={p} /> : <EmptyState mood="soon" title={NOT_SET_UP.title} body={NOT_SET_UP.body} testID="avail-off" />)}
        </ClinicLoaded>
      </Screen>
    </AreaProvider>
  );
}
