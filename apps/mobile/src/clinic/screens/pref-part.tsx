import { useQueryClient } from "@tanstack/react-query";
import { Moon, Sun, SunMoon } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { ApiFailure, messageOf } from "@/api/errors";
import { Button, pebbleShape, Sheet, Stone, T, toast, useDoneFlash } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Press, Swap } from "@/motion";
import { space, useTheme } from "@/theme";
import { clinicKeys } from "../api";
import { AwayCalendar } from "../away-calendar";
import { asDays, draftFrom, type AwayDraft } from "../away-cal";
import { todayIST } from "../logic";
import { closeLine, PREF_WORDS, prefSummary, roundCalls, roundKeys, timePrefLabel } from "../rounds";
import { WEEKDAY_LONG, WEEKDAY_SHORT } from "../teams";

/**
 * "My OPD preference" at the top of the OPD screen while a round is open or
 * closed (before the schedule is published). Open and not filled: the form.
 * Filled: one summary line with Change. Closed: the summary, read only, or
 * the line for a student who did not answer. Nothing shows without a round.
 *
 * Save once (when the server sends `locked`): Save asks first, and after the
 * one save the answer is read only until the admin lets them change it. A
 * student not on the round's invite list (`invited: false`) sees nothing here.
 */

type Draft = { timePref: W.ClinicTimePref | null; weekdays: number[]; unavailable: string[] };
const draftOf = (p: W.ClinicMyRound["pref"]): Draft => (p ? { timePref: p.timePref, weekdays: [...p.weekdays], unavailable: [...p.unavailable] } : { timePref: null, weekdays: [], unavailable: [] });

const TIME_ICON: Record<W.ClinicTimePref, typeof Sun> = { morning: Sun, evening: Moon, either: SunMoon };

/** Three soft pebbles: morning, evening, either is fine. */
export function TimeChoice({ value, onChange, times }: { value: W.ClinicTimePref | null; onChange: (v: W.ClinicTimePref) => void; times: W.ClinicBatchTimes }) {
  const c = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={PREF_WORDS.time} style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
      {(["morning", "evening", "either"] as const).map((p, i) => {
        const on = value === p;
        const Icon = TIME_ICON[p];
        const [name, when] = p === "either" ? ["Either is fine", "Morning or evening"] : timePrefLabel(p, times).split(", ");
        return (
          <Press
            key={p}
            testID={`pref-time-${p}`}
            accessibilityRole="radio"
            accessibilityState={{ selected: on, checked: on }}
            accessibilityLabel={timePrefLabel(p, times)}
            feel="select"
            scale={0.95}
            squish
            onPress={() => onChange(p)}
            style={{ flexGrow: 1, flexBasis: 92 }}
            innerStyle={[{ minHeight: 96, padding: space[3], gap: 2, justifyContent: "flex-end", backgroundColor: on ? c.ink : c.card, borderWidth: 1.5, borderColor: on ? c.ink : c.cardLine }, pebbleShape(i)]}
          >
            <Icon size={20} color={on ? c.bg : c.ink} strokeWidth={1.9} />
            <T v="bodyStrong" style={{ color: on ? c.bg : c.ink }}>
              {name ?? ""}
            </T>
            <T v="caption" style={{ color: on ? c.bg : c.muted }}>
              {when ?? ""}
            </T>
          </Press>
        );
      })}
    </View>
  );
}

/** Weekday ticks, only the days OPD runs on. */
function DayTicks({ days, value, onChange }: { days: number[]; value: number[]; onChange: (v: number[]) => void }) {
  const c = useTheme();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
      {days.map((d) => {
        const on = value.includes(d);
        return (
          <Press
            key={d}
            testID={`pref-day-${d}`}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            accessibilityLabel={WEEKDAY_LONG[d]}
            feel="select"
            scale={0.94}
            onPress={() => onChange(on ? value.filter((x) => x !== d) : [...value, d].sort((a, b) => a - b))}
            innerStyle={{ minHeight: 44, minWidth: 56, paddingHorizontal: space[3], borderRadius: 10, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: on ? c.ink : c.cardLine, backgroundColor: on ? c.ink : "transparent" }}
          >
            <T v="small" style={{ color: on ? c.bg : c.ink }}>
              {WEEKDAY_SHORT[d]}
            </T>
          </Press>
        );
      })}
    </View>
  );
}

export function Sub({ title, help, children }: { title: string; help?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: space[2] }}>
      <T v="bodyStrong">{title}</T>
      {help ? (
        <T v="small" tone="muted">
          {help}
        </T>
      ) : null}
      {children}
    </View>
  );
}

/** What a pinned Save needs (the OPD screen pins it at the bottom, so it is in reach without scrolling). */
export type PrefSaveBar = { busy: boolean; done: boolean; line: { text: string; alert: boolean } | null; onPress: () => void };

export function PrefPart({ data, pin }: { data: W.ClinicMyRound | undefined; pin?: (bar: PrefSaveBar | null) => void }) {
  const r = data?.ready ? data.round : null;
  const qc = useQueryClient();
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState<Draft>(() => draftOf(data?.pref ?? null));
  const [line, setLine] = React.useState<{ text: string; alert: boolean } | null>(null);
  const [atLimit, setAtLimit] = React.useState(false);
  const [awayDraft, setAwayDraft] = React.useState<AwayDraft>(() => draftFrom(data?.pref?.unavailable ?? []));
  const [busy, setBusy] = React.useState(false);
  const [closedNow, setClosedNow] = React.useState(false);
  const [lockedNow, setLockedNow] = React.useState(false);
  const [asking, setAsking] = React.useState(false);
  const [saved, flashSaved] = useDoneFlash();
  // The pinned Save always runs the latest check (it reads this form's current answers).
  const trySaveRef = React.useRef<() => void>(() => {});
  const formShown = !!data && !!r && r.status === "open" && data.invited !== false && data.canEdit && !closedNow && !((data.locked === true || lockedNow) && !!data.pref) && (!data.pref || editing);
  React.useEffect(() => {
    pin?.(formShown ? { busy, done: saved, line, onPress: () => trySaveRef.current() } : null);
  }, [pin, formShown, busy, saved, line]);
  React.useEffect(() => () => pin?.(null), [pin]);
  /** Checks the form; with save once, asks first. */
  const trySave = () => {
    if (busy || !r) return;
    const min = r.minWeekdays;
    if (!draft.timePref) return setLine({ text: "Pick morning, evening or either.", alert: true });
    if (draft.weekdays.length < min) return setLine({ text: PREF_WORDS.tooFew(min), alert: true });
    // Only a server that locks answers sends `locked`: it asks first.
    if (data?.locked !== undefined) {
      setLine(null);
      setAsking(true);
      return;
    }
    void save();
  };
  const save = async () => {
    if (busy || !draft.timePref || !r) return;
    setBusy(true);
    setLine(null);
    try {
      const next = await roundCalls.savePref({ roundId: r.id, timePref: draft.timePref, weekdays: draft.weekdays, unavailable: draft.unavailable });
      qc.setQueryData(roundKeys.mine, next);
      void qc.invalidateQueries({ queryKey: clinicKeys.all });
      haptic.success();
      flashSaved();
      toast.show(next.locked ? PREF_WORDS.locked : PREF_WORDS.saved());
      setAsking(false);
      setEditing(false);
    } catch (e) {
      haptic.warn();
      setAsking(false);
      const msg = messageOf(e);
      if (e instanceof ApiFailure && e.code === "conflict" && /only the admin/i.test(msg)) {
        // Saved before (on another phone, or the admin locked it): show the saved answer read only.
        setLockedNow(true);
        setEditing(false);
        void qc.invalidateQueries({ queryKey: roundKeys.mine });
        setLine({ text: PREF_WORDS.locked, alert: false });
      } else if (e instanceof ApiFailure && e.code === "conflict") {
        setClosedNow(true);
        setEditing(false);
        void qc.invalidateQueries({ queryKey: roundKeys.mine });
        setLine({ text: PREF_WORDS.closedWhileEditing, alert: false });
      } else {
        // Not on the list any more (403): the fresh answer hides the form.
        if (e instanceof ApiFailure && (e.status === 403 || e.code === "forbidden")) void qc.invalidateQueries({ queryKey: roundKeys.mine });
        setLine({ text: msg, alert: true });
      }
    } finally {
      setBusy(false);
    }
  };
  React.useLayoutEffect(() => {
    trySaveRef.current = trySave;
  });
  if (!data || !r || r.status === "published" || data.invited === false) return null;
  const pref = data.pref;
  // Only a server that locks answers sends `locked`; an older one keeps the old edit-until-closing flow.
  const saveOnce = data.locked !== undefined;
  const locked = (data.locked === true || lockedNow) && !!pref;
  const canEdit = data.canEdit && r.status === "open" && !closedNow && !locked;
  const showForm = canEdit && (!pref || editing);

  const start = () => {
    setDraft(draftOf(pref));
    setAwayDraft(draftFrom(pref?.unavailable ?? []));
    setLine(null);
    setAtLimit(false);
    setEditing(true);
  };

  const view = showForm ? "form" : pref ? (locked && r.status === "open" && !closedNow ? "locked" : canEdit ? "summary" : "closed") : "empty";
  return (
    <Stone pad={space[5]} testID="pref-part">
      <View style={{ gap: space[3] }}>
        <T v="h3" accessibilityRole="header">
          {PREF_WORDS.heading}
        </T>
        <Swap k={view} style={{ gap: space[4] }}>
          {view === "form" ? (
            <View style={{ gap: space[5] }} testID="pref-form">
              <T v="small" tone="muted">
                {PREF_WORDS.intro}
              </T>
              {r.openDates.length ? (
                <View testID="pref-sec-away">
                  <Sub title={PREF_WORDS.away} help={PREF_WORDS.awayHelp}>
                    <AwayCalendar
                      open={r.openDates}
                      value={awayDraft}
                      today={todayIST()}
                      limit={r.maxUnavailable}
                      onLimit={() => setAtLimit(true)}
                      onChange={(next) => {
                        setAtLimit(false);
                        setAwayDraft(next);
                        setDraft((d) => ({ ...d, unavailable: asDays(next, r.openDates) }));
                      }}
                      testID="pref-away"
                    />
                    {atLimit ? (
                      <T v="small" tone="alert" accessibilityRole="alert" testID="pref-limit">
                        {PREF_WORDS.atLimit}
                      </T>
                    ) : null}
                  </Sub>
                </View>
              ) : null}
              <View testID="pref-sec-time">
              <Sub title={PREF_WORDS.time}>
                <TimeChoice value={draft.timePref} times={r.times} onChange={(timePref) => setDraft((d) => ({ ...d, timePref }))} />
              </Sub>
              </View>
              {r.weekdays.length ? (
                <Sub title={PREF_WORDS.days} help={PREF_WORDS.daysHelp}>
                  <DayTicks days={r.weekdays} value={draft.weekdays} onChange={(weekdays) => setDraft((d) => ({ ...d, weekdays }))} />
                </Sub>
              ) : null}
              {pin ? null : (
                <>
                  {line ? (
                    <T v="small" tone={line.alert ? "alert" : "muted"} accessibilityRole="alert" testID="pref-line">
                      {line.text}
                    </T>
                  ) : null}
                  <Button label={busy ? PREF_WORDS.saving : PREF_WORDS.save} busy={busy} done={saved} doneLabel="Saved" needsServer onPress={trySave} testID="pref-save" />
                </>
              )}
              {pref ? <Button kind="text" label="Keep my last answer" disabled={busy} onPress={() => setEditing(false)} testID="pref-cancel" /> : null}
            </View>
          ) : view === "summary" && pref ? (
            <View style={{ gap: space[2] }} testID="pref-summary">
              <T v="body" testID="pref-summary-line">
                {prefSummary(pref)}
              </T>
              <T v="small" tone="muted">
                {saveOnce ? PREF_WORDS.onceMore() : "You can change it for now."}
              </T>
              <Button kind="quiet" full={false} label="Change" onPress={start} testID="pref-change" />
            </View>
          ) : view === "locked" && pref ? (
            <View style={{ gap: space[2] }} testID="pref-locked">
              <T v="body" testID="pref-summary-line">
                {prefSummary(pref)}
              </T>
              <T v="small" tone="muted" testID="pref-locked-line">
                {PREF_WORDS.locked}
              </T>
            </View>
          ) : view === "closed" && pref ? (
            <View style={{ gap: space[2] }} testID="pref-closed">
              <T v="body" testID="pref-summary-line">
                {prefSummary(pref)}
              </T>
              <T v="small" tone="muted">
                {closedNow && line ? line.text : PREF_WORDS.closedFilled}
              </T>
            </View>
          ) : (
            <T v="body" testID="pref-empty">
              {PREF_WORDS.closedEmpty}
            </T>
          )}
        </Swap>
      </View>
      <Sheet open={asking} onClose={() => !busy && setAsking(false)} title={PREF_WORDS.confirmTitle} testID="pref-confirm">
        <View style={{ gap: space[3] }}>
          <T tone="muted" testID="pref-confirm-line">
            {PREF_WORDS.confirmLine}
          </T>
          <Button label={PREF_WORDS.confirmYes} busy={busy} needsServer onPress={() => save()} testID="pref-confirm-save" />
          <Button kind="quiet" label={PREF_WORDS.confirmNo} disabled={busy} onPress={() => setAsking(false)} testID="pref-confirm-back" />
        </View>
      </Sheet>
    </Stone>
  );
}

/** The pinned Save of the OPD preferences form, for the screen's footer. */
export function PrefSaveFooter({ bar }: { bar: PrefSaveBar }) {
  return (
    <View style={{ gap: space[2] }} testID="pref-save-bar">
      {bar.line ? (
        <T v="small" tone={bar.line.alert ? "alert" : "muted"} accessibilityRole="alert" testID="pref-line">
          {bar.line.text}
        </T>
      ) : null}
      <Button label={bar.busy ? PREF_WORDS.saving : PREF_WORDS.save} busy={bar.busy} done={bar.done} doneLabel="Saved" needsServer onPress={bar.onPress} testID="pref-save" />
    </View>
  );
}
