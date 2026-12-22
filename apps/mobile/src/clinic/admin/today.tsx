import { CalendarClock, CalendarDays, CalendarOff, ChartColumn, ClipboardList, Hospital, MonitorPlay, Play, Plus, QrCode, SlidersHorizontal, StickyNote } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { go } from "@/api/prefetch";
import { useAdminAction, useRefreshAdmin } from "@/admin/api";
import { useAdminRole } from "@/admin/role";
import { EmptyState, Group, Locked, Panel, Screen, Tiles } from "@/admin/ui";
import { Button, Field, IconDot, Row, Sheet, T } from "@/ds";
import { Enter } from "@/motion";
import { space, useTheme } from "@/theme";
import { adminClinicCalls, cohortStore, useAdminClinicToday, useSessionMonth } from "../api";
import { useOnlineQueue } from "../online";
import { ClinicDaySkeleton, ClinicLoaded, Pills } from "./kit";
import { SearchBox, SmallButton } from "@/admin/kit";
import { addDays, dateLabel, isOpdKind, minutesOf, rangeLabel, relDay, sessionTitle, timeLabel } from "../logic";
import type { AdminSession, Ref } from "../contract";
import { KIND_ICON } from "../parts";
import { NewSessionSheet, nextDraft, repeatTag, SessionManage } from "./session-day";
import { SessionCalendar, SessionQuick } from "./session-calendar";

/** "8 in · 2 left · 3 not here · 1 late". */
export function countsLine(s: AdminSession): string {
  const n = s.counts;
  if (s.status === "cancelled") return "Cancelled";
  if (!n.expected) return "No students expected";
  const parts = [`${n.in} in`, n.out ? `${n.out} left` : "", `${n.missing} not here`, n.late ? `${n.late} late` : "", n.leave ? `${n.leave} on leave` : ""].filter(Boolean);
  return parts.join(" · ");
}

export const openSession = (id: string) => go(`/admin/clinic/session/${encodeURIComponent(id)}`);
export const openCode = (id: string) => go(`/admin/clinic/code/${encodeURIComponent(id)}`);

/** Minutes since midnight in India, where the clinic is. */
const nowIst = () => {
  const d = new Date(Date.now() + 5.5 * 3600_000);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
};
/** The session running now, else the next one today: the one that gets the lime Show code. */
export function currentSession(list: AdminSession[], now = nowIst()): string | null {
  const live = list.filter((s) => s.status !== "cancelled");
  const on = live.find((s) => minutesOf(s.start) - 20 <= now && now < minutesOf(s.end));
  return (on ?? live.find((s) => minutesOf(s.start) > now) ?? live[0])?.id ?? null;
}

/**
 * One session as the admin sees it: when, what, who is in, and the two things
 * done from here all day: Show code and Who is in. `prefix` keeps the Home and
 * Clinic test ids apart.
 */
export function SessionCard({ s, current, prefix, today, manage, cohorts }: { s: AdminSession; current: boolean; prefix: string; /** Today in India: Show code and Start tracking only on the session's own day. */ today?: string; /** Remove, Cancel, Stop repeating under the card. */ manage?: boolean; /** With `manage`: Edit and Cancel session with Undo (the calendar). */ cohorts?: Ref[] }) {
  const c = useTheme();
  const Icon = KIND_ICON[s.kind] ?? CalendarClock;
  const cancelled = s.status === "cancelled";
  const n = s.counts;
  const { canWrite } = useAdminRole();
  const { run, busy } = useAdminAction();
  const lock = React.useRef(false);
  const notStarted = !isOpdKind(s.kind) && !!s.tracking?.ready && s.tracking.state === "not_started";
  // Ended (End session): no code to show, only the list.
  const onItsDay = (!today || s.date === today) && s.tracking?.state !== "ended";
  // OPD is marked by the admin: no Start, no code, only the list to mark.
  const opd = isOpdKind(s.kind);
  const listLabel = opd ? "Mark who came" : !today || s.date === today ? "Who is in" : s.date < today ? "Who was in" : "Students";
  const start = async () => {
    if (lock.current) return;
    lock.current = true;
    try {
      await run("clinic", () => adminClinicCalls.track(s.id, "start"), { done: "Tracking started" });
    } finally {
      lock.current = false;
    }
  };
  return (
    <Panel testID={`${prefix}-${s.id}-card`} style={{ gap: space[3] }}>
      <View style={{ flexDirection: "row", gap: space[3], alignItems: "flex-start" }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: current && !cancelled ? c.ink : c.bg, alignItems: "center", justifyContent: "center" }}>
          <Icon size={18} color={current && !cancelled ? c.bg : c.muted} />
        </View>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <T v="bodyStrong" style={cancelled ? { textDecorationLine: "line-through", color: c.muted } : undefined}>
            {sessionTitle(s)}
          </T>
          <T v="small" tone="muted" num>
            {rangeLabel(s.start, s.end)}
            {s.place ? ` · ${s.place}` : s.link ? " · Online" : ""}
          </T>
          <T v="caption" tone="muted" testID={`${prefix}-${s.id}-repeat`}>
            {repeatTag(s)}
          </T>
        </View>
        {n.expected && !cancelled ? (
          <View accessible accessibilityLabel={`${n.in + n.out} of ${n.expected} came`} style={{ alignItems: "flex-end" }}>
            <T v="h3" num>
              {n.in + n.out}/{n.expected}
            </T>
            <T v="caption" tone="muted">
              came
            </T>
          </View>
        ) : null}
      </View>
      <T v="small" tone={cancelled ? "muted" : "ink"} num>
        {countsLine(s)}
      </T>
      {!cancelled && s.tracking?.ready ? (
        <T v="small" tone="muted" num testID={`${prefix}-${s.id}-tracking`}>
          {s.tracking.line}
        </T>
      ) : null}
      {!cancelled && !onItsDay ? (
        <View style={{ flexDirection: "row", gap: space[2], alignItems: "center" }}>
          <SmallButton label={listLabel} onPress={() => openSession(s.id)} testID={`${prefix}-${s.id}-list`} />
        </View>
      ) : !cancelled && notStarted ? (
        <View style={{ flexDirection: "row", gap: space[2], alignItems: "center" }}>
          {canWrite && s.tracking?.canStart ? (
            <View style={{ flex: 1 }}>
              <Button small label="Start tracking" icon={<Play size={18} color={c.onPrimary} />} busy={!!busy} onPress={() => start()} testID={`${prefix}-${s.id}-start`} />
            </View>
          ) : null}
          <SmallButton label="Who is in" onPress={() => openSession(s.id)} testID={`${prefix}-${s.id}-list`} />
        </View>
      ) : !cancelled ? (
        <View style={{ flexDirection: "row", gap: space[2], alignItems: "center" }}>
          {!opd ? (current ? (
            <View style={{ flex: 1 }}>
              <Button small label="Show code" icon={<QrCode size={18} color={c.onPrimary} />} onPress={() => openCode(s.id)} testID={`${prefix}-${s.id}-code`} />
            </View>
          ) : (
            <SmallButton label="Show code" icon={<QrCode size={18} color={c.ink} />} onPress={() => openCode(s.id)} testID={`${prefix}-${s.id}-code`} />
          )) : null}
          <SmallButton label={opd ? "Mark who came" : "Who is in"} onPress={() => openSession(s.id)} testID={`${prefix}-${s.id}-list`} />
        </View>
      ) : null}
      {manage && cohorts ? <SessionQuick s={s} cohorts={cohorts} prefix={prefix} /> : null}
      {manage ? <SessionManage s={s} prefix={prefix} hideCancel={!!cohorts} /> : null}
    </Panel>
  );
}

/** One cell of the Clinic button grid: two to a line, equal widths. */
const QUICK_CELL = { flexGrow: 1, flexBasis: "40%", minWidth: 0 } as const;
const STRETCH = { alignSelf: "stretch" } as const;

/** The note students see on today's schedule. */
function NoteSheet({ open, onClose, date, note, cohortId }: { open: boolean; onClose: () => void; date: string; note: string | null; cohortId: string }) {
  const [text, setText] = React.useState(note ?? "");
  const { run, busy } = useAdminAction();
  return (
    <Sheet open={open} onClose={onClose} title="Note on today's schedule" testID="note-sheet">
      <View style={{ gap: space[4] }}>
        <Field label="Note to students" value={text} onChangeText={setText} maxLength={200} placeholder="For example: bring your case sheets" testID="note-text" />
        <Button label={text.trim() ? "Save note" : "Remove note"} busy={!!busy} onPress={() => run("clinic", () => adminClinicCalls.dayNote(cohortId, date, text.trim()), { done: text.trim() ? "Note saved" : "Note removed" }).then((r) => r && onClose())} testID="note-save" />
      </View>
    </Sheet>
  );
}


/**
 * Started by the clock, not over, and nobody pressed Start tracking: the case the
 * banner on Clinic is for (the website and the reminder notice use the same rule,
 * src/lib/clinic/start-reminder.ts). Quiet before the attendance database step
 * (`tracking.ready` is false then) and for cancelled sessions.
 */
export function untrackedNow(s: AdminSession, today: string, now: number = nowIst()): boolean {
  const t = s.tracking;
  if (isOpdKind(s.kind) || s.status === "cancelled" || s.date !== today || !t?.ready || t.state !== "not_started" || t.startedAt) return false;
  return minutesOf(s.start) <= now && now < minutesOf(s.end);
}

/** One banner row: what happened, and (for a Super Admin) Start tracking right there. */
function StartBannerRow({ s }: { s: AdminSession }) {
  const c = useTheme();
  const { canWrite } = useAdminRole();
  const { run, busy } = useAdminAction();
  const lock = React.useRef(false);
  const start = async () => {
    if (lock.current) return;
    lock.current = true;
    try {
      await run("clinic", () => adminClinicCalls.track(s.id, "start"), { done: "Tracking started" });
    } finally {
      lock.current = false;
    }
  };
  const mayStart = canWrite && !!s.tracking?.canStart;
  return (
    <View style={{ gap: space[3] }}>
      <View style={{ gap: 2 }}>
        <T v="bodyStrong" style={{ color: c.warnFg }}>
          Session started. Attendance is not being tracked yet.
        </T>
        <T v="small" style={{ color: c.warnFg }} num>
          {sessionTitle(s)}, {rangeLabel(s.start, s.end)}
        </T>
      </View>
      {mayStart ? (
        <Button small label="Start tracking" icon={<Play size={18} color={c.onPrimary} />} busy={!!busy} onPress={() => start()} testID={`clinic-banner-${s.id}-start`} />
      ) : (
        <T v="small" style={{ color: c.warnFg }}>
          Ask a Super Admin to press Start tracking.
        </T>
      )}
    </View>
  );
}

/** Top of Clinic today: one banner for each session that started and is not being tracked. Shows itself when the clock reaches the start. */
export function StartBanner({ sessions, today }: { sessions: AdminSession[]; today: string }) {
  const c = useTheme();
  const [now, setNow] = React.useState(nowIst);
  React.useEffect(() => {
    const id = setInterval(() => setNow(nowIst()), 20_000);
    return () => clearInterval(id);
  }, []);
  const list = sessions.filter((s) => untrackedNow(s, today, now));
  if (!list.length) return null;
  return (
    <View accessibilityLiveRegion="polite" testID="clinic-start-banner" style={{ gap: space[3] }}>
      {list.map((s) => (
        <View key={s.id} style={{ borderRadius: 18, backgroundColor: c.warnBg, borderWidth: 2, borderColor: c.warn, padding: space[4] }}>
          <StartBannerRow s={s} />
        </View>
      ))}
    </View>
  );
}

/**
 * Clinic for the admin: a row of buttons (Today's session, Calendar, Add
 * session, OPD, Leave, Attendance), the day's numbers and sessions with Show
 * code, Coming up, the note, and More (online, sessions, leaves allowed,
 * progress). The calendar opens in a sheet; OPD is one screen of steps.
 */
export function AdminClinicScreen() {
  const [day, setDay] = React.useState<string | undefined>(undefined);
  const q = useAdminClinicToday(day);
  // Opens on today; the next sessions are under Coming up, and Calendar picks another day.
  const first = q.data;
  // Online attendance requests waiting (0 while it is not set up, or on an older server).
  const oq = useOnlineQueue();
  const onlineWaiting = oq.data?.ready ? oq.data.counts.pending : 0;
  const { refresh, refreshing } = useRefreshAdmin();
  const [note, setNote] = React.useState(false);
  const [adding, setAdding] = React.useState<"new" | "next" | null>(null);
  const [calendar, setCalendar] = React.useState(false);
  const [find, setFind] = React.useState("");
  const findGo = () => {
    const t = find.trim();
    go(t ? `/admin/clinic/trackers?q=${encodeURIComponent(t)}` : "/admin/clinic/trackers");
  };
  const [showEnded, setShowEnded] = React.useState(false);
  const c = useTheme();
  // Coming up: the next two weeks after today (the calendar's own reader).
  const t0 = first?.today ?? "";
  const soon = useSessionMonth(t0 ? addDays(t0, 1) : "", t0 ? addDays(t0, 14) : "", !!t0);
  return (
    <Screen tab title="Clinic" lead={first ? dateLabel(first.today, true) : undefined} testID="admin-clinic" onRefresh={refresh} refreshing={refreshing}>
      <ClinicLoaded admin q={q} what="today's sessions" skeleton={<ClinicDaySkeleton />}>
        {(d) => {
          const live = d.sessions.filter((s) => s.status !== "cancelled");
          const isToday = d.date === d.today;
          const cur = isToday ? currentSession(d.sessions) : null;
          const curS = d.sessions.find((s) => s.id === cur) ?? null;
          const sum = (k: "expected" | "in" | "out" | "missing" | "late" | "leave") => live.reduce((n, s) => n + s.counts[k], 0);
          // Ended batches wait behind "Show ended batches" (the open one always shows).
          const pick = d.cohorts.filter((x) => !x.ended || x.id === d.cohortId || showEnded);
          const hiddenEnded = d.cohorts.length - pick.length;
          const next = (soon.data ?? []).filter((s) => s.status !== "cancelled" && s.date > d.today).slice(0, 5);
          return (
            <View style={{ gap: space[5] }}>
              {isToday ? <StartBanner sessions={d.sessions} today={d.today} /> : null}
              {pick.length > 1 ? <Pills label="Cohort" value={d.cohortId} onChange={(id) => cohortStore.set({ id })} options={pick} testID="clinic-cohort" /> : null}
              {hiddenEnded && !showEnded ? <SmallButton label="Show ended batches" onPress={() => setShowEnded(true)} testID="clinic-show-ended" /> : null}
              {/* Today's session on its own line, then an even two-column grid (360dp and up):
                  same height everywhere, labels never cut off, 44px targets. */}
              <View style={{ gap: space[2] }} testID="clinic-quick">
                <Button
                  label={curS ? "Today's session" : "No session today"}
                  icon={<QrCode size={20} color={c.onPrimary} />}
                  disabled={!curS}
                  onPress={() => curS && (isOpdKind(curS.kind) || (curS.tracking?.ready && curS.tracking.state === "not_started") ? openSession(curS.id) : openCode(curS.id))}
                  testID="clinic-today-session"
                />
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
                  <View style={QUICK_CELL}>
                    <Button small kind="quiet" style={STRETCH} label="Calendar" icon={<CalendarDays size={18} color={c.ink} />} onPress={() => setCalendar(true)} testID="clinic-calendar" />
                  </View>
                  <View style={QUICK_CELL}>
                    <Locked>
                      <Button small kind="quiet" style={STRETCH} label="Add session" icon={<Plus size={18} color={c.ink} />} onPress={() => setAdding("new")} testID="clinic-new-session" />
                    </Locked>
                  </View>
                  <View style={QUICK_CELL}>
                    <Button small kind="quiet" style={STRETCH} label="OPD" icon={<Hospital size={18} color={c.ink} />} onPress={() => go("/admin/clinic/opd-hub")} testID="clinic-opd-hub" />
                  </View>
                  <View style={QUICK_CELL}>
                    <Button small kind="quiet" style={STRETCH} label={d.pendingLeaves ? `Leave · ${d.pendingLeaves}` : "Leave"} icon={<CalendarOff size={18} color={c.ink} />} onPress={() => go("/admin/clinic/leaves")} testID="clinic-leaves" />
                  </View>
                  <View style={{ ...QUICK_CELL, flexBasis: "100%" }}>
                    <Button small kind="quiet" style={STRETCH} label="Attendance" icon={<ClipboardList size={18} color={c.ink} />} onPress={() => go("/admin/clinic/sessions")} testID="clinic-sessions" />
                  </View>
                </View>
              </View>
              {d.lastSession ? (
                <Locked>
                  <SmallButton label={`Add the next one after ${sessionTitle(d.lastSession)}`} onPress={() => setAdding("next")} testID="clinic-next-session" />
                </Locked>
              ) : null}
              {/* Find any student fast: opens Progress with their name typed in. */}
              <View style={{ flexDirection: "row", gap: space[2], alignItems: "center" }}>
                <SearchBox value={find} onChange={setFind} onSubmit={findGo} placeholder="Find a student" label="Find a student by name or roll number" testID="clinic-find" />
                <SmallButton label="Find" onPress={findGo} testID="clinic-find-go" />
              </View>
              {!isToday ? (
                <View style={{ gap: space[1] }}>
                  <T v="bodyStrong" num testID="clinic-day-label" accessibilityLiveRegion="polite">
                    {relDay(d.date, d.today) === dateLabel(d.date) ? dateLabel(d.date, true) : `${relDay(d.date, d.today)}, ${dateLabel(d.date)}`}
                  </T>
                  <SmallButton label="Show today" onPress={() => setDay(undefined)} testID="clinic-show-today" />
                </View>
              ) : null}
              <Tiles
                items={[
                  { value: sum("in") + sum("out"), label: `of ${sum("expected")} came${isToday ? " today" : ""}` },
                  { value: sum("late"), label: "late", tone: "warn" },
                  { value: d.pendingLeaves, label: "leave waiting", tone: "warn", onPress: () => go("/admin/clinic/leaves"), testID: "clinic-tile-leaves" },
                ]}
              />
              <Group title={isToday ? "Today" : `Sessions on ${dateLabel(d.date)}`} count={d.sessions.length || undefined}>
                {d.sessions.length ? (
                  d.sessions.map((s, i) => (
                    <Enter key={s.id} i={i}>
                      <SessionCard s={s} current={s.id === cur} prefix="a-s" today={d.today} manage cohorts={d.cohorts} />
                    </Enter>
                  ))
                ) : (
                  <EmptyState title={isToday ? "No sessions today" : "No sessions on this day"} body="Tap Add session to add one." testID="home-timetable" />
                )}
              </Group>
              {isToday && next.length ? (
                <Group title="Coming up">
                  <Panel rows testID="clinic-coming-up">
                    {next.map((s) => (
                      <Row key={s.id} title={sessionTitle(s)} meta={`${dateLabel(s.date)}, ${rangeLabel(s.start, s.end)}`} onPress={() => openSession(s.id)} testID={`clinic-soon-${s.id}`} />
                    ))}
                  </Panel>
                </Group>
              ) : null}
              {isToday ? <Group title="Note to students">
                <Panel testID="admin-note" style={{ gap: space[3] }}>
                  <View style={{ flexDirection: "row", gap: space[3], alignItems: "flex-start" }}>
                    <StickyNote size={18} color={c.muted} />
                    <T v="small" tone={d.note ? "ink" : "muted"} style={{ flex: 1 }}>
                      {d.note || "No note on today's schedule. Students see it at the top of their day."}
                    </T>
                  </View>
                  <Locked>
                    <Button small kind="quiet" full={false} label={d.note ? "Change the note" : "Add a note for today"} onPress={() => setNote(true)} testID="admin-note-edit" />
                  </Locked>
                </Panel>
              </Group> : null}
              <Group title="More">
                <Panel rows>
                  <Row title="Online attendance" meta="Requests to attend online" icon={<IconDot icon={MonitorPlay} />} trailing={onlineWaiting ? `${onlineWaiting} waiting` : undefined} onPress={() => go("/admin/clinic/online")} testID="clinic-online" />
                  <Row title="Sessions" meta="Weekly repeating sessions and the next two weeks" icon={<IconDot icon={CalendarClock} />} onPress={() => go("/admin/clinic/timetable")} testID="clinic-timetable" />
                  <Row title="Leaves allowed" meta="Leaves and OPD cases for each student" icon={<IconDot icon={SlidersHorizontal} />} onPress={() => go("/admin/clinic/allowances")} testID="clinic-allowances" />
                  <Row title="Progress" meta="Attendance and cases for everyone" icon={<IconDot icon={ChartColumn} />} trailing={d.logsDue ? `${d.logsDue} logs due` : undefined} onPress={() => go("/admin/clinic/trackers")} testID="clinic-trackers" />
                </Panel>
              </Group>
              <Sheet open={calendar} onClose={() => setCalendar(false)} title="Calendar" testID="clinic-calendar-sheet">
                {calendar ? (
                  <SessionCalendar
                    date={d.date}
                    today={d.today}
                    days={d.sessionDays}
                    onPick={(v) => {
                      setCalendar(false);
                      setDay(v === d.today ? undefined : v);
                    }}
                  />
                ) : null}
              </Sheet>
              {note && d.cohortId ? <NoteSheet open={note} onClose={() => setNote(false)} date={d.date} note={d.note} cohortId={d.cohortId} /> : null}
              {adding && d.cohortId ? (
                <NewSessionSheet
                  key={adding}
                  open
                  cohorts={d.cohorts}
                  cohortId={d.cohortId}
                  date={d.date >= d.today ? d.date : d.today}
                  prefill={adding === "next" && d.lastSession ? nextDraft(d.lastSession) : undefined}
                  lastDate={d.lastSession?.date ?? null}
                  onClose={() => setAdding(null)}
                />
              ) : null}
            </View>
          );
        }}
      </ClinicLoaded>
    </Screen>
  );
}

/** Admin Home's block: today's sessions with Show code. Quiet when the server has no schedule yet. */
export function AdminTodayBlock() {
  const q = useAdminClinicToday();
  const d = q.data;
  if (!d) return null;
  const cur = currentSession(d.sessions);
  const next = d.sessions.find((s) => s.id === cur);
  return (
    <Group title="Sessions today" count={d.sessions.length || undefined} action={{ label: "Clinic", onPress: () => go("/admin/clinic"), testID: "home-clinic" }}>
      {d.sessions.length ? (
        d.sessions.map((s) => <SessionCard key={s.id} s={s} current={s.id === cur} prefix="home-s" />)
      ) : (
        <Panel>
          <T v="small" tone="muted">
            No sessions today.
          </T>
        </Panel>
      )}
      {next && !isOpdKind(next.kind) ? (
        <T v="caption" tone="muted" style={{ paddingHorizontal: space[1] }}>
          The code changes every few seconds. Show it on this phone at {timeLabel(next.start)}.
        </T>
      ) : null}
    </Group>
  );
}
