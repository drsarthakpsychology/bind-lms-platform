import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import { useLastAnswer } from "@/api/choice";
import type * as W from "@/api/contract";
import { useAdminAction, useRefreshAdmin } from "@/admin/api";
import { DateField } from "@/admin/date-field";
import { FinderLink, ListFinder, useListFind } from "@/admin/finder";
import { ActionBar, FilterChips, Quiet, SelectRow, SmallButton } from "@/admin/kit";
import { guarded, useAdminRole } from "@/admin/role";
import { ApiFailure, messageOf } from "@/api/errors";
import { EmptyState, Footer, LockLine, NotLoaded, Pinned, Screen, SlotRows } from "@/admin/ui";
import { Button, Field, Label, RowsSkeleton, screenList, Sheet, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Press } from "@/motion";
import { layout, space, useTheme } from "@/theme";
import { cohortStore, useBatchShown } from "../api";
import { WEEKDAYS, weekdayNumber, type Weekday } from "../contract";
import { addDays, clockOf, dateLabel, todayIST } from "../logic";
import { adminOnlineCalls, assignLine, classWhen, previewLine, skippedWhy, useOnlineAssign, type AssignOptions } from "../online";
import { ClinicRequestsSkeleton, Pills } from "./kit";


const studentPerson = (p: { name: string | null; roll: string | null }) => ({ name: p.name, roll: p.roll });

const NOT_SET_UP = <EmptyState title="Online attendance is not set up yet" body="Marking students online starts here once it is switched on." testID="online-off" />;

/** "Tue 22 Dec, 5:04 pm" for a moment. */
const whenAt = (iso: string) => {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? `${dateLabel(todayIST(t))}, ${clockOf(iso)}` : "";
};

/** Undo for one action. A failed Undo says why and offers Try again (every Undo step can be repeated); not when it was already undone. */
function useUndo() {
  const qc = useQueryClient();
  const { role } = useAdminRole();
  return React.useCallback(
    function undo(batchId: string): Promise<unknown> {
      return guarded(role, "clinic", async () => {
        try {
          await adminOnlineCalls.undo(batchId);
          haptic.success();
          toast.show("Undone.");
        } catch (e) {
          haptic.warn();
          const again = !(e instanceof ApiFailure && e.code === "conflict");
          toast.show(messageOf(e), again ? { action: { label: "Try again", onPress: () => void undo(batchId) } } : undefined);
        } finally {
          void qc.invalidateQueries({ queryKey: ["admin"] });
        }
      });
    },
    [qc, role],
  );
}

function RowFrame({ children }: { children: React.ReactNode }) {
  const c = useTheme();
  return <View style={{ borderTopWidth: 1, borderColor: c.hairline }}>{children}</View>;
}

/* ------------------------------------------------------------- mark online */

const DAY_SHORT: Record<Weekday, string> = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" };

/** A weekday that turns on and off (several can be on). */
function DayToggle({ day, on, onPress }: { day: Weekday; on: boolean; onPress: () => void }) {
  const c = useTheme();
  return (
    <Press
      testID={`online-day-${day}`}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      accessibilityLabel={DAY_SHORT[day]}
      onPress={() => {
        haptic.select();
        onPress();
      }}
      scale={0.95}
      style={{ minHeight: layout.target, justifyContent: "center" }}
      innerStyle={{ minHeight: 36, minWidth: 48, paddingHorizontal: space[3], alignItems: "center", justifyContent: "center", borderRadius: 10, borderWidth: 1.5, borderColor: on ? c.ink : c.cardLine, backgroundColor: on ? c.ink : "transparent" }}
    >
      <T v="small" style={{ color: on ? c.bg : c.ink }}>
        {DAY_SHORT[day]}
      </T>
    </Press>
  );
}

/** Recent Mark online and decision actions, each with Undo while it can be taken back. */
function RecentSheet({ open, onClose, batches }: { open: boolean; onClose: () => void; batches: W.ClinicOnlineBatch[] }) {
  const { canWrite } = useAdminRole();
  const undo = useUndo();
  return (
    <Sheet open={open} onClose={onClose} title="Recent actions" testID="online-recent-sheet">
      <View style={{ gap: space[3] }}>
        {batches.length ? (
          batches.map((b) => (
            <View key={b.id} testID={`online-batch-${b.id}`} style={{ gap: space[1], paddingVertical: space[2] }}>
              <T v="bodyStrong">{b.kind === "assign" ? "Marked online" : "Decided requests"}</T>
              <T v="small" tone="muted" num>
                {b.students} {b.students === 1 ? "student" : "students"}, {b.sessions} {b.sessions === 1 ? "class" : "classes"} · {whenAt(b.at)}
                {b.by ? ` · ${b.by}` : ""}
              </T>
              {b.reason ? (
                <T v="small" tone="muted">
                  “{b.reason}”
                </T>
              ) : null}
              {b.undone ? (
                <T v="small" tone="muted">
                  Undone
                </T>
              ) : canWrite ? (
                <View style={{ flexDirection: "row" }}>
                  <SmallButton label="Undo" onPress={() => undo(b.id)} testID={`online-batch-${b.id}-undo`} />
                </View>
              ) : null}
            </View>
          ))
        ) : (
          <T v="small" tone="muted">
            Nothing yet.
          </T>
        )}
      </View>
    </Sheet>
  );
}

type Mode = "pick" | "week";

/** The classes to show and pick from: the ones inside the dates picked. */
export function shownSessions(list: W.ClinicOnlineSession[], from: string, to: string): W.ClinicOnlineSession[] {
  return list.filter((s) => (!from || s.date >= from) && (!to || s.date <= to));
}

/** What the Confirm sends; also the key a preview belongs to. */
export function assignBody(o: { cohortId: string; userIds: string[]; mode: Mode; sessionIds: string[]; days: Weekday[]; from: string; to: string; reason: string }): W.ClinicOnlineAssignBody {
  const base = { cohortId: o.cohortId, userIds: [...o.userIds].sort(), ...(o.reason.trim() ? { reason: o.reason.trim() } : {}) };
  return o.mode === "week" ? { ...base, rule: { weekdays: o.days.map(weekdayNumber).sort(), from: o.from, to: o.to } } : { ...base, sessionIds: [...o.sessionIds].sort() };
}

/** What is missing before the count can be asked for, in plain words; null when ready. */
export function assignMissing(o: { userIds: string[]; mode: Mode; sessionIds: string[]; days: Weekday[]; from: string; to: string }): string | null {
  if (!o.userIds.length) return "Pick at least one student.";
  if (o.mode === "pick") return o.sessionIds.length ? null : "Pick at least one class.";
  if (!o.days.length) return "Pick at least one weekday.";
  if (!o.from || !o.to) return "Pick the first and last date.";
  if (o.to < o.from) return "The last date is before the first. Pick the dates again.";
  return null;
}

function MarkPart({ o, wait, from, to, setRange }: { o: AssignOptions; /** Other dates are not here yet: the students stay, and this stands where the classes go. */ wait: React.ReactNode | null; from: string; to: string; setRange: (from: string, to: string) => void }) {
  const { canWrite } = useAdminRole();
  const [step, setStep] = React.useState<"students" | "classes">("students");
  const [users, setUsers] = React.useState<string[]>([]);
  const [mode, setMode] = React.useState<Mode>("pick");
  const [sessionIds, setSessionIds] = React.useState<string[]>([]);
  const [days, setDays] = React.useState<Weekday[]>([]);
  const [reason, setReason] = React.useState("");
  const [recent, setRecent] = React.useState(false);
  const [preview, setPreview] = React.useState<{ key: string; r: W.ClinicOnlineAssignResult } | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const { run, busy } = useAdminAction();
  const undo = useUndo();
  const students = React.useMemo(() => o.students.map((p) => ({ ...p, id: p.userId })), [o.students]);
  const find = useListFind({ items: students, person: studentPerson });
  const cohortId = o.cohortId ?? "";
  // Only classes on screen: inside the dates picked (while new dates load, `o` is the answer before: it keeps the picks still inside the dates, and its rows are not drawn).
  const sessions = React.useMemo(() => shownSessions(o.sessions, from, to), [o.sessions, from, to]);
  // A date change hides some classes: their picks go too, so nothing hidden is counted or saved.
  // Adjusted while drawing (React's pattern for state that follows a prop), not in an effect.
  const [listSeen, setListSeen] = React.useState(sessions);
  if (listSeen !== sessions) {
    setListSeen(sessions);
    const kept = sessionIds.filter((id) => sessions.some((s) => s.id === id));
    if (kept.length !== sessionIds.length) setSessionIds(kept);
  }
  const visibleIds = sessionIds.filter((id) => sessions.some((s) => s.id === id));
  const body = assignBody({ cohortId, userIds: users, mode, sessionIds: visibleIds, days, from, to, reason });
  const key = JSON.stringify({ ...body, reason: undefined });
  const ready = preview && preview.key === key ? preview.r : null;
  const missing = assignMissing({ userIds: users, mode, sessionIds: visibleIds, days, from, to });
  const toggle = <V,>(set: React.Dispatch<React.SetStateAction<V[]>>, v: V) => set((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]));

  if (!canWrite) {
    return (
      <View style={{ gap: space[3] }}>
        <LockLine testID="online-mark-locked" />
        <Button kind="quiet" label="Recent actions" onPress={() => setRecent(true)} testID="online-recent" />
        <RecentSheet open={recent} onClose={() => setRecent(false)} batches={o.batches} />
      </View>
    );
  }

  const check = async () => {
    if (missing) return setError(missing);
    setError(null);
    const r = await run("clinic", () => adminOnlineCalls.assign({ ...body, dryRun: true }), { tag: "check" });
    if (r !== undefined) setPreview({ key, r });
  };
  const confirm = async () => {
    if (!ready) return;
    const r = await run("clinic", () => adminOnlineCalls.assign(body), { tag: "confirm" });
    if (r === undefined) return;
    setPreview(null);
    setUsers([]);
    setSessionIds([]);
    setDays([]);
    setReason("");
    setStep("students");
    const batch = r.batchId;
    toast.show(assignLine(r), batch ? { action: { label: "Undo", onPress: () => void undo(batch) } } : undefined);
  };

  if (step === "students") {
    const shown = find.rows;
    return (
      <>
        <Pinned>
          <ListFinder find={find} placeholder="Find a student" label="Find a student by name or roll number" right={shown.length ? <FinderLink label={`Pick all ${shown.length}`} onPress={() => setUsers((u) => [...new Set([...u, ...shown.map((p) => p.userId)])])} testID="online-students-all" /> : null} testID="online-students-find" />
        </Pinned>
        <Footer>
          {users.length ? (
            <ActionBar count={users.length} onClear={() => setUsers([])} testID="online-students-bar">
              <Button small full={false} label="Next: pick classes" onPress={() => setStep("classes")} testID="online-next" />
            </ActionBar>
          ) : null}
        </Footer>
        {find.query.trim() ? null : (
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
            <T v="small" tone="muted" style={{ flex: 1 }}>
              Pick the students, then the classes.
            </T>
            {o.batches.length ? <FinderLink label="Recent actions" onPress={() => setRecent(true)} testID="online-recent" /> : null}
          </View>
        )}
        <SlotRows
          list={
            shown.length
              ? screenList<(typeof students)[number]>({
                  data: shown,
                  keyOf: (p) => p.userId,
                  render: (p) => (
                    <RowFrame>
                      <SelectRow on={users.includes(p.userId)} onToggle={() => toggle(setUsers, p.userId)} label={`Pick ${p.name ?? "student"}`} testID={`os-${p.userId}`}>
                        <View style={{ minHeight: layout.row, justifyContent: "center", paddingVertical: space[2] }}>
                          <T v="bodyStrong">{p.name ?? "Student"}</T>
                          {p.roll ? (
                            <T v="small" tone="muted" num>
                              {p.roll}
                            </T>
                          ) : null}
                        </View>
                      </SelectRow>
                    </RowFrame>
                  ),
                })
              : null
          }
        />
        {shown.length ? null : <Quiet>{find.query.trim() ? "No student matches. Check the spelling, or try the roll number." : "No students in this batch yet."}</Quiet>}
        <RecentSheet open={recent} onClose={() => setRecent(false)} batches={o.batches} />
      </>
    );
  }

  return (
    <>
      <Footer>
        <View style={{ gap: space[2] }} testID="online-confirm-bar">
          {ready ? (
            <>
              <T v="bodyStrong" testID="online-preview" accessibilityLiveRegion="polite">
                {previewLine(ready)}
              </T>
              {skippedWhy(ready) ? (
                <T v="small" tone="muted">
                  Skipped: {skippedWhy(ready)}.
                </T>
              ) : null}
              <Button label="Confirm" busy={busy === "confirm"} needsServer onPress={() => confirm()} testID="online-confirm" />
            </>
          ) : (
            <>
              {error ? (
                <T v="small" tone="alert" accessibilityRole="alert" testID="online-mark-error">
                  {error}
                </T>
              ) : null}
              <Button label="Check what will be marked" busy={busy === "check"} needsServer onPress={() => check()} testID="online-check" />
            </>
          )}
        </View>
      </Footer>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
        <T v="bodyStrong" num style={{ flex: 1 }}>
          {users.length} {users.length === 1 ? "student" : "students"} picked
        </T>
        <FinderLink label="Change" onPress={() => setStep("students")} testID="online-back" />
      </View>
      <FilterChips
        label="Which classes"
        value={mode}
        onChange={(m) => {
          setMode(m);
          setError(null);
        }}
        testID="online-mode"
        options={[
          { id: "pick", name: "Pick classes" },
          { id: "week", name: "Every week" },
        ]}
      />
      <View style={{ flexDirection: "row", gap: space[3] }}>
        <View style={{ flex: 1 }}>
          <DateField label={mode === "week" ? "First day" : "From"} value={from} onChange={(v) => setRange(v, to < v ? v : to)} testID="online-from" />
        </View>
        <View style={{ flex: 1 }}>
          <DateField label={mode === "week" ? "Last day" : "To"} value={to} min={from} onChange={(v) => setRange(from, v)} testID="online-to" />
        </View>
      </View>
      {mode === "week" ? (
        <View style={{ gap: space[2] }}>
          <Label>On these days</Label>
          <View accessibilityLabel="Weekdays" style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
            {WEEKDAYS.map((d) => (
              <DayToggle key={d} day={d} on={days.includes(d)} onPress={() => toggle(setDays, d)} />
            ))}
          </View>
          <T v="small" tone="muted">
            Every in-person class on those days, past and coming.
          </T>
        </View>
      ) : null}
      <Field label="Reason (optional)" value={reason} onChangeText={setReason} maxLength={200} placeholder="For example: college on Tuesdays" testID="online-mark-reason" />
      {mode === "pick" ? (
        <View style={{ gap: space[2] }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Label>Classes</Label>
            <View style={{ flex: 1 }} />
            {sessions.length && !wait ? <FinderLink label={`Pick all ${sessions.length}`} onPress={() => setSessionIds(sessions.map((s) => s.id))} testID="online-classes-all" /> : null}
          </View>
          {wait ? (
            wait
          ) : sessions.length ? (
            <View>
              {sessions.map((s) => (
                <RowFrame key={s.id}>
                  <SelectRow on={sessionIds.includes(s.id)} onToggle={() => toggle(setSessionIds, s.id)} label={`Pick ${s.title}, ${classWhen(s)}`} testID={`oc-${s.id}`}>
                    <View style={{ minHeight: layout.row, justifyContent: "center", paddingVertical: space[2] }}>
                      <T v="bodyStrong">{s.title}</T>
                      <T v="small" tone="muted" num>
                        {classWhen(s)}
                      </T>
                    </View>
                  </SelectRow>
                </RowFrame>
              ))}
            </View>
          ) : (
            <Quiet>No in-person classes in those dates. Change the dates.</Quiet>
          )}
        </View>
      ) : null}
    </>
  );
}

/* ------------------------------------------------------------------ screen */

/**
 * Mark online: for students the admin marks directly (pick students, then
 * classes or every chosen weekday between two dates; the count first, then
 * Confirm). What students ask for is on the Requests page.
 */
export function AdminOnlineScreen() {
  const [range, setRangeState] = React.useState(() => ({ from: todayIST(), to: addDays(todayIST(), 30) }));
  const q = useOnlineAssign(range.from, range.to);
  const { refresh, refreshing } = useRefreshAdmin();
  // Another range or batch loading: the batches, and for the same batch the students and what is picked, stay.
  const d = useLastAnswer(q.data);
  const cohortId = useBatchShown(q.data);
  return (
    <Screen listSlot testID="admin-online" title="Mark online" onRefresh={refresh} refreshing={refreshing}>
      {!d ? (
        <NotLoaded q={q} what="the classes" loading={<ClinicRequestsSkeleton />} />
      ) : !d.ready ? (
        NOT_SET_UP
      ) : (
        <View style={{ gap: space[4] }}>
          {d.cohorts.length > 1 && cohortId ? <Pills label="Batch" value={cohortId} onChange={(id) => cohortStore.set({ id })} options={d.cohorts} testID="online-cohort" /> : null}
          {d.cohortId === cohortId ? <MarkPart key={`m-${cohortId}`} o={d} wait={q.data ? null : <NotLoaded q={q} what="the classes" loading={<RowsSkeleton rows={4} />} />} from={range.from} to={range.to} setRange={(from, to) => setRangeState({ from, to })} /> : <NotLoaded q={q} what="the classes" loading={<ClinicRequestsSkeleton />} />}
        </View>
      )}
    </Screen>
  );
}
