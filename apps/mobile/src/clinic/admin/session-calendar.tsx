/**
 * The quick-access session calendar on the admin Clinic screen: a month (or
 * one week) with today ringed and each day's sessions dotted; tap a day to see
 * its sessions, tap a session to open it. Under each session: Edit (every
 * field, India time) and Cancel or Put back on, saved at once with Undo on
 * the toast. The rules (grid, days, edit and undo) are src/clinic/calendar.ts.
 */
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import * as React from "react";
import { Pressable, View } from "react-native";

import { useAdminAction } from "@/admin/api";
import { DateField } from "@/admin/date-field";
import { SmallButton } from "@/admin/kit";
import { waitsForInternet } from "@/api/online";
import { Locked, NotLoaded } from "@/admin/ui";
import { Button, Field, Sheet, Skeleton, SwitchRow, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Press } from "@/motion";
import { layout, space, type as scale, useTheme } from "@/theme";
import { adminClinicCalls, useSessionMonth } from "../api";
import { addMonths, checkEdit, dayA11y, dayLabel, draftOf, editPatch, editedLine, monthGrid, monthLabel, monthOf, plusDays, summarise, undoPatch, type EditDraft } from "../calendar";
import type { AdminSession, Ref, SessionKind } from "../contract";
import { KIND_NAME, KINDS, isOpd, rangeLabel, sessionTitle } from "../logic";
import { MultiPills, Pills } from "./kit";
import { TimeField } from "./session-day";
import { useOnce } from "./tracking";

const WEEK = ["M", "T", "W", "T", "F", "S", "S"] as const;

/** The fields Edit reads, from a session as the app holds it. */
export const editableOf = (s: AdminSession) => ({ title: s.title, date: s.date, start: s.start, end: s.end, kind: s.kind, place: s.place, onlineLink: s.link, cohortIds: s.cohortIds, compulsory: s.compulsory });

const whereWord = (s: AdminSession) => (s.kind === "online_class" || (s.link && !s.place) ? "Online" : s.place || "In person");

/* ------------------------------------------------------------ calendar */

/**
 * Month or week. `date` is the day open under it; `days` the overview's dots,
 * used when the month cannot be read (then every dotted day shows one dot).
 */
export function SessionCalendar({ date, today, days, onPick }: { date: string; today: string; days: readonly string[]; onPick: (d: string) => void }) {
  const c = useTheme();
  const [month, setMonth] = React.useState(() => monthOf(date));
  const [view, setView] = React.useState<"month" | "week">("month");
  // Picking a day in another month (Today, the week arrows) shows that month.
  const [shownFor, setShownFor] = React.useState(date);
  if (shownFor !== date) {
    setShownFor(date);
    setMonth(monthOf(date));
  }
  const grid = monthGrid(month);
  const own = monthGrid(monthOf(date));
  const from = own.from < grid.from ? own.from : grid.from;
  const to = own.to > grid.to ? own.to : grid.to;
  const q = useSessionMonth(from, to);
  // Not here (loading, offline or failed): never say "No sessions".
  const waiting = !q.data;
  const loading = waiting && !q.isError && !waitsForInternet(q);
  const byDay = React.useMemo(() => summarise(q.data ?? []), [q.data]);
  const dotted = React.useMemo(() => new Set(days), [days]);
  const pick = (d: string) => {
    haptic.select();
    onPick(d);
  };
  const week = own.weeks.find((w) => w.includes(date)) ?? own.weeks[0]!;
  const nav = { width: layout.target, height: layout.target, alignItems: "center" as const, justifyContent: "center" as const, borderRadius: 10 };
  const step = (n: number) => {
    haptic.select();
    if (view === "week") onPick(plusDays(date, n * 7));
    else setMonth((m) => addMonths(m, n));
  };
  const heading = view === "week" ? `Week of ${dayLabel(week[0]!)}` : monthLabel(month);
  return (
    <View style={{ gap: space[3] }} testID="clinic-calendar">
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[1] }}>
        <Pressable accessibilityRole="button" accessibilityLabel={view === "week" ? "Week before" : `Month before, ${monthLabel(addMonths(month, -1))}`} onPress={() => step(-1)} style={({ pressed }) => [nav, { backgroundColor: pressed ? c.tint : "transparent" }]} testID="cal-prev">
          <ChevronLeft size={22} color={c.ink} />
        </Pressable>
        <T v="bodyStrong" num style={{ flex: 1, textAlign: "center" }} accessibilityRole="header" accessibilityLiveRegion="polite" testID="cal-title">
          {heading}
        </T>
        <Pressable accessibilityRole="button" accessibilityLabel={view === "week" ? "Week after" : `Month after, ${monthLabel(addMonths(month, 1))}`} onPress={() => step(1)} style={({ pressed }) => [nav, { backgroundColor: pressed ? c.tint : "transparent" }]} testID="cal-next">
          <ChevronRight size={22} color={c.ink} />
        </Pressable>
      </View>
      <View style={{ flexDirection: "row", gap: space[2], alignItems: "center" }}>
        <View style={{ flex: 1 }}>
          <Pills label="Show" value={view} onChange={(v) => { haptic.select(); setView(v); }} options={[{ id: "month" as const, name: "Month" }, { id: "week" as const, name: "Week" }]} testID="cal-view" />
        </View>
        {date !== today || month !== monthOf(today) ? (
          <SmallButton
            label="Today"
            onPress={() => {
              setMonth(monthOf(today));
              pick(today);
            }}
            testID="clinic-day-today"
          />
        ) : null}
      </View>

      {view === "month" ? (
        <View accessibilityLabel={monthLabel(month)}>
          <View style={{ flexDirection: "row" }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            {WEEK.map((w, i) => (
              <T key={i} v="caption" tone="muted" style={{ flex: 1, textAlign: "center" }}>
                {w}
              </T>
            ))}
          </View>
          {grid.weeks.map((w) => (
            <View key={w[0]} style={{ flexDirection: "row" }}>
              {w.map((d) => {
                const sum = byDay.get(d);
                const on = sum ? sum.on : !q.data && dotted.has(d) ? 1 : 0;
                const off = sum?.cancelled ?? 0;
                const isToday = d === today;
                const open = d === date;
                const outside = monthOf(d) !== month;
                return (
                  <Press
                    key={d}
                    testID={`cal-${d}`}
                    accessibilityRole="button"
                    accessibilityLabel={waiting && !on ? dayLabel(d) : dayA11y(d, today, sum ?? (on ? { on, cancelled: 0, online: 0 } : undefined))}
                    accessibilityState={{ selected: open }}
                    onPress={() => pick(d)}
                    scale={0.94}
                    style={{ flex: 1 }}
                    innerStyle={{ minHeight: layout.target + 4, alignItems: "center", justifyContent: "center", gap: 3, borderRadius: 10, backgroundColor: open ? c.ink : "transparent" }}
                  >
                    <View style={{ width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", borderWidth: isToday && !open ? 1.5 : 0, borderColor: c.link }}>
                      <T num style={{ color: open ? c.bg : outside ? c.muted : c.ink, fontFamily: open || isToday ? scale.bodyStrong.fontFamily : scale.body.fontFamily }}>
                        {String(Number(d.slice(8, 10)))}
                      </T>
                    </View>
                    <Dots on={on} off={off} inverted={open} testID={on || off ? `cal-dot-${d}` : undefined} />
                  </Press>
                );
              })}
            </View>
          ))}
        </View>
      ) : (
        <View style={{ gap: space[1] }}>
          {week.map((d) => {
            const sum = byDay.get(d);
            const open = d === date;
            return (
              <Press
                key={d}
                testID={`cal-${d}`}
                accessibilityRole="button"
                accessibilityLabel={waiting ? dayLabel(d) : dayA11y(d, today, sum)}
                accessibilityState={{ selected: open }}
                onPress={() => pick(d)}
                scale={0.98}
                innerStyle={{ minHeight: layout.target, paddingHorizontal: space[3], paddingVertical: space[2], borderRadius: 10, borderWidth: 1.5, borderColor: open ? c.link : c.cardLine, backgroundColor: open ? c.pill : c.card, gap: 2 }}
              >
                <T v="bodyStrong" num style={d === today ? { color: c.link } : undefined}>
                  {d === today ? `Today, ${dayLabel(d)}` : dayLabel(d)}
                </T>
                {sum?.sessions.length ? (
                  sum.sessions.map((s) => (
                    <T key={s.id} v="small" tone="muted" num style={s.status === "cancelled" ? { textDecorationLine: "line-through" } : undefined}>
                      {`${rangeLabel(s.start, s.end)} · ${sessionTitle(s)} · ${whereWord(s)}${s.status === "cancelled" ? " · Cancelled" : ""}`}
                    </T>
                  ))
                ) : loading ? (
                  <Skeleton h={20} w="60%" />
                ) : waiting ? null : (
                  <T v="small" tone="muted">
                    No sessions
                  </T>
                )}
              </Press>
            );
          })}
        </View>
      )}
      <NotLoaded q={q} what="the sessions" />
      <T v="caption" tone="muted">
        Filled dot: a session. Ring: cancelled. Times are India time.
      </T>
    </View>
  );
}

function Dots({ on, off, inverted, testID }: { on: number; off: number; inverted: boolean; testID?: string }) {
  const c = useTheme();
  const color = inverted ? c.bg : c.link;
  const filled = Math.min(on, 3);
  const rings = Math.min(off, 3 - filled);
  return (
    <View testID={testID} style={{ flexDirection: "row", gap: 3, height: 5 }}>
      {Array.from({ length: filled }, (_, i) => (
        <View key={`o${i}`} style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: color }} />
      ))}
      {Array.from({ length: rings }, (_, i) => (
        <View key={`c${i}`} style={{ width: 5, height: 5, borderRadius: 3, borderWidth: 1, borderColor: inverted ? c.bg : c.muted }} />
      ))}
    </View>
  );
}

/* ------------------------------------------------------------ quick edit */

/** Edit, and Cancel or Put back on (at once, Undo on the toast), under a session card. Super Admin only. */
export function SessionQuick({ s, cohorts, prefix }: { s: AdminSession; cohorts: Ref[]; prefix: string }) {
  const [editing, setEditing] = React.useState(false);
  const { run, busy } = useAdminAction();
  const once = useOnce();
  const off = s.status === "cancelled";
  const title = sessionTitle(s);
  const flip = () =>
    void once(async () => {
      const to = off ? "scheduled" : "cancelled";
      const r = await run("clinic", () => adminClinicCalls.setSessionStatus(s.id, to));
      if (r === undefined) return;
      toast.show(off ? `${title} is back on. Students get a notification.` : `${title} is cancelled. Students get a notification.`, {
        action: { label: "Undo", onPress: () => void run("clinic", () => adminClinicCalls.setSessionStatus(s.id, off ? "cancelled" : "scheduled"), { done: "Undone" }) },
      });
    });
  return (
    <Locked>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
        <SmallButton label="Edit" onPress={() => setEditing(true)} testID={`${prefix}-${s.id}-edit`} />
        <SmallButton label={off ? "Put back on" : "Cancel session"} busy={!!busy} onPress={flip} testID={`${prefix}-${s.id}-${off ? "restore" : "cancel-now"}`} />
      </View>
      {editing ? <EditSessionSheet s={s} cohorts={cohorts} onClose={() => setEditing(false)} /> : null}
    </Locked>
  );
}

/**
 * Edit one session: name, date, times (India time), kind, place, online link,
 * cohorts, compulsory. Saves only what changed; the toast has Undo. Students
 * are told unless "Tell students" is off.
 */
export function EditSessionSheet({ s, cohorts, onClose }: { s: AdminSession; cohorts: Ref[]; onClose: () => void }) {
  const before = editableOf(s);
  const [d, setD] = React.useState<EditDraft>(() => draftOf(before));
  const [notify, setNotify] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [timeOpen, setTimeOpen] = React.useState<"start" | "end" | null>(null);
  const { run, busy } = useAdminAction();
  const once = useOnce();
  const set = (p: Partial<EditDraft>) => setD((x) => ({ ...x, ...p }));
  const save = () =>
    void once(async () => {
      const bad = checkEdit(d);
      if (bad) return setError(bad);
      const p = editPatch(before, d);
      if (!Object.keys(p).length) return onClose();
      setError(null);
      const r = await run("clinic", () => adminClinicCalls.editSession(s.id, p, notify));
      if (r === undefined) return;
      const keptCohorts = p.cohortIds && [...r.cohortIds].sort().join() !== [...p.cohortIds].sort().join();
      const line = `${editedLine(p, r)}${notify ? " Students get a notification." : ""}${keptCohorts ? " This server cannot change batches yet." : ""}`;
      toast.show(line, { action: { label: "Undo", onPress: () => void run("clinic", () => adminClinicCalls.editSession(s.id, undoPatch(before, p), notify), { done: "Undone. It is back as it was." }) } });
      onClose();
    });
  return (
    <Sheet open onClose={onClose} title={`Edit: ${sessionTitle(s)}`} testID="edit-session-sheet">
      <View style={{ gap: space[4] }}>
        <Field label="Name" value={d.title} onChangeText={(v) => set({ title: v })} maxLength={120} testID="edit-title" />
        <DateField label="Date" value={d.date} onChange={(v) => set({ date: v })} testID="edit-date" />
        <TimeField label="Start (India time)" value={d.start} onChange={(v) => set({ start: v })} open={timeOpen === "start"} onOpen={(o) => setTimeOpen(o ? "start" : null)} testID="edit-start" />
        <TimeField label="End (India time)" value={d.end} onChange={(v) => set({ end: v })} open={timeOpen === "end"} onOpen={(o) => setTimeOpen(o ? "end" : null)} testID="edit-end" />
        <Pills label="Kind" value={d.kind as SessionKind} onChange={(v) => set({ kind: v, compulsory: !isOpd(v) })} options={KINDS.map((k) => ({ id: k, name: KIND_NAME[k] }))} testID="edit-kind" />
        <Field label="Place (optional)" value={d.place} onChangeText={(v) => set({ place: v })} maxLength={200} testID="edit-place" />
        <Field label="Online link (optional)" value={d.onlineLink} onChangeText={(v) => set({ onlineLink: v })} autoCapitalize="none" keyboardType="url" testID="edit-link" />
        {cohorts.filter((x) => !x.ended || d.cohortIds.includes(x.id)).length > 1 ? <MultiPills label="Batches" options={cohorts.filter((x) => !x.ended || d.cohortIds.includes(x.id))} value={d.cohortIds} onChange={(v) => set({ cohortIds: v })} testID="edit-cohorts" /> : null}
        <SwitchRow title="Compulsory" meta={isOpd(d.kind as SessionKind) ? "OPD is only for the students assigned that day" : "Counts for attendance"} value={d.compulsory} onChange={(v) => set({ compulsory: v })} testID="edit-compulsory" />
        <SwitchRow title="Tell students" meta={notify ? "They get a notification about this change" : "Off: nobody is told"} value={notify} onChange={setNotify} testID="edit-notify" />
        {error ? (
          <T v="small" tone="alert" accessibilityRole="alert" testID="edit-error">
            {error}
          </T>
        ) : null}
        <Button label="Save changes" busy={!!busy} onPress={save} testID="edit-save" />
        <T v="caption" tone="muted" num>
          {`Was ${dayLabel(s.date)}, ${rangeLabel(s.start, s.end)}.`}
        </T>
      </View>
    </Sheet>
  );
}
