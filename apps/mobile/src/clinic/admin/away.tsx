import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { Quiet, SmallButton } from "@/admin/kit";
import { guarded, useAdminRole } from "@/admin/role";
import { Group, Panel } from "@/admin/ui";
import { Row, Sheet, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { space } from "@/theme";
import { addDays, todayIST } from "../logic";
import { RANGE_STATE, rangeDays, rangeLine, type Board, type BoardRow } from "../plan";
import { boardCalls } from "../plan-api";
import { RangeSheet } from "../range-pick";

type Range = W.ClinicOpdAwayRange;
const STATUS_DONE: Record<W.ClinicOpdAwayRangeStatus, string> = { approved: "Approved", declined: "Declined", pending: "Back to waiting" };

/**
 * Admin changes to stretches of days away. Each saves at once with Undo:
 * approve or decline goes back to waiting; a change goes back to the old
 * dates; a remove is put back with the status it had (the PATCH the server
 * documents); an add is removed again.
 */
export function useRangeActions(cohortId: string) {
  const qc = useQueryClient();
  const { role } = useAdminRole();
  const [busy, setBusy] = React.useState<string | null>(null);
  async function run(tag: string, call: () => Promise<W.ClinicOpdAdminAwayRangeResult["range"]>, line: (g: W.ClinicOpdAdminAwayRangeResult["range"]) => string, undo: ((g: W.ClinicOpdAdminAwayRangeResult["range"]) => () => Promise<unknown>) | null): Promise<boolean> {
    const ok = await guarded(role, "clinic", async () => {
      setBusy(tag);
      try {
        const g = await call();
        haptic.success();
        const back = undo?.(g);
        toast.show(
          line(g),
          back
            ? {
                action: {
                  label: "Undo",
                  onPress: () =>
                    void back().then(
                      () => {
                        toast.show(`Undone. ${rangeLine(g)}.`);
                        void qc.invalidateQueries({ queryKey: ["admin"] });
                      },
                      (e: unknown) => toast.show(messageOf(e)),
                    ),
                },
              }
            : undefined,
        );
        return true;
      } catch (e) {
        haptic.warn();
        toast.show(messageOf(e));
        return false;
      } finally {
        setBusy(null);
        void qc.invalidateQueries({ queryKey: ["admin"] });
      }
    });
    return !!ok;
  }
  return {
    busy,
    decide: (g: Range, status: "approved" | "declined", name: string | null) =>
      run(`${g.id}-${status}`, () => boardCalls.patchRange(g.id, { cohortId, status }), (x) => `${STATUS_DONE[status]}: ${name ? `${name}, ` : ""}${rangeLine(x)}.`, () => () => boardCalls.patchRange(g.id, { cohortId, status: g.status })),
    change: (g: Range, from: string, to: string) =>
      run(`${g.id}-change`, () => boardCalls.patchRange(g.id, { cohortId, from, to }), (x) => `Changed to ${rangeLine(x)}.`, () => () => boardCalls.patchRange(g.id, { cohortId, from: g.from, to: g.to })),
    remove: (g: Range) =>
      // The answer is the stretch with the status it had: PATCH that status puts back the same stretch.
      run(`${g.id}-remove`, () => boardCalls.removeRange(g.id, cohortId), (x) => `Removed: ${rangeLine(x)}.`, (x) => () => boardCalls.patchRange(x.id, { cohortId, status: x.status })),
    add: (userId: string, from: string, to: string, reason: string) =>
      run("add", () => boardCalls.addRange({ cohortId, userId, from, to, ...(reason ? { reason } : {}) }), (x) => `Added: ${rangeLine(x)}. It counts at once.`, (x) => () => boardCalls.removeRange(x.id, cohortId)),
  };
}

/**
 * The calendar to pick on: a year from today for a new stretch; for a change,
 * the whole stretch with a month around it. The calendar draws at most 13
 * months, so a stretch far ahead starts its calendar a month before it.
 */
export function calendarWindow(editing: Range | "new" | null, today: string): { first: string; last: string } {
  if (!editing || editing === "new") return { first: today, last: addDays(today, 365) };
  const last = editing.to > addDays(today, 335) ? addDays(editing.to, 30) : addDays(today, 365);
  const first = editing.from < today ? editing.from : today;
  if (rangeDays(first, last) <= 390) return { first, last };
  const before = addDays(editing.from, -30);
  return { first: before < today && editing.from >= today ? today : before, last };
}

/** The board's "Days away to approve": stretches longer than a student may set alone, oldest first. */
export function AwayRequests({ b, canAct }: { b: Board; canAct: boolean }) {
  const reqs = b.awayRequests ?? [];
  const act = useRangeActions(b.cohortId);
  if (!reqs.length) return null;
  return (
    <Group title="Days away to approve" count={reqs.length} testID="board-away">
      <Panel rows>
        {reqs.map((g) => (
          <View key={g.id} style={{ paddingVertical: space[3], gap: space[2] }} testID={`board-away-${g.id}`}>
            <T v="bodyStrong">{g.name ?? "Student"}</T>
            <T v="small" num>
              {rangeLine(g)}
            </T>
            {g.reason ? (
              <T v="small" tone="muted">
                {g.reason}
              </T>
            ) : null}
            {canAct ? (
              <View style={{ flexDirection: "row", gap: space[2] }}>
                <SmallButton label="Approve" busy={act.busy === `${g.id}-approved`} onPress={() => act.decide(g, "approved", g.name)} testID={`board-away-${g.id}-approve`} />
                <SmallButton label="Decline" busy={act.busy === `${g.id}-declined`} onPress={() => act.decide(g, "declined", g.name)} testID={`board-away-${g.id}-decline`} />
              </View>
            ) : null}
          </View>
        ))}
      </Panel>
    </Group>
  );
}

/** One student's stretches of days away, to add, change, approve or decline, or remove (each with Undo). */
export function StudentStretches({ b, row, canAct }: { b: Board; row: BoardRow; canAct: boolean }) {
  // An older server, or one before the update, sends neither: there is nothing to show and Add could only fail.
  if (row.ranges === undefined && b.awayRequests === undefined) return null;
  return <Stretches b={b} row={row} canAct={canAct} />;
}

function Stretches({ b, row, canAct }: { b: Board; row: BoardRow; canAct: boolean }) {
  const act = useRangeActions(b.cohortId);
  // From the row when the server sends them; else the waiting ones from the board's requests.
  const ranges: Range[] = row.ranges ?? (b.awayRequests ?? []).filter((g) => g.userId === row.userId);
  const [open, setOpen] = React.useState<Range | null>(null);
  const [editing, setEditing] = React.useState<Range | "new" | null>(null);
  const today = todayIST();
  const cal = calendarWindow(editing, today);
  return (
    <Group title="Days away" count={ranges.length || undefined} action={canAct ? { label: "Add days away", onPress: () => setEditing("new"), testID: "opd-range-add" } : undefined} testID="opd-ranges">
      {ranges.length ? (
        <Panel rows>
          {ranges.map((g) => (
            <Row key={g.id} title={rangeLine(g)} meta={[RANGE_STATE[g.status], g.byAdmin ? "set by an admin" : "", g.reason ?? ""].filter(Boolean).join(" · ")} onPress={canAct ? () => setOpen(g) : undefined} testID={`opd-range-${g.id}`} />
          ))}
        </Panel>
      ) : (
        <Quiet>No stretches of days away.</Quiet>
      )}
      <Sheet open={!!open} onClose={() => setOpen(null)} title={open ? rangeLine(open) : ""} testID="opd-range-sheet">
        {open ? (
          <Panel rows>
            {open.status !== "approved" ? <Row title="Approve" meta="The planner keeps them off these days" onPress={() => void act.decide(open, "approved", row.name).then(() => setOpen(null))} testID="opd-range-approve" /> : null}
            {open.status !== "declined" ? <Row title="Decline" meta="These days are not used" onPress={() => void act.decide(open, "declined", row.name).then(() => setOpen(null))} testID="opd-range-decline" /> : null}
            <Row
              title="Change the dates"
              onPress={() => {
                setEditing(open);
                setOpen(null);
              }}
              testID="opd-range-change"
            />
            <Row title="Remove" onPress={() => void act.remove(open).then(() => setOpen(null))} testID="opd-range-remove" />
          </Panel>
        ) : null}
      </Sheet>
      {editing ? (
        <RangeSheet
          open
          title={editing === "new" ? "Add days away" : "Change the dates"}
          first={cal.first}
          last={cal.last}
          start={editing === "new" ? null : editing.from}
          end={editing === "new" ? null : editing.to}
          busy={!!act.busy}
          onClose={() => setEditing(null)}
          onSave={(from, to, reason) => {
            const e = editing;
            void (e === "new" ? act.add(row.userId, from, to, reason) : act.change(e, from, to)).then((ok) => ok && setEditing(null));
          }}
          testID="opd-range-pick"
        />
      ) : null}
    </Group>
  );
}
