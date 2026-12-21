import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { BackBar, Button, EmptyState, OwnHeader, Screen, Skeleton, Stone, SwitchRow, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { AreaProvider, space } from "@/theme";
import { clinicKeys, useOpd } from "../api";
import { AwayCalendar } from "../away-calendar";
import { asDays, awayItems, draftChanged, draftFrom, formGaps, FORM_WORDS, marksIn, savePlan, startAllDays, type AwayDraft } from "../away-cal";
import { TellAdmin } from "../tell-admin";
import { ClinicLoaded } from "../loaded";
import { addDays, daysBetween, todayIST } from "../logic";
import { canTakeBack, rangeDays, SHIFT_NAME } from "../plan";
import { planCalls } from "../plan-api";
import { DEFAULT_TIMES } from "../teams";
import type { OpdPage } from "../contract";
import { NOT_SET_UP } from "./plan-part";
import { Sub, TimeChoice } from "./pref-part";

export const AVAIL_WORDS = {
  locked: "Choices are locked. Ask the admin to change.",
  long: (max: number) => `More than ${max} days in a row waits for the admin's OK.`,
  waits: (max: number) => `Saved. More than ${max} days in a row waits for the admin's OK.`,
  title: "Your OPD availability",
  time: "Morning or evening?",
  away: "Dates you cannot come",
  once: "You can change this until the last day the admin set.",
  fixed: "Ask the admin to change it.",
  closed: "Dates away cannot be changed right now. Ask the admin if you need to.",
  noDates: "No OPD dates to mark yet.",
  pickTime: "Choose morning or evening.",
  saved: (editableFrom: string, today: string) => {
    const n = editableFrom ? daysBetween(today, editableFrom) : 0;
    return n > 0 ? `Saved. You can add dates you are away until ${n} ${n === 1 ? "day" : "days"} before.` : "Saved.";
  },
};

/** A stretch is picked inside the cohort's OPD dates (as the admin set them), from the first date that can still change. */
export const opdFirst = (a: Pick<W.ClinicOpdAvailability, "openDates" | "editableFrom">) => a.openDates.find((d) => !a.editableFrom || d >= a.editableFrom) ?? a.editableFrom;
export const opdLast = (a: Pick<W.ClinicOpdAvailability, "openDates" | "editableFrom">) => (a.openDates.length ? a.openDates[a.openDates.length - 1]! : addDays(a.editableFrom, 182));

/** The form keeps "either" (the time choice's word); the server calls it "both". */
const toShift = (t: W.ClinicTimePref | null): W.ClinicOpdShift | null => (t === "either" ? "both" : t);
const toPref = (s: W.ClinicOpdShift | null): W.ClinicTimePref | null => (s === "both" ? "either" : s);

/** What the Save button sends: the time of day only while it can still be set; dates away from the first editable date on. */
export function availabilityBody(a: W.ClinicOpdAvailability, d: { shift: W.ClinicOpdShift | null; away: string[] }, cohortId?: string | null): { body: W.ClinicOpdAvailabilityBody } | { error: string } {
  const body: W.ClinicOpdAvailabilityBody = cohortId ? { cohortId } : {};
  if (a.canEditDetails) {
    // Students answer only morning or evening; the internship length is the admin's (20 Dec 2026).
    if (!d.shift) return { error: AVAIL_WORDS.pickTime };
    body.shift = d.shift;
  }
  if (a.canEdit) body.away = d.away.filter((x) => !a.editableFrom || x >= a.editableFrom).sort();
  return { body };
}

/** The draft the calendar starts from: single days that can still change, and my stretches (an old declined one is left out). */
export function startDraft(a: W.ClinicOpdAvailability): AwayDraft {
  const open = (d: string) => !a.editableFrom || d >= a.editableFrom;
  const ranges = (a.ranges ?? []).filter((g) => g.status !== "declined" || open(g.to));
  return draftFrom(a.away.filter(open), ranges, (g) => canTakeBack(g as W.ClinicOpdAwayRange, a.editableFrom));
}

/**
 * The availability form itself (also inside the must-fill pop-up), in this
 * order: the dates you cannot come (one calendar for single days and
 * stretches), then morning or evening, then Save. Save sends the stretches
 * taken off, then the time and single days, then the new stretches, each as
 * the server already takes them. An older server with no stretches gets
 * every day as a single day. `onSaved` runs after a save that worked.
 *
 * `pin`: the screen pins Save at the bottom (always in reach, never below a
 * long scroll); the form hands it what the button needs and leaves its own out.
 */
export type SaveBar = { busy: boolean; disabled: boolean; error: string | null; onPress: () => void };

export function Form({ p, onSaved, pin }: { p: OpdPage; onSaved?: () => void; pin?: (bar: SaveBar | null) => void }) {
  const plan = p.plan!;
  const a = plan.availability;
  const qc = useQueryClient();
  const today = todayIST();
  const [shift, setShift] = React.useState<W.ClinicOpdShift | null>(a.shift);
  const [base, setBase] = React.useState<AwayDraft>(() => startDraft(a));
  const [draft, setDraft] = React.useState<AwayDraft>(base);
  const [tick, setTick] = React.useState(() => startAllDays(Boolean(a.shift), base));
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  // Only dates still open to change can be tapped; dates the admin blocked are not offered.
  const open = React.useMemo(() => a.openDates.filter((x) => (!a.editableFrom || x >= a.editableFrom) && !a.blocked.includes(x)), [a]);
  const stretches = a.ranges !== undefined;
  const max = a.maxRangeDays ?? 31;
  const long = stretches && max < 366 && draft.spans.some((s) => !s.id && rangeDays(s.from, s.to) > max);
  const marked = marksIn(draft);
  // Marking a date means the tick no longer holds.
  const allDays = tick && marked === 0;
  const askAway = a.canEdit && open.length > 0;
  const gaps = formGaps({ marked, allDays, shift, askAway, askTime: a.canEditDetails });
  const changed = shift !== a.shift || draftChanged(base, draft) || allDays !== startAllDays(Boolean(a.shift), base);
  const save = async () => {
    if (busy) return;
    if (gaps.length) {
      haptic.warn();
      return setError(gaps[0]!);
    }
    const step = savePlan(base, draft);
    const r = availabilityBody(a, { shift, away: stretches ? step.days : asDays(draft, open) }, null);
    if ("error" in r) {
      haptic.warn();
      return setError(r.error);
    }
    setError(null);
    setBusy(true);
    let last: W.ClinicMyOpdPlan | null = null;
    let waits = false;
    // Each step that worked is kept, so a retry after a failure only sends what is left.
    let now = base;
    let cur = draft;
    try {
      if (a.canEdit && stretches) {
        for (const id of step.remove) {
          const x = await planCalls.removeRange(id);
          last = x.plan ?? last;
          now = { ...now, spans: now.spans.filter((s) => s.id !== id) };
          setBase(now);
        }
      }
      const next = await planCalls.saveAvailability(r.body);
      last = next.plan ?? last;
      now = { ...now, days: [...(r.body.away ?? now.days)] };
      setBase(now);
      if (a.canEdit && stretches) {
        for (const s of draft.spans.filter((x) => !x.id)) {
          const x = await planCalls.addRange({ from: s.from, to: s.to });
          last = x.plan ?? last;
          if (x.range?.status === "pending") waits = true;
          const savedId = x.range?.id ?? s.key;
          const saved = { ...s, key: `range:${savedId}`, id: savedId, status: x.range?.status ?? ("approved" as const) };
          now = { ...now, spans: [...now.spans, saved] };
          cur = { ...cur, spans: cur.spans.map((y) => (y.key === s.key ? saved : y)) };
          setBase(now);
          setDraft(cur);
        }
      }
      qc.setQueryData<OpdPage>(clinicKeys.opd, (old) => (old && last ? { ...old, plan: last } : old));
      haptic.success();
      toast.show(waits ? AVAIL_WORDS.waits(max) : AVAIL_WORDS.saved(last?.availability.editableFrom ?? a.editableFrom, today));
      void qc.invalidateQueries({ queryKey: clinicKeys.all });
      onSaved?.();
    } catch (e) {
      haptic.warn();
      setError(messageOf(e));
      void qc.invalidateQueries({ queryKey: clinicKeys.all });
    } finally {
      setBusy(false);
    }
  };
  const showSave = (a.canEdit || a.canEditDetails) && !a.locked && a.datesSet !== false;
  // Off while something is missing (the line under it says what), or when nothing changed.
  const saveOff = gaps.length > 0 || (!changed && Boolean(a.shift));
  const hint = error ?? (gaps.length ? gaps.join(" ") : null);
  const saveRef = React.useRef(save);
  React.useLayoutEffect(() => {
    saveRef.current = save;
  });
  React.useEffect(() => {
    pin?.(showSave ? { busy, disabled: saveOff, error: hint, onPress: () => void saveRef.current() } : null);
  }, [pin, showSave, busy, saveOff, hint]);
  React.useEffect(() => () => pin?.(null), [pin]);
  // The OPD dates are not set yet: nothing to fill (students are not asked until they are).
  if (a.datesSet === false) {
    return (
      <T tone="muted" testID="avail-not-yet">
        {FORM_WORDS.notYet}
      </T>
    );
  }
  // After the admin's last day: the answers, read only.
  if (a.locked) {
    const items = awayItems(draft);
    return (
      <View style={{ gap: space[4] }} testID="avail-locked">
        <Sub title={AVAIL_WORDS.away}>
          {items.length ? (
            <View style={{ gap: 2 }}>
              {items.map((it) => (
                <T key={it.key} v="small">
                  {it.words}
                </T>
              ))}
            </View>
          ) : (
            <T v="small">{FORM_WORDS.noAway}</T>
          )}
        </Sub>
        <Sub title={AVAIL_WORDS.time}>
          <T v="small">{a.shift ? SHIFT_NAME[a.shift] : "Not chosen"}</T>
        </Sub>
        <T v="bodyStrong">{FORM_WORDS.locked}</T>
        <TellAdmin />
      </View>
    );
  }
  return (
    <View style={{ gap: space[6] }}>
      <View testID="avail-sec-away">
        <Sub title={AVAIL_WORDS.away}>
          {!a.canEdit ? (
            <T v="small" tone="muted">
              {AVAIL_WORDS.closed}
            </T>
          ) : open.length ? (
            <View style={{ gap: space[2] }}>
              <AwayCalendar open={open} value={draft} onChange={setDraft} today={today} testID="avail-away" />
              {long ? (
                <T v="small" tone="muted" testID="avail-long">
                  {AVAIL_WORDS.long(max)}
                </T>
              ) : null}
              <SwitchRow title={FORM_WORDS.allDays} meta={marked > 0 ? FORM_WORDS.allDaysBusy : undefined} value={allDays} disabled={marked > 0} onChange={setTick} testID="avail-all-days" />
            </View>
          ) : (
            <T v="small" tone="muted">
              {AVAIL_WORDS.noDates}
            </T>
          )}
        </Sub>
      </View>
      <View testID="avail-sec-time">
        {a.canEditDetails ? (
          <View style={{ gap: space[2] }}>
            <Sub title={AVAIL_WORDS.time}>
              <TimeChoice value={toPref(shift)} times={DEFAULT_TIMES} onChange={(t) => setShift(toShift(t))} />
            </Sub>
            <T v="small" tone="muted" testID="avail-once">
              {AVAIL_WORDS.once}
            </T>
          </View>
        ) : (
          <Stone quiet testID="avail-fixed">
            <View style={{ gap: 2 }}>
              <T v="bodyStrong">{a.shift ? `Time: ${SHIFT_NAME[a.shift].toLowerCase()}` : "Your time of day is with the admin."}</T>
              <T v="small" tone="muted">
                {AVAIL_WORDS.fixed}
              </T>
            </View>
          </Stone>
        )}
      </View>
      {pin ? null : (
        <>
          {hint ? (
            <T v="small" tone={error ? "alert" : "muted"} accessibilityRole={error ? "alert" : undefined} testID={error ? "avail-error" : "avail-gaps"}>
              {hint}
            </T>
          ) : null}
          {showSave ? <Button label={busy ? "Saving" : "Save"} busy={busy} needsServer disabled={saveOff} onPress={save} testID="avail-save" /> : null}
        </>
      )}
      <TellAdmin />
    </View>
  );
}

/** Your OPD availability: internship length and time of day (set once), and the dates you cannot come. */
export function AvailabilityScreen() {
  const q = useOpd();
  // Save is pinned at the bottom of the screen, so it is in reach without scrolling past the calendar.
  const [bar, setBar] = React.useState<SaveBar | null>(null);
  const footer = bar ? (
    <View style={{ gap: space[2] }} testID="avail-save-bar">
      {bar.error ? (
        <T v="small" tone={bar.disabled ? "muted" : "alert"} accessibilityRole={bar.disabled ? undefined : "alert"} testID={bar.disabled ? "avail-gaps" : "avail-error"}>
          {bar.error}
        </T>
      ) : null}
      <Button label={bar.busy ? "Saving" : "Save"} busy={bar.busy} needsServer disabled={bar.disabled} onPress={bar.onPress} testID="avail-save" />
    </View>
  ) : undefined;
  return (
    <AreaProvider area="home">
      <OwnHeader />
      <Screen area="home" safeTop plain top={<BackBar home="/clinic/opd" />} title={AVAIL_WORDS.title} testID="clinic-availability" onRefresh={() => void q.refetch()} refreshing={q.isRefetching} footer={footer}>
        <ClinicLoaded q={q} what="your OPD availability" skeleton={<Skeleton h={320} r={26} />}>
          {(p: OpdPage) => (p.plan ? <Form key={p.plan.availability.editableFrom} p={p} pin={setBar} /> : <EmptyState mood="soon" title={NOT_SET_UP.title} body={NOT_SET_UP.body} testID="avail-off" />)}
        </ClinicLoaded>
      </Screen>
    </AreaProvider>
  );
}
