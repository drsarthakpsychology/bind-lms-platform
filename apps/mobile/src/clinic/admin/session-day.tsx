/**
 * Sessions are for one day, picked on a calendar. Here: the time field (picked,
 * never typed), the New session sheet (one date by default; "Repeat every
 * week" only when chosen, with a last day), the day picker of the admin
 * Clinic screen (days with sessions dotted), and the actions for a mistaken
 * session: Remove this session, Cancel, Stop repeating.
 */
import { CalendarDays, Clock } from "lucide-react-native";
import * as React from "react";
import { Pressable, View } from "react-native";
import Animated from "react-native-reanimated";

import { ApiFailure } from "@/api/errors";
import { useAdminAction } from "@/admin/api";
import { DateField, DateSheet } from "@/admin/date-field";
import { ConfirmSheet, SmallButton } from "@/admin/kit";
import { Locked } from "@/admin/ui";
import { Button, Field, Sheet, SwitchRow, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Press, usePressScale, PressFeel } from "@/motion";
import { layout, space, useTheme } from "@/theme";
import { adminClinicCalls } from "../api";
import type { AdminSession, ClinicSession, Ref, SessionKind, Slot } from "../contract";
import { dateLabel, dayLong, isOpd, KIND_NAME, KINDS, minutesOf, rangeLabel, relDay, sessionTitle, timeLabel, todayIST, weekdayOf } from "../logic";
import { dateChips, nextSessionDraft } from "../next-session";
import { MultiPills, Pills } from "./kit";
import { useOnce } from "./tracking";

/* ------------------------------------------------------------ words */

/** "Repeats weekly" or "One day", on every session card. */
export const repeatTag = (s: Pick<AdminSession, "slotId">): string => (s.slotId !== null && s.slotId !== undefined ? "Repeats weekly" : "One day");

/** "28 Feb" for "2027-02-28". */
const dayMonth = (date: string) => dateLabel(date).split(" ").slice(1).join(" ");

/** "Repeats every Sunday until 28 Feb", "Stopped. Last day 6 Dec", or "Repeats every Sunday, no last day". */
export function repeatLine(s: Pick<Slot, "weekday" | "validTo">, today: string): string {
  const every = `every ${dayLong(s.weekday)}`;
  if (!s.validTo) return `Repeats ${every}, no last day`;
  if (s.validTo < today) return `Stopped. Last day ${dayMonth(s.validTo)}`;
  return `Repeats ${every} until ${dayMonth(s.validTo)}`;
}

/** The confirm line for Stop repeating. */
export function stopLine(title: string, n: { removed: number; cancelled?: number; kept: number }): string {
  const go = n.removed === 0 ? "No sessions still to come are removed." : n.removed === 1 ? "1 session still to come is removed." : `${n.removed} sessions still to come are removed.`;
  const kept = n.kept ? ` ${n.kept === 1 ? "1 session with marks stays" : `${n.kept} sessions with marks stay`}.` : "";
  const off = n.cancelled ? ` ${n.cancelled === 1 ? "1 OPD session with students is" : `${n.cancelled} OPD sessions with students are`} cancelled, not removed.` : "";
  return `${title} stops repeating. ${go}${off}${kept} Past sessions and every mark stay.`;
}

/** Who really got a notice, from the server's own count (an older server sends none, then nothing is claimed). */
export function noticeLine(told: number | undefined): string {
  if (told === undefined) return "";
  return told ? ` ${told} ${told === 1 ? "student gets" : "students get"} a notification.` : " No notification went out.";
}

/* ------------------------------------------------------------ time field */

const HOURS = Array.from({ length: 24 }, (_, h) => h);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);
const pad = (n: number) => String(n).padStart(2, "0");
const hourWord = (h: number) => (h === 0 ? "12 am" : h === 12 ? "12 pm" : h < 12 ? `${h} am` : `${h - 12} pm`);

function Chip({ label, on, onPress, testID, a11y }: { label: string; on: boolean; onPress: () => void; testID?: string; a11y: string }) {
  const c = useTheme();
  return (
    <Press
      testID={testID}
      accessibilityRole="radio"
      accessibilityLabel={a11y}
      accessibilityState={{ selected: on, checked: on }}
      onPress={() => {
        haptic.select();
        onPress();
      }}
      scale={0.94}
      style={{ width: "23%" }}
      innerStyle={{ minHeight: 44, borderRadius: 10, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: on ? c.link : c.cardLine, backgroundColor: on ? c.pill : "transparent" }}
    >
      <T v="small" num style={{ color: on ? c.link : c.ink }}>
        {label}
      </T>
    </Press>
  );
}

/**
 * A time you pick, never type: "9:30 am" in the field; a tap opens the hours
 * and the minutes right under it (inside the same sheet, no second layer).
 * Value "09:30".
 */
export function TimeField({ label, value, onChange, open, onOpen, testID }: { label: string; value: string; onChange: (v: string) => void; /** Open under the field (the parent keeps one open at a time). */ open: boolean; onOpen: (open: boolean) => void; testID?: string }) {
  const c = useTheme();
  const { style, handlers, gesture, depth } = usePressScale(0.98);
  const h = Number(value.slice(0, 2)) || 0;
  const m = Number(value.slice(3, 5)) || 0;
  return (
    <View style={{ gap: space[2] }}>
      <T v="small">{label}</T>
      <PressFeel gesture={gesture} depth={depth}>
      <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={`${label}: ${timeLabel(value)}`} accessibilityState={{ expanded: open }} accessibilityHint={open ? "Closes the times" : "Opens the times"} onPress={() => onOpen(!open)} {...handlers}>
        <Animated.View style={[{ flexDirection: "row", alignItems: "center", gap: space[3], minHeight: layout.primary, borderRadius: layout.radius, borderWidth: 1.5, borderColor: open ? c.link : c.cardLine, backgroundColor: c.card, paddingHorizontal: space[4] }, style]}>
          <T num style={{ flex: 1 }}>
            {timeLabel(value)}
          </T>
          <Clock size={18} color={c.muted} />
        </Animated.View>
      </Pressable>
      </PressFeel>
      {open ? (
        <View style={{ gap: space[3] }} testID={testID ? `${testID}-picker` : undefined}>
          <T v="caption" tone="muted">
            Hour
          </T>
          <View accessibilityRole="radiogroup" accessibilityLabel={`${label} hour`} style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
            {HOURS.map((x) => (
              <Chip key={x} label={hourWord(x)} a11y={hourWord(x)} on={x === h} onPress={() => onChange(`${pad(x)}:${pad(m)}`)} testID={testID ? `${testID}-h${x}` : undefined} />
            ))}
          </View>
          <T v="caption" tone="muted">
            Minutes
          </T>
          <View accessibilityRole="radiogroup" accessibilityLabel={`${label} minutes`} style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
            {MINUTES.map((x) => (
              <Chip key={x} label={`:${pad(x)}`} a11y={`${x} minutes`} on={x === m} onPress={() => onChange(`${pad(h)}:${pad(x)}`)} testID={testID ? `${testID}-m${x}` : undefined} />
            ))}
          </View>
          <Button small kind="quiet" label={`Done, ${timeLabel(value)}`} onPress={() => onOpen(false)} testID={testID ? `${testID}-done` : undefined} />
        </View>
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------ new session */

type Draft = { title: string; date: string; start: string; end: string; kind: SessionKind; place: string; link: string; cohortIds: string[]; compulsory: boolean; repeat: boolean; until: string };

/** The draft as checked: an error line, or what to send. */
export function checkDraft(d: Draft): string | null {
  if (!d.title.trim()) return "Name this session.";
  if (!d.date) return "Pick the date.";
  if (minutesOf(d.end) <= minutesOf(d.start)) return "The end must be after the start.";
  if (!d.cohortIds.length) return "Pick at least one batch.";
  if (d.repeat && !d.until) return "Pick the last day it repeats.";
  if (d.repeat && d.until < d.date) return "The last day must be on or after the date.";
  return null;
}

type Saved = { overlap: string } | { done: true; told?: number };

/** "Add next session": the form filled from the cohort's last session (next title, a week later, same times and place, one day). */
export function nextDraft(last: ClinicSession): Partial<Draft> {
  const n = nextSessionDraft(last);
  return { ...n, kind: last.kind, place: last.place ?? "", link: last.link ?? "", compulsory: last.compulsory, cohortIds: last.cohortIds.length ? last.cohortIds : undefined, until: "" };
}

/** Today, Tomorrow, Next Sunday: one tap sets the date. */
function DateChips({ today, lastDate, value, onPick }: { today: string; lastDate?: string | null; value: string; onPick: (d: string) => void }) {
  const c = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Quick date" style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2], marginTop: -space[2] }}>
      {dateChips(today, lastDate).map((x) => {
        const on = value === x.date;
        return (
          <Press
            key={x.label}
            testID={`new-date-${x.label.toLowerCase().replace(/\s+/g, "-")}`}
            accessibilityRole="radio"
            accessibilityLabel={`${x.label}, ${dateLabel(x.date)}`}
            accessibilityState={{ selected: on, checked: on }}
            onPress={() => {
              haptic.select();
              onPick(x.date);
            }}
            scale={0.94}
            innerStyle={{ minHeight: 44, paddingHorizontal: space[3], borderRadius: 999, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: on ? c.link : c.cardLine, backgroundColor: on ? c.pill : "transparent" }}
          >
            <T v="small" num style={{ color: on ? c.link : c.ink }}>
              {x.label}, {dayMonth(x.date)}
            </T>
          </Press>
        );
      })}
    </View>
  );
}

/**
 * New session: ONE date picked on a calendar (default today, India time).
 * "Repeat every week" is a separate switch that names the weekday and needs a
 * last day. Before saving, a session at the same time that day asks "Add anyway?".
 */
export function NewSessionSheet({ open, onClose, cohorts, cohortId, date, prefill, lastDate, likeLast }: { open: boolean; /** "Same as DAY 2, a week later": fills the form from the last session. */ likeLast?: { title: string; onPress: () => void }; onClose: () => void; cohorts: Ref[]; cohortId: string; date?: string; /** "Add next session": the form starts filled (see nextDraft). */ prefill?: Partial<Draft>; /** The last session's date, for the "Next Sunday" chip. */ lastDate?: string | null }) {
  const [d, setD] = React.useState<Draft>(() => {
    const base: Draft = { title: "", date: date ?? todayIST(), start: "09:00", end: "11:00", kind: "class", place: "", link: "", cohortIds: [cohortId], compulsory: true, repeat: false, until: "" };
    const p = Object.fromEntries(Object.entries(prefill ?? {}).filter(([, v]) => v !== undefined)) as Partial<Draft>;
    return { ...base, ...p };
  });
  // Two short steps: what and when, then where and who. A form filled from the last session can be saved from the first.
  const [step, setStep] = React.useState<1 | 2>(1);
  const quick = !!prefill;
  const next = () => {
    const bad = checkDraft({ ...d, cohortIds: ["later"], repeat: false });
    if (bad) return setError(bad);
    setError(null);
    setTimeOpen(null);
    setStep(2);
  };
  const [error, setError] = React.useState<string | null>(null);
  const [overlap, setOverlap] = React.useState<string | null>(null);
  const [timeOpen, setTimeOpen] = React.useState<"start" | "end" | null>(null);
  const { run, busy } = useAdminAction();
  const once = useOnce();
  const set = (p: Partial<Draft>) => {
    setOverlap(null);
    setD((x) => ({ ...x, ...p }));
  };
  const weekday = dayLong(weekdayOf(d.date || todayIST()));
  const save = (check: boolean) =>
    void once(async () => {
      const bad = checkDraft(d);
      if (bad) return setError(bad);
      setError(null);
      const draft = { date: d.date, start: d.start, end: d.end, kind: d.kind, title: d.title.trim(), place: d.place.trim() || null, link: d.link.trim() || null, cohortIds: d.cohortIds, compulsory: d.compulsory, note: null, ...(d.repeat ? { repeatUntil: d.until } : {}) };
      const r = await run<Saved>(
        "clinic",
        async () => {
          try {
            return { done: true, told: (await adminClinicCalls.addSession(draft, check)).told };
          } catch (e) {
            if (e instanceof ApiFailure && e.code === "conflict" && e.details.reason === "overlap") return { overlap: e.message };
            throw e;
          }
        },
        { done: (x) => ("overlap" in x ? "" : d.repeat ? `Added every ${weekday} until ${dayMonth(d.until)}.${noticeLine(x.told)}` : `Added for ${dateLabel(d.date)}.${noticeLine(x.told)}`) },
      );
      if (!r) return;
      if ("overlap" in r) return setOverlap(r.overlap);
      setOverlap(null);
      onClose();
    });
  return (
    <Sheet open={open} onClose={onClose} title="New session" testID="new-session-sheet">
      <View style={{ gap: space[4] }}>
        <T v="small" tone="muted" testID="new-step">
          {step === 1 ? "Step 1 of 2: what and when" : `Step 2 of 2: where and who. ${d.title.trim()}, ${dateLabel(d.date)}, ${rangeLabel(d.start, d.end)}.`}
        </T>
        {step === 1 ? (
          <>
        {likeLast ? <SmallButton label={`Same as ${likeLast.title}, a week later`} onPress={likeLast.onPress} testID="clinic-next-session" /> : null}
        <Field label="Title" value={d.title} onChangeText={(v) => set({ title: v })} maxLength={80} placeholder="For example: DAY 3" testID="new-title" />
        <DateField label="Date" value={d.date} onChange={(v) => set({ date: v, until: d.until && d.until < v ? "" : d.until })} testID="new-date" />
        <DateChips today={todayIST()} lastDate={lastDate} value={d.date} onPick={(v) => set({ date: v, until: d.until && d.until < v ? "" : d.until })} />
        <TimeField label="Start" value={d.start} onChange={(v) => set({ start: v })} open={timeOpen === "start"} onOpen={(o) => setTimeOpen(o ? "start" : null)} testID="new-start" />
        <TimeField label="End" value={d.end} onChange={(v) => set({ end: v })} open={timeOpen === "end"} onOpen={(o) => setTimeOpen(o ? "end" : null)} testID="new-end" />
          </>
        ) : (
          <>
        <Pills label="Kind" value={d.kind} onChange={(v) => set({ kind: v, compulsory: !isOpd(v) })} options={KINDS.map((k) => ({ id: k, name: KIND_NAME[k] }))} testID="new-kind" />
        {d.kind === "online_class" ? <Field label="Link" value={d.link} onChangeText={(v) => set({ link: v })} autoCapitalize="none" keyboardType="url" testID="new-link" /> : <Field label="Place (optional)" value={d.place} onChangeText={(v) => set({ place: v })} maxLength={80} testID="new-place" />}
        {cohorts.filter((x) => !x.ended || d.cohortIds.includes(x.id)).length > 1 ? <MultiPills label="Batches" options={cohorts.filter((x) => !x.ended || d.cohortIds.includes(x.id))} value={d.cohortIds} onChange={(v) => set({ cohortIds: v })} testID="new-cohorts" /> : null}
        <SwitchRow title="Compulsory" meta={isOpd(d.kind) ? "OPD is only for the students assigned that day" : "Counts for attendance"} value={d.compulsory} onChange={(v) => set({ compulsory: v })} testID="new-compulsory" />
        <SwitchRow title="Repeat every week" meta={d.repeat ? `Every ${weekday} until the last day` : `Off: only on ${dateLabel(d.date || todayIST())}`} value={d.repeat} onChange={(v) => set({ repeat: v })} testID="new-repeat" />
        {d.repeat ? <DateField label={`Last ${weekday}`} value={d.until} onChange={(v) => set({ until: v })} min={d.date} testID="new-until" /> : null}
          </>
        )}
        {error ? (
          <T v="small" tone="alert" accessibilityRole="alert" testID="new-error">
            {error}
          </T>
        ) : null}
        {overlap ? (
          <View accessibilityLiveRegion="polite" testID="overlap-warning" style={{ gap: space[3] }}>
            <T v="small" tone="alert" accessibilityRole="alert">
              {overlap}
            </T>
            <View style={{ flexDirection: "row", gap: space[2] }}>
              <View style={{ flex: 1 }}>
                <Button small label="Add anyway" busy={!!busy} onPress={() => save(false)} testID="overlap-add" />
              </View>
              <SmallButton label="Change it" onPress={() => setOverlap(null)} testID="overlap-back" />
            </View>
          </View>
        ) : step === 1 && !quick ? (
          <Button label="Next" onPress={next} testID="new-next" />
        ) : (
          <View style={{ gap: space[2] }}>
            <Button label={d.repeat ? `Save, every ${weekday}` : "Save for this day"} busy={!!busy} onPress={() => save(true)} testID="new-save" />
            {step === 1 ? <Button kind="text" full label="Change where and who" onPress={next} testID="new-next" /> : <Button kind="text" full label="Back" onPress={() => setStep(1)} testID="new-back" />}
          </View>
        )}
      </View>
    </Sheet>
  );
}

/* ------------------------------------------------------------ day picker */

/** "Today, Sun 13 Dec" with a calendar: tap to pick any day; days with sessions are dotted. */
export function DayPicker({ date, today, dots, onPick }: { date: string; today: string; dots: readonly string[]; onPick: (d: string) => void }) {
  const c = useTheme();
  const [open, setOpen] = React.useState(false);
  const { style, handlers, gesture, depth } = usePressScale(0.98);
  const rel = relDay(date, today);
  const label = rel === dateLabel(date) ? dateLabel(date, true) : `${rel}, ${dateLabel(date)}`;
  return (
    <View style={{ flexDirection: "row", gap: space[2], alignItems: "center" }}>
      <PressFeel gesture={gesture} depth={depth}>
      <Pressable testID="clinic-day" accessibilityRole="button" accessibilityLabel={`Day shown: ${label}`} accessibilityHint="Opens a calendar to pick another day" onPress={() => setOpen(true)} style={{ flex: 1 }} {...handlers}>
        <Animated.View style={[{ flexDirection: "row", alignItems: "center", gap: space[3], minHeight: layout.primary, borderRadius: layout.radius, borderWidth: 1.5, borderColor: c.cardLine, backgroundColor: c.card, paddingHorizontal: space[4] }, style]}>
          <CalendarDays size={20} color={c.link} />
          <T v="bodyStrong" style={{ flex: 1 }} num testID="clinic-day-label">
            {label}
          </T>
        </Animated.View>
      </Pressable>
      </PressFeel>
      {date !== today ? <SmallButton label="Today" onPress={() => onPick(today)} testID="clinic-day-today" /> : null}
      <DateSheet
        open={open}
        title="Pick a day"
        value={date}
        dots={dots}
        onClose={() => setOpen(false)}
        onPick={(v) => {
          setOpen(false);
          onPick(v);
        }}
        testID="clinic-day-sheet"
      />
    </View>
  );
}

/* ------------------------------------------------------------ actions */

/** One press at a time; `close` runs only when the call worked. */
function useAct(close: () => void) {
  const once = useOnce();
  return (fn: () => Promise<unknown>) =>
    once(async () => {
      if ((await fn()) !== undefined) close();
    });
}

/**
 * "Stop repeating" for a weekly slot: counts first, then the confirm names
 * how many sessions still to come go. Past sessions and every mark stay.
 */
export function StopRepeating({ slotId, title, testID }: { slotId: string; title: string; testID?: string }) {
  const [open, setOpen] = React.useState(false);
  const [n, setN] = React.useState<{ removed: number; cancelled: number; kept: number } | null>(null);
  const [counting, setCounting] = React.useState(false);
  const { run, busy } = useAdminAction();
  const once = useOnce();
  const close = () => setOpen(false);
  const act = useAct(close);
  const ask = () =>
    void once(async () => {
      setN(null);
      setCounting(true);
      try {
        setN(await adminClinicCalls.stopRepeating(slotId, true));
      } catch {
        setN(null);
      } finally {
        setCounting(false);
        setOpen(true);
      }
    });
  return (
    <>
      <SmallButton label="Stop repeating" busy={counting} onPress={ask} testID={testID} />
      <ConfirmSheet
        open={open}
        onClose={close}
        title="Stop repeating?"
        body={n ? stopLine(title, n) : `${title} stops repeating. Past sessions and every mark stay.`}
        confirm="Stop repeating"
        danger
        busy={!!busy}
        onConfirm={() => void act(() => run("clinic", () => adminClinicCalls.stopRepeating(slotId, false), { done: (r) => (r.removed ? `Stopped. ${r.removed === 1 ? "1 session" : `${r.removed} sessions`} removed.` : "Stopped repeating.") }))}
        testID="stop-confirm"
      />
    </>
  );
}

/** What Remove will do, said truthfully before the tap. */
export function removeBody(s: Pick<AdminSession, "title" | "kind" | "date" | "start" | "end" | "removeKeeps">): string {
  const head = `${sessionTitle(s)}, ${dateLabel(s.date)}, ${rangeLabel(s.start, s.end)}.`;
  if (s.removeKeeps === "open") return `${head} Students can scan for it right now, so it stays in the list as Cancelled. Nothing else changes.`;
  if (s.removeKeeps === "repeats") return `${head} Nobody has a mark on it. It stays in the list as Cancelled so it is not made again.`;
  return `${head} Nobody has a mark on it. It goes from every list and students stop seeing it.`;
}

/** The line after Remove, from what the server actually did. */
export function removedLine(r: { removed: boolean; cancelled?: boolean; keptBecause?: "open" | "repeats" }): string {
  if (r.removed) return "Session removed";
  if (r.keptBecause === "open") return "Cancelled. Students can scan for it right now, so it stays in the list as Cancelled.";
  return "Cancelled. It stays in the list as Cancelled so it is not made again.";
}

/**
 * The actions for one session: "Remove this session" when nobody has a mark
 * on it (else the usual Cancel), and "Stop repeating" for a weekly one.
 * Each asks first. `extra`: more buttons in the same row (Move).
 */
export function SessionManage({ s, prefix, extra, hideCancel = false }: { s: AdminSession; prefix: string; extra?: React.ReactNode; /** The calendar has its own Cancel session (with Undo): only Remove and Stop repeating here. */ hideCancel?: boolean }) {
  const [ask, setAsk] = React.useState<"remove" | "cancel" | null>(null);
  const { run, busy } = useAdminAction();
  const close = () => setAsk(null);
  const act = useAct(close);
  const title = sessionTitle(s);
  const repeats = !!s.slotId;
  if (s.status === "cancelled" && !repeats) return null;
  return (
    <Locked>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
        {s.status !== "cancelled" ? extra : null}
        {s.status !== "cancelled" ? s.removable ? <SmallButton label="Remove this session" danger onPress={() => setAsk("remove")} testID={`${prefix}-${s.id}-remove`} /> : hideCancel ? null : <SmallButton label="Cancel" danger onPress={() => setAsk("cancel")} testID={`${prefix}-${s.id}-cancel`} /> : null}
        {repeats ? <StopRepeating slotId={s.slotId!} title={title} testID={`${prefix}-${s.id}-stop`} /> : null}
      </View>
      <ConfirmSheet
        open={ask === "remove"}
        onClose={close}
        title="Remove this session?"
        body={removeBody(s)}
        confirm="Remove this session"
        danger
        busy={!!busy}
        onConfirm={() => void act(() => run("clinic", () => adminClinicCalls.removeSession(s.id), { done: removedLine }))}
        testID="remove-confirm"
      />
      <ConfirmSheet
        open={ask === "cancel"}
        onClose={close}
        title="Cancel this session?"
        body={`${title}, ${dateLabel(s.date)}, ${rangeLabel(s.start, s.end)}. It stays on record as cancelled, with every mark kept. Students get a notification.`}
        confirm="Cancel the session"
        danger
        busy={!!busy}
        reason={{ label: "Note to students" }}
        onConfirm={(note) => void act(() => run("clinic", () => adminClinicCalls.cancelSession(s.id, note || null), { done: (r) => `Cancelled.${noticeLine(r.told)}` }))}
        testID="cancel-confirm"
      />
    </Locked>
  );
}
