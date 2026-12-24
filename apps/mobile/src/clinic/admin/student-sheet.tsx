import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { go } from "@/api/prefetch";
import { FinderLink } from "@/admin/finder";
import { Check, ConfirmSheet, Facts, MoreRows, Notice, Quiet, SmallButton, Tag } from "@/admin/kit";
import { guarded, useAdminRole } from "@/admin/role";
import { EmptyState, Group, Panel, Screen } from "@/admin/ui";
import { Button, Field, Row, Sheet, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { space } from "@/theme";
import { useRefreshAdmin } from "@/admin/api";
import { caseTarget, todayIST } from "../logic";
import type { OpdPlan } from "../contract";
import {
  boardMeta,
  type BoardRow,
  PRIORITY_NAME,
  readRefusal,
  seatShort,
  STATUS_NAME,
  whenLine,
  type Board,
} from "../plan";
import { boardCalls, useBoard, useOpdHistory, useOpdWeek, useWhy } from "../plan-api";
import { BOARD_OFF } from "./board";
import { StudentStretches } from "./away";
import { TravelPartners } from "./pairs";
import { StudentPrefs } from "./opd-prefs";
import { ClinicLoaded, ClinicSectionsSkeleton, Pills } from "./kit";
import { SeatCalendar } from "./seat-calendar";

type Seat = W.ClinicOpdSeat;
type DayAction = Omit<W.ClinicOpdDayActionBody, "cohortId" | "version">;
const same = (a: Seat, b: Seat) => a.date === b.date && a.batch === b.batch;
const BATCH: Record<W.ClinicBatch, string> = { morning: "Morning", evening: "Evening" };

/** This student's days from the published plan, today on, and which are pinned (from the history, newest first). */
export function studentDays(
  plan: OpdPlan | undefined,
  userId: string,
  history: W.ClinicOpdHistoryItem[],
  today: string,
  next: Seat | null = null,
): (Seat & { pinned: boolean })[] {
  const seats: Seat[] = [];
  for (const d of plan?.days ?? [])
    for (const batch of ["morning", "evening"] as const)
      if (d.date >= today && d[batch].some((p) => p.studentId === userId))
        seats.push({ date: d.date, batch });
  // The board's next day is always theirs, even when the plan list does not reach it.
  if (next && next.date >= today && !seats.some((x) => same(x, next))) seats.push(next);
  const out = seats.map((x) => {
    const last = history.find(
      (h) => (h.action === "pin" || h.action === "unpin") && h.now && same(h.now, x),
    );
    return { ...x, pinned: last?.action === "pin" };
  });
  return out.sort((a, b) =>
    a.date === b.date ? (a.batch === "morning" ? -1 : 1) : a.date < b.date ? -1 : 1,
  );
}

/** Sessions an admin can add the student to: from today on, with seats used and how many. */
export function openSessions(
  plan: OpdPlan | undefined,
  mine: Seat[],
  today: string,
): (Seat & { used: number; seats: number })[] {
  return (plan?.days ?? []).flatMap((d) =>
    (["morning", "evening"] as const)
      .filter(
        (b) =>
          d.date >= today &&
          d.seats[b] > 0 &&
          !mine.some((m) => same(m, { date: d.date, batch: b })),
      )
      .map((b) => ({ date: d.date, batch: b, used: d[b].length, seats: d.seats[b] })),
  );
}

/** What Undo does for each action; null where it cannot truly be taken back. */
export function undoOf(a: DayAction): DayAction | null {
  const back = { userId: a.userId, reason: "Undo" };
  switch (a.action) {
    case "pin":
      return { ...back, action: "unpin", date: a.date, batch: a.batch };
    case "unpin":
      return { ...back, action: "pin", date: a.date, batch: a.batch };
    case "add":
      return { ...back, action: "remove", date: a.date, batch: a.batch, blockDate: false };
    case "remove":
      // A remove is put back exactly with the `undo` the server answers (see undoFor), never by adding the day again.
      return null;
    case "move":
      return a.toDate
        ? {
            ...back,
            action: "move",
            date: a.toDate,
            batch: a.toBatch ?? a.batch,
            toDate: a.date,
            toBatch: a.batch,
          }
        : null;
    default:
      return null;
  }
}

/** Undo for a change just made: a remove uses the exact restore the server answered (none means no Undo). */
export function undoFor(a: DayAction, r: Pick<W.ClinicOpdDayActionResult, "undo">): DayAction | null {
  if (a.action === "remove") return r.undo ? { action: "restore", userId: a.userId, date: a.date, batch: a.batch, restore: r.undo, reason: "Undo" } : null;
  return undoOf(a);
}

export function doneLine(a: DayAction, name: string): string {
  const s = seatShort(a);
  switch (a.action) {
    case "pin":
      return `Pinned ${s}. The planner will not move it.`;
    case "unpin":
      return `Unpinned ${s}.`;
    case "add":
      return `Added ${s} for ${name}.`;
    case "remove":
      return `Removed ${s} for ${name}.`;
    case "restore":
      return `Put back ${s} for ${name}.`;
    case "move":
      return `Moved ${name} to ${seatShort({ date: a.toDate ?? a.date, batch: a.toBatch ?? a.batch })}.`;
    default:
      return "Saved.";
  }
}

/**
 * Day changes with the schedule's version: each change sends the version it
 * was made on and keeps the new one. "The session is full" asks once; a
 * stale version reloads the board and says so.
 */
function useDayActions(b: Board, name: string) {
  const qc = useQueryClient();
  const { role } = useAdminRole();
  const version = React.useRef(b.rules.version);
  React.useEffect(() => {
    version.current = b.rules.version;
  }, [b.rules.version]);
  const [busy, setBusy] = React.useState(false);
  const [full, setFull] = React.useState<{ a: DayAction; text: string } | null>(null);
  async function send(
    a: DayAction,
    opts: { allowOver?: boolean; undoing?: boolean } = {},
  ): Promise<void> {
    await guarded(role, "clinic", async () => {
      setBusy(true);
      try {
        const r = await boardCalls.day({
          ...a,
          cohortId: b.cohortId,
          version: version.current,
          ...(opts.allowOver ? { allowOver: true } : {}),
        });
        version.current = r.version;
        haptic.success();
        // A restore whose follow-up step did not work: the day is back, and the server says what is left to do.
        if (r.note) {
          haptic.warn();
          toast.show(r.note);
          return;
        }
        const undo = opts.undoing ? null : undoFor(a, r);
        toast.show(
          opts.undoing ? `Undone. ${doneLine(a, name)}` : doneLine(a, name),
          undo
            ? {
                action: {
                  label: "Undo",
                  onPress: () => void send(undo, { undoing: true, allowOver: true }),
                },
              }
            : undefined,
        );
      } catch (e) {
        haptic.warn();
        const why = readRefusal(e);
        if (why?.status === "over_seats") {
          const s = why.sessions?.[0];
          setFull({
            a,
            text: s
              ? `${seatShort(s)} has ${s.used} of ${s.seats} seats taken.`
              : "This session is full.",
          });
        } else {
          if (typeof why?.version === "number") version.current = why.version;
          toast.show(messageOf(e));
        }
      } finally {
        setBusy(false);
        void qc.invalidateQueries({ queryKey: ["admin"] });
      }
    });
  }
  return { send, busy, full, setFull };
}

function WhySheet({
  userId,
  seat,
  onClose,
}: {
  userId: string;
  seat: Seat | null;
  onClose: () => void;
}) {
  const q = useWhy(userId, seat);
  const part = (title: string, lines: string[]) =>
    lines.length ? (
      <View style={{ gap: space[1] }}>
        <T v="label" tone="muted">
          {title}
        </T>
        {lines.map((l, i) => (
          <T key={i} v="small">
            {l}
          </T>
        ))}
      </View>
    ) : null;
  return (
    <Sheet
      open={!!seat}
      onClose={onClose}
      title={seat ? `Why ${seatShort(seat)}` : ""}
      testID="opd-why"
    >
      {q.isPending ? (
        <Quiet>Working it out…</Quiet>
      ) : q.isError ? (
        <Quiet>{messageOf(q.error)}</Quiet>
      ) : q.data ? (
        <View style={{ gap: space[4] }}>
          {part("Why this day", q.data.why)}
          {part("Who else could have had it", q.data.others)}
          {part("Rules that applied", q.data.rules)}
          {!q.data.why.length && !q.data.others.length && !q.data.rules.length ? (
            <Quiet>No reason was recorded for this day.</Quiet>
          ) : null}
        </View>
      ) : null}
    </Sheet>
  );
}

/** One day's actions: pin or unpin, move, remove, why. */
function DaySheet({
  day,
  onClose,
  onAct,
  onWhy,
  onRemove,
  onMove,
  canAct,
}: {
  day: (Seat & { pinned: boolean }) | null;
  onClose: () => void;
  onAct: (a: "pin" | "unpin") => void;
  onWhy: () => void;
  onRemove: () => void;
  onMove: () => void;
  canAct: boolean;
}) {
  return (
    <Sheet open={!!day} onClose={onClose} title={day ? seatShort(day) : ""} testID="opd-day-sheet">
      {day ? (
        <Panel rows>
          {canAct ? (
            <Row
              title={day.pinned ? "Unpin" : "Pin"}
              meta={day.pinned ? "The planner may move it again" : "The planner will not move it"}
              onPress={() => onAct(day.pinned ? "unpin" : "pin")}
              testID="opd-day-pin"
            />
          ) : null}
          {canAct ? (
            <Row title="Move to another day" onPress={onMove} testID="opd-day-move" />
          ) : null}
          {canAct ? (
            <Row
              title="Remove"
              meta="The student is told"
              onPress={onRemove}
              testID="opd-day-remove"
            />
          ) : null}
          <Row title="Why this day" onPress={onWhy} testID="opd-day-why" />
        </Panel>
      ) : null}
    </Sheet>
  );
}

/** Pick a session to move to: a month calendar from today on, then morning or evening of that day. */
function SessionPick({
  open,
  title,
  sessions,
  today,
  onPick,
  onClose,
}: {
  open: boolean;
  title: string;
  today: string;
  sessions: (Seat & { used: number; seats: number })[];
  onPick: (s: Seat) => void;
  onClose: () => void;
}) {
  const [date, setDate] = React.useState<string | null>(null);
  return (
    <Sheet open={open} onClose={onClose} title={title} testID="opd-session-pick">
      {sessions.length ? (
        <View style={{ gap: space[4] }}>
        <SeatCalendar sessions={sessions.map((s) => ({ date: s.date, batch: s.batch, count: s.used }))} date={date} today={today} onPick={setDate} testID="opd-move-cal" />
        <Panel rows>
          {sessions.filter((s) => s.date === date).map((s) => (
            <Row
              key={`${s.date}-${s.batch}`}
              title={seatShort(s)}
              meta={`${s.used} of ${s.seats} seats taken`}
              trailing={s.used >= s.seats ? <Tag tone="warn">Full</Tag> : undefined}
              onPress={() => onPick(s)}
              testID={`opd-pick-${s.date}-${s.batch}`}
            />
          ))}
        </Panel>
        </View>
      ) : (
        <Quiet>
          No OPD sessions are planned in the coming weeks. Add sessions in the OPD timetable first.
        </Quiet>
      )}
    </Sheet>
  );
}

function RemoveSheet({
  day,
  onClose,
  onRemove,
}: {
  day: Seat | null;
  onClose: () => void;
  onRemove: (block: boolean, reason: string) => void;
}) {
  // Off: closing a date to a student for good is a choice, never a leftover tick.
  const [block, setBlock] = React.useState(false);
  const [reason, setReason] = React.useState("");
  return (
    <Sheet
      open={!!day}
      onClose={onClose}
      title={day ? `Remove ${seatShort(day)}` : ""}
      testID="opd-remove-sheet"
    >
      <View style={{ gap: space[4] }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Check
            on={block}
            onPress={() => setBlock(!block)}
            label="Do not give this date again"
            testID="opd-remove-block"
          />
          <T v="small" style={{ flex: 1 }}>
            Do not give this date again
          </T>
        </View>
        <Field
          label="Reason (optional)"
          value={reason}
          onChangeText={setReason}
          maxLength={300}
          testID="opd-remove-reason"
        />
        <Button
          label="Remove"
          kind="quiet"
          onPress={() => onRemove(block, reason.trim())}
          testID="opd-remove-go"
        />
      </View>
    </Sheet>
  );
}

/** Staff-only: priority, status and a note. Each saves at once; priority and status come with Undo. */
function Details({ b, row, canAct }: { b: Board; row: W.ClinicOpdBoardRow; canAct: boolean }) {
  const qc = useQueryClient();
  const { role } = useAdminRole();
  // The staff note as saved (from the server when it sends it, else what was saved here); the box starts with it.
  const [saved, setSaved] = React.useState<string | null>((row as BoardRow).staffNote ?? null);
  const [note, setNote] = React.useState(saved ?? "");
  const [busy, setBusy] = React.useState(false);
  const patch = (
    body: Omit<W.ClinicOpdStudentPatch, "cohortId">,
    line: string,
    undo?: Omit<W.ClinicOpdStudentPatch, "cohortId">,
  ): Promise<boolean | undefined> =>
    guarded(role, "clinic", async () => {
      setBusy(true);
      try {
        await boardCalls.student(row.userId, { cohortId: b.cohortId, ...body });
        haptic.success();
        if (body.note !== undefined) {
          setSaved(body.note ?? null);
          setNote(body.note ?? "");
        }
        toast.show(
          line,
          undo
            ? { action: { label: "Undo", onPress: () => void patch(undo, "Undone.") } }
            : undefined,
        );
        return true;
      } catch (e) {
        haptic.warn();
        toast.show(messageOf(e));
        return false;
      } finally {
        setBusy(false);
        void qc.invalidateQueries({ queryKey: ["admin"] });
      }
    });
  const saveNote = (next: string | null) => void patch({ note: next }, next ? "Note saved." : "Note cleared.", { note: saved });
  const status = row.status === "needs_details" || row.status === "withdrawn" ? null : row.status;
  return (
    <Group title="Planning details (staff only)" testID="opd-details">
      <Panel style={{ gap: space[4] }}>
        <Pills
          label="Priority"
          options={(["high", "normal", "low"] as const).map((p) => ({
            id: p,
            name: PRIORITY_NAME[p],
          }))}
          value={row.priority}
          onChange={(p) =>
            canAct &&
            p !== row.priority &&
            void patch({ priority: p }, `Priority: ${PRIORITY_NAME[p].toLowerCase()}.`, {
              priority: row.priority,
            })
          }
          disabled={!canAct}
          testID="opd-priority"
        />
        <Pills
          label="Status"
          options={(["active", "on_hold", "finished_by_admin"] as const).map((s) => ({
            id: s,
            name: STATUS_NAME[s],
          }))}
          value={status}
          onChange={(s) =>
            canAct &&
            s !== status &&
            void patch(
              { status: s },
              `Status: ${STATUS_NAME[s].toLowerCase()}.`,
              status ? { status } : undefined,
            )
          }
          disabled={!canAct}
          testID="opd-status"
        />
        {canAct ? (
          <>
            <Field
              label="Note for staff"
              value={note}
              onChangeText={setNote}
              maxLength={500}
              placeholder="Only admins see this"
              testID="opd-note"
            />
            {/* Shown only when there is something to save, so a press always does something. */}
            {note.trim() && note.trim() !== saved ? (
              <View style={{ flexDirection: "row" }}>
                <SmallButton label="Save note" busy={busy} onPress={() => saveNote(note.trim())} testID="opd-note-save" />
              </View>
            ) : null}
            <MoreRows
              items={[
                {
                  label: "Let them set length and time again",
                  meta: "The student can change both once more.",
                  onPress: () => patch({ unlockDetails: true }, "They can set their internship length and time again."),
                  testID: "opd-unlock",
                },
                !!saved && { label: "Clear note", meta: "You can undo it right after.", onPress: () => saveNote(null), testID: "opd-note-clear" },
              ]}
              testID="opd-details-more"
            />
          </>
        ) : saved ? (
          <T v="small" testID="opd-note-read">{`Note for staff: ${saved}`}</T>
        ) : null}
      </Panel>
    </Group>
  );
}

function SheetBody({ b, userId }: { b: Board; userId: string }) {
  const row = b.rows.find((r) => r.userId === userId);
  const { canWrite: superAdmin } = useAdminRole();
  const canAct = superAdmin && b.canWrite && !b.readOnly;
  const week = useOpdWeek();
  const hist = useOpdHistory(userId);
  const today = todayIST();
  const name = row?.name ?? "this student";
  const { send, busy, full, setFull } = useDayActions(b, name);
  const [day, setDay] = React.useState<(Seat & { pinned: boolean }) | null>(null);
  const [why, setWhy] = React.useState<Seat | null>(null);
  const [removing, setRemoving] = React.useState<Seat | null>(null);
  const [moving, setMoving] = React.useState<Seat | null>(null);
  if (!row)
    return (
      <EmptyState
        title="Not in this batch"
        body="This student is not on the OPD board of the batch you are looking at."
        testID="opd-student-missing"
      />
    );
  const items = hist.data?.items ?? [];
  const days = studentDays(week.data, userId, items, today, row.next);
  const sessions = openSessions(week.data, days, today);
  return (
    <View style={{ gap: space[5] }}>
      <Facts
        items={[
          {
            label: "Cases",
            value: `${row.cases.done} of ${caseTarget(row.cases.required, row.cases.extra ?? 0)}${row.cases.offline ? ` (${row.cases.offline} offline)` : ""}`,
          },
          { label: "Internship", value: row.duration?.label ?? "Not given" },
          {
            label: "Time",
            value: row.shift ? (row.shift === "both" ? "Either" : BATCH[row.shift]) : "Not given",
          },
          {
            label: "Papers",
            value:
              [
                row.papers.overdue ? `${row.papers.overdue} late` : "",
                row.papers.due ? `${row.papers.due} due` : "",
                row.papers.toReview ? `${row.papers.toReview} to review` : "",
              ]
                .filter(Boolean)
                .join(", ") || "Nothing due",
          },
        ]}
      />
      <FinderLink label="Cases: see, add or correct" onPress={() => go(`/admin/clinic/cases/${encodeURIComponent(userId)}`)} testID="opd-cases-open" />
      {row.note ? <Notice tone="warn">{row.note}</Notice> : null}
      <Group
        title="OPD days"
        count={days.length || undefined}
        action={
          canAct
            ? {
                label: "Add OPD day",
                onPress: () => go(`/admin/clinic/opd-day?student=${encodeURIComponent(userId)}`),
                testID: "opd-add-day",
              }
            : undefined
        }
        testID="opd-days"
      >
        {days.length ? (
          <Panel rows>
            {days.map((d) => (
              <Row
                key={`${d.date}-${d.batch}`}
                title={seatShort(d)}
                trailing={d.pinned ? <Tag>Pinned</Tag> : undefined}
                onPress={() => setDay(d)}
                testID={`opd-day-${d.date}-${d.batch}`}
              />
            ))}
          </Panel>
        ) : (
          <Quiet>{week.isPending ? "Loading their days…" : "No OPD days from today on."}</Quiet>
        )}
      </Group>
      <StudentStretches b={b} row={row as BoardRow} canAct={canAct} />
      <TravelPartners b={b} row={row} canAct={canAct} />
      {"prefs" in row ? <StudentPrefs key={`${row.prefs}-${row.onList}-${row.shift}-${row.duration?.key}`} b={b} row={row} canAct={canAct} /> : null}
      <Details key={`${row.priority}-${row.status}`} b={b} row={row} canAct={canAct} />
      <Group title="History" testID="opd-history">
        {items.length ? (
          <Panel rows>
            {items.slice(0, 30).map((h) => (
              <Row
                key={h.id}
                title={h.text || h.action}
                meta={[
                  whenLine(h.at, today),
                  h.auto ? "Planner" : (h.by ?? ""),
                  h.reason ? `Reason: ${h.reason}` : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              />
            ))}
          </Panel>
        ) : (
          <Quiet>{hist.isPending ? "Loading…" : "No changes yet."}</Quiet>
        )}
      </Group>
      <DaySheet
        day={day}
        canAct={canAct && !busy}
        onClose={() => setDay(null)}
        onAct={(a) => {
          const d = day!;
          setDay(null);
          void send({ action: a, userId, date: d.date, batch: d.batch });
        }}
        onWhy={() => {
          setWhy(day);
          setDay(null);
        }}
        onRemove={() => {
          setRemoving(day);
          setDay(null);
        }}
        onMove={() => {
          setMoving(day!);
          setDay(null);
        }}
      />
      <WhySheet userId={userId} seat={why} onClose={() => setWhy(null)} />
      <RemoveSheet
        key={removing ? `${removing.date}-${removing.batch}` : "none"}
        day={removing}
        onClose={() => setRemoving(null)}
        onRemove={(block, reason) => {
          const d = removing!;
          setRemoving(null);
          void send({
            action: "remove",
            userId,
            date: d.date,
            batch: d.batch,
            blockDate: block,
            ...(reason ? { reason } : {}),
          });
        }}
      />
      <SessionPick
        key={moving ? `${moving.date}-${moving.batch}` : "none"}
        open={!!moving}
        title={moving ? `Move ${seatShort(moving)} to` : ""}
        today={today}
        sessions={sessions}
        onClose={() => setMoving(null)}
        onPick={(s) => {
          const from = moving!;
          setMoving(null);
          void send({ action: "move", userId, date: from.date, batch: from.batch, toDate: s.date, toBatch: s.batch });
        }}
      />
      <ConfirmSheet
        open={!!full}
        onClose={() => setFull(null)}
        title="This session is full"
        body={full ? `${full.text} Add ${name} anyway?` : undefined}
        confirm="Add anyway"
        onConfirm={() => {
          const f = full!;
          setFull(null);
          void send(f.a, { allowOver: true });
        }}
        testID="opd-full"
      />
    </View>
  );
}

/** One student's OPD: their days (pin, move, remove, add, why), planning details and history. The OPD tab of the student's page. */
export function StudentOpdDays({ userId }: { userId: string }) {
  const q = useBoard();
  return (
    <ClinicLoaded admin q={q} what="this student's OPD" skeleton={<ClinicSectionsSkeleton sections={3} rows={3} />}>
      {(d) => (d.ready ? <SheetBody b={d} userId={userId} /> : <EmptyState title={BOARD_OFF.title} body={BOARD_OFF.body} testID="opd-student-off" />)}
    </ClinicLoaded>
  );
}

/** The same alone. Its old address opens the student's page on OPD (app/(admin)/admin/clinic/board/[id].tsx). */
export function AdminOpdStudentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const userId = typeof id === "string" ? id : "";
  const q = useBoard();
  const { refresh, refreshing } = useRefreshAdmin();
  const row = q.data?.ready ? q.data.rows.find((r) => r.userId === userId) : undefined;
  return (
    <Screen
      testID="admin-opd-student"
      title={row?.name ?? "Student"}
      lead={row ? boardMeta(row) : undefined}
      onRefresh={refresh}
      refreshing={refreshing}
    >
      <StudentOpdDays userId={userId} />
    </Screen>
  );
}
