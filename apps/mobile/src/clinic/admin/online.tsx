import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { useAdminAction, useRefreshAdmin } from "@/admin/api";
import { DateField } from "@/admin/date-field";
import type { FindChip } from "@/admin/find";
import { FinderLink, ListFinder, useListFind } from "@/admin/finder";
import { ActionBar, FilterChips, Quiet, ScrollTabs, SelectRow, SmallButton, Status } from "@/admin/kit";
import { guarded, useAdminRole } from "@/admin/role";
import { ApiFailure, messageOf, reasonOf } from "@/api/errors";
import { EmptyState, Footer, LockLine, Pinned, Screen, SlotRows } from "@/admin/ui";
import { Button, Field, Label, screenList, Sheet, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Press } from "@/motion";
import { layout, space, useTheme } from "@/theme";
import { cohortStore } from "../api";
import { WEEKDAYS, weekdayNumber, type Weekday } from "../contract";
import { addDays, clockOf, dateLabel, todayIST } from "../logic";
import { adminOnlineCalls, assignLine, classWhen, decideLine, ONLINE_TONE, ONLINE_WORD, previewLine, skippedWhy, useOnlineAssign, useOnlineQueue, type AssignOptions } from "../online";
import { ClinicRequestsSkeleton, Pills } from "./kit";

type Row = W.ClinicOnlineQueueRow;

/** The queue's chips: what the admin works through, then what is decided. */
export const QUEUE_CHIPS: FindChip<Row>[] = [
  { id: "pending", label: "Waiting", test: (r) => r.status === "pending" },
  { id: "approved", label: "Approved", test: (r) => r.status === "approved" },
  { id: "declined", label: "Not approved", test: (r) => r.status === "declined" },
];
const rowPerson = (r: Row) => ({ name: r.name, roll: r.roll });
const studentPerson = (p: { name: string | null; roll: string | null }) => ({ name: p.name, roll: p.roll });

/** Waiting ones oldest first (first asked, first answered); decided ones newest first. Withdrawn ones are not shown. */
export function queueOrder(rows: Row[]): Row[] {
  const waiting = rows.filter((r) => r.status === "pending").sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
  const decided = rows.filter((r) => r.status === "approved" || r.status === "declined").sort((a, b) => ((a.decidedAt ?? a.createdAt) < (b.decidedAt ?? b.createdAt) ? 1 : -1));
  return [...waiting, ...decided];
}

const NOT_SET_UP = <EmptyState title="Online attendance is not set up yet" body="Requests and Mark online show here once it is switched on." testID="online-off" />;

/** "Tue 22 Dec, 5:04 pm" for a moment. */
const whenAt = (iso: string) => {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? `${dateLabel(todayIST(t))}, ${clockOf(iso)}` : "";
};

/** Undo for one action, from a toast or the Recent list. */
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

/* ---------------------------------------------------------------- requests */

function RequestRow({ r }: { r: Row }) {
  return (
    <View style={{ minHeight: layout.row, paddingVertical: space[3], gap: space[1] }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <T v="bodyStrong">{r.name ?? r.roll ?? "Student"}</T>
          <T v="small" tone="muted" num>
            {r.session.title} · {classWhen(r.session)}
          </T>
        </View>
        <Status tone={ONLINE_TONE[r.status]}>{ONLINE_WORD[r.status]}</Status>
      </View>
      {r.reason ? (
        <T v="small" tone="muted">
          “{r.reason}”
        </T>
      ) : null}
      {r.decisionNote ? (
        <T v="small" tone="muted">
          Your note: {r.decisionNote}
        </T>
      ) : null}
    </View>
  );
}

/** Not approve: an optional note the students see, then send. */
function DeclineSheet({ ids, onClose, onDone }: { ids: string[] | null; onClose: () => void; onDone: (r: W.ClinicOnlineDecideResult) => void }) {
  const [note, setNote] = React.useState("");
  const { run, busy } = useAdminAction();
  const go = async () => {
    if (!ids) return;
    const r = await run("clinic", () => adminOnlineCalls.decide({ ids, decision: "decline", ...(note.trim() ? { note: note.trim() } : {}) }));
    if (r !== undefined) {
      setNote("");
      onDone(r);
    }
  };
  return (
    <Sheet open={!!ids} onClose={onClose} title={ids && ids.length > 1 ? `Not approve ${ids.length} requests` : "Not approve"} testID="online-decline-sheet">
      <View style={{ gap: space[4] }}>
        <Field label="Note to the student (optional)" value={note} onChangeText={setNote} maxLength={200} placeholder="For example: please come in person" testID="online-decline-note" />
        <Button kind="quiet" label="Not approve" busy={!!busy} onPress={() => go()} testID="online-decline-go" />
      </View>
    </Sheet>
  );
}

function RequestsPart({ q }: { q: ReturnType<typeof useOnlineQueue> }) {
  const { canWrite } = useAdminRole();
  const rows = React.useMemo(() => queueOrder(q.data?.requests ?? []), [q.data]);
  const find = useListFind({ items: rows, person: rowPerson, chips: QUEUE_CHIPS });
  const [picked, setPicked] = React.useState<string[]>([]);
  const [declining, setDeclining] = React.useState<string[] | null>(null);
  const { run, busy } = useAdminAction();
  const undo = useUndo();
  const shown = find.rows;
  const typing = !!find.query.trim();
  const pick = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  // Only what is still on the list can be acted on (a row decided by someone else moves chips).
  const live = picked.filter((id) => rows.some((r) => r.id === id));
  const done = (decision: "approve" | "decline", r: W.ClinicOnlineDecideResult) => {
    setPicked([]);
    setDeclining(null);
    const batch = r.batchId;
    toast.show(decideLine(decision, r), batch ? { action: { label: "Undo", onPress: () => void undo(batch) } } : undefined);
  };
  const approve = async () => {
    const r = await run("clinic", () => adminOnlineCalls.decide({ ids: live, decision: "approve" }));
    if (r !== undefined) done("approve", r);
  };
  const emptyLine = typing ? "No student matches. Check the spelling, or try the roll number." : find.chip === "pending" ? "Nothing waiting." : find.chip === "approved" ? "Nothing approved yet." : "Nothing turned down.";
  return (
    <>
      <Pinned>
        <ListFinder
          find={find}
          chips={QUEUE_CHIPS}
          placeholder="Find a student"
          label="Find a student by name or roll number"
          noun={{ one: "request", many: "requests" }}
          right={canWrite && shown.length ? <FinderLink label={`Pick all ${shown.length}`} onPress={() => setPicked(shown.map((r) => r.id))} testID="online-pick-all" /> : null}
          testID="online-find"
        />
      </Pinned>
      <Footer>
        {canWrite && live.length ? (
          <ActionBar count={live.length} onClear={() => setPicked([])} noun="requests" testID="online-bar">
            <SmallButton label="Approve" busy={busy === "clinic"} onPress={() => approve()} testID="online-approve" />
            <SmallButton label="Not approve" danger onPress={() => setDeclining(live)} testID="online-decline" />
          </ActionBar>
        ) : null}
      </Footer>
      <SlotRows
        list={
          shown.length
            ? screenList<Row>({
                data: shown,
                keyOf: (r) => r.id,
                typeOf: () => (canWrite ? "pick" : "read"),
                render: (r) => (
                  <RowFrame>
                    {canWrite ? (
                      <View testID={`oq-${r.id}`}>
                        <SelectRow on={picked.includes(r.id)} onToggle={() => pick(r.id)} label={`Pick ${r.name ?? "student"}, ${r.session.title}`} testID={`oq-${r.id}`}>
                          <RequestRow r={r} />
                        </SelectRow>
                      </View>
                    ) : (
                      <View testID={`oq-${r.id}`}>
                        <RequestRow r={r} />
                      </View>
                    )}
                  </RowFrame>
                ),
              })
            : null
        }
      />
      {shown.length ? null : <Quiet>{emptyLine}</Quiet>}
      <DeclineSheet ids={declining} onClose={() => setDeclining(null)} onDone={(r) => done("decline", r)} />
    </>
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

function MarkPart({ o, from, to, setRange }: { o: AssignOptions; from: string; to: string; setRange: (from: string, to: string) => void }) {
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
  // Only classes on screen: inside the dates picked (the old list stays drawn while the new dates load).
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
        {shown.length ? null : <Quiet>{find.query.trim() ? "No student matches. Check the spelling, or try the roll number." : "No students in this cohort yet."}</Quiet>}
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
            {sessions.length ? <FinderLink label={`Pick all ${sessions.length}`} onPress={() => setSessionIds(sessions.map((s) => s.id))} testID="online-classes-all" /> : null}
          </View>
          {sessions.length ? (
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

type Tab = "requests" | "mark";
const TABS: { id: Tab; name: string }[] = [
  { id: "requests", name: "Requests" },
  { id: "mark", name: "Mark online" },
];

/**
 * Online attendance for in-person classes (docs/app/ONLINE_ATTENDANCE.md):
 * the students' requests to approve or not, one or many, with Undo; and Mark
 * online, for students the admin marks directly (pick students, then classes
 * or every chosen weekday between two dates; the count first, then Confirm).
 */
export function AdminOnlineScreen() {
  const [tab, setTab] = React.useState<Tab>("requests");
  const q = useOnlineQueue();
  const [range, setRangeState] = React.useState(() => ({ from: todayIST(), to: addDays(todayIST(), 30) }));
  const opts = useOnlineAssign(range.from, range.to);
  const { refresh, refreshing } = useRefreshAdmin();
  const d = q.data;
  const cohorts = d?.cohorts.length ? d.cohorts : (opts.data?.cohorts ?? []);
  const cohortId = d?.cohortId ?? opts.data?.cohortId ?? null;
  const off = (d && !d.ready) || (tab === "mark" && opts.data && !opts.data.ready);
  const waiting = d?.counts.pending ?? 0;
  return (
    <Screen listSlot testID="admin-online" title="Online attendance" lead={waiting ? `${waiting} waiting` : undefined} onRefresh={refresh} refreshing={refreshing}>
      {q.isError && !d ? (
        <EmptyState title="Could not load. Pull to try again." body={reasonOf(q.error)} testID="online-error" />
      ) : !d ? (
        <ClinicRequestsSkeleton />
      ) : off ? (
        NOT_SET_UP
      ) : (
        <View style={{ gap: space[4] }}>
          {cohorts.length > 1 && cohortId ? <Pills label="Cohort" value={cohortId} onChange={(id) => cohortStore.set({ id })} options={cohorts} testID="online-cohort" /> : null}
          <ScrollTabs tabs={TABS} value={tab} onChange={setTab} />
          {tab === "requests" ? (
            <RequestsPart key={`r-${cohortId}`} q={q} />
          ) : opts.data ? (
            <MarkPart key={`m-${cohortId}`} o={opts.data} from={range.from} to={range.to} setRange={(from, to) => setRangeState({ from, to })} />
          ) : opts.isError ? (
            <EmptyState title="Could not load. Pull to try again." body={reasonOf(opts.error)} />
          ) : (
            <ClinicRequestsSkeleton />
          )}
        </View>
      )}
    </Screen>
  );
}
