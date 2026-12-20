import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { useAdminAction, useRefreshAdmin } from "@/admin/api";
import type { FindChip } from "@/admin/find";
import { ListFinder, useListFind } from "@/admin/finder";
import { ActionBar, FilterChips, Quiet, SelectRow, SmallButton, Tag } from "@/admin/kit";
import { useAdminRole } from "@/admin/role";
import { Button, Field, Sheet, T, toast } from "@/ds";
import { Screen, Locked } from "@/admin/ui";
import { StaggerList } from "@/motion";
import { space, useTheme } from "@/theme";
import { adminClinicCalls, useAdminLeaves } from "../api";
import { ClinicLoaded, ClinicRequestsSkeleton } from "./kit";
import type { AdminLeave, AdminLeaveQueue } from "../contract";
import { dateLabel, leavesLine, requestTitle, timeLabel } from "../logic";
import { LeaveWord } from "../parts";
import { rangeLine } from "../plan";
import { useRangeActions } from "./away";

type DaysOff = W.ClinicLeaveQueueDaysOff;
/** One row of the queue: a leave request, or days off OPD a student asked for. */
export type QueueRow = { type: "leave"; id: string; r: AdminLeave } | { type: "days"; id: string; r: DaysOff };

/** Leave requests and days off together: waiting ones oldest first, the rest newest first. */
export function queueRows(q: AdminLeaveQueue): QueueRow[] {
  const all = [...q.leaves.map((r) => ({ type: "leave" as const, id: r.id, r, at: r.createdAt })), ...(q.daysOff ?? []).map((r) => ({ type: "days" as const, id: r.id, r, at: r.createdAt }))];
  const waiting = all.every((x) => x.r.status === "pending");
  return all.sort((a, b) => (waiting ? a.at.localeCompare(b.at) : b.at.localeCompare(a.at))).map((x): QueueRow => (x.type === "leave" ? { type: x.type, id: x.id, r: x.r } : { type: x.type, id: x.id, r: x.r }));
}

export const LEAVE_CHIPS: FindChip<QueueRow>[] = [
  { id: "all", label: "Everyone" },
  { id: "over", label: "Beyond allowance", test: (x) => x.type === "leave" && x.r.overLimit && x.r.kind !== "early" },
  { id: "days", label: "Days off OPD", test: (x) => x.type === "days" },
];
const person = (x: QueueRow) => ({ name: x.r.name ?? null, roll: x.r.roll ?? null });

/** "Approved: 3 requests." and, when some could not be, how many and why. */
export function bulkWords(decision: "approve" | "reject" | "undo", r: { done: unknown[]; failed: { message: string }[] }): string {
  const word = decision === "approve" ? "Approved" : decision === "reject" ? "Not approved" : "Back to waiting";
  const n = r.done.length;
  const done = n ? `${word}: ${n} ${n === 1 ? "request" : "requests"}.` : "";
  const f = r.failed.length;
  return [done, f ? `${f} not changed. ${r.failed[0]!.message}` : ""].filter(Boolean).join(" ");
}

/** Past this many letters a reason opens with Read all. */
export const REASON_FOLD = 220;

/** The student's reason in full; a long one shows three lines and opens with Read all. */
export function FullReason({ text, testID }: { text: string; testID?: string }) {
  const [open, setOpen] = React.useState(false);
  const long = text.length > REASON_FOLD;
  return (
    <View style={{ gap: space[1], alignItems: "flex-start" }}>
      <T v="small" tone="muted" numberOfLines={long && !open ? 3 : undefined} testID={testID}>
        “{text}”
      </T>
      {long ? <Button kind="text" label={open ? "Show less" : "Read all"} onPress={() => setOpen((o) => !o)} testID={testID ? `${testID}-more` : undefined} /> : null}
    </View>
  );
}

/** Undo of leave decisions made in the last minutes: back to waiting (the student is told). */
function useLeaveUndo() {
  const { run } = useAdminAction();
  return React.useCallback(
    (ids: string[]) =>
      void run("clinic", () => adminClinicCalls.decideMany({ ids, decision: "undo" }), { done: (r) => bulkWords("undo", r) }),
    [run],
  );
}

/**
 * Approve or not, with an optional note the student sees. A decision already
 * made can be changed the other way (`change`): then a note is needed, and the
 * student gets a notice. A first decision comes with Undo.
 */
function DecideSheet({ item, decision, onClose }: { item: AdminLeave | null; decision: "approve" | "reject"; onClose: () => void }) {
  const [note, setNote] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const { run, busy } = useAdminAction();
  const undo = useLeaveUndo();
  const change = !!item && item.status !== "pending";
  const word = decision === "approve" ? "approved" : "not approved";
  const go = async () => {
    if (!item) return;
    if (change && !note.trim()) return setError("Write a short note for the student: why it changed.");
    setError(null);
    const r = await run("clinic", () => adminClinicCalls.decide(item.id, { decision, note: note.trim() || undefined, ...(change ? { change: true } : {}) }), change ? { done: `Changed to ${word} for ${item.name}` } : {});
    if (r !== undefined) {
      if (!change) toast.show(decision === "approve" ? `Approved for ${item.name}` : `Not approved for ${item.name}`, { action: { label: "Undo", onPress: () => undo([item.id]) } });
      setNote("");
      onClose();
    }
  };
  return (
    <Sheet open={!!item} onClose={onClose} title={item ? (change ? `Change to ${word}?` : `${decision === "approve" ? "Approve" : "Not approve"}: ${item.name}`) : ""} testID="decide-sheet">
      <View style={{ gap: space[4] }}>
        {change && item ? (
          <T tone="muted" testID="decide-change-line">
            {item.name}&apos;s leave is {item.status === "approved" ? "approved" : "not approved"} now. It changes to {word}
            {item.kind !== "early" ? (decision === "approve" ? " and uses a leave again" : " and gives the leave back") : ""}. They get a notice with your note.
          </T>
        ) : null}
        {item?.overLimit && decision === "approve" ? (
          <T v="small" tone="muted" testID="decide-beyond">
            Beyond {item.name}&apos;s allowance. Approved, it is excused like any leave, with no penalty.
          </T>
        ) : null}
        <Field label={change ? "Note to the student" : "Note to the student (optional)"} value={note} onChangeText={setNote} maxLength={200} testID="decide-note" />
        {error ? (
          <T v="small" tone="alert" accessibilityRole="alert" testID="decide-error">
            {error}
          </T>
        ) : null}
        <Button kind={decision === "approve" ? "primary" : "quiet"} label={change ? "Change it" : decision === "approve" ? "Approve" : "Not approve"} busy={!!busy} onPress={() => go()} testID="decide-go" />
      </View>
    </Sheet>
  );
}

function LeaveCard({ l, onDecide }: { l: AdminLeave; onDecide: (d: "approve" | "reject") => void }) {
  return (
    <View testID={`aleave-${l.id}`} style={{ paddingVertical: space[3], gap: space[2] }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <T v="bodyStrong">{l.name}</T>
          <T v="small" tone="muted">
            {requestTitle(l)}
          </T>
        </View>
        <LeaveWord s={l.status} />
      </View>
      {l.sessions.map((s) => (
        <T key={s.id} v="small" num>
          {s.title} · {dateLabel(s.date)}
          {s.start ? `, ${timeLabel(s.start)}` : ""}
        </T>
      ))}
      {l.reason ? <FullReason text={l.reason} testID={`aleave-${l.id}-reason`} /> : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2], alignItems: "center" }}>
        {l.overLimit && l.kind !== "early" ? <Tag>Beyond allowance</Tag> : null}
        {l.kind !== "early" ? (
          <T v="small" tone="muted" num>
            {leavesLine(l.left)} of {l.allowance}
          </T>
        ) : (
          <T v="small" tone="muted">
            Does not use a leave
          </T>
        )}
      </View>
      {l.adminNote ? (
        <T v="small" tone="muted">
          Your note: {l.adminNote}
        </T>
      ) : null}
      {l.status === "pending" ? <Locked><View style={{ flexDirection: "row", gap: space[2], paddingTop: space[1] }}>
          <SmallButton label="Approve" onPress={() => onDecide("approve")} testID={`aleave-${l.id}-approve`} />
          <SmallButton label="Not approve" danger onPress={() => onDecide("reject")} testID={`aleave-${l.id}-reject`} />
        </View></Locked> : (l.status === "approved" || l.status === "rejected") && l.kind !== "missed" ? <Locked><View style={{ flexDirection: "row", paddingTop: space[1] }}>
          <SmallButton label={l.status === "approved" ? "Change to not approved" : "Change to approved"} onPress={() => onDecide(l.status === "approved" ? "reject" : "approve")} testID={`aleave-${l.id}-change`} />
        </View></Locked> : null}
    </View>
  );
}

const DAYS_WORD: Record<W.ClinicOpdAwayRangeStatus, string> = { pending: "Waiting", approved: "Approved", declined: "Not approved" };

/** Days off OPD a student asked for: the dates, the full reason, Approve or Not approve (each with Undo). */
function DaysOffCard({ g, canAct }: { g: DaysOff; canAct: boolean }) {
  const act = useRangeActions(g.cohortId);
  return (
    <View testID={`adays-${g.id}`} style={{ paddingVertical: space[3], gap: space[2] }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <T v="bodyStrong">{g.name ?? "Student"}</T>
          <T v="small" tone="muted">
            Days off OPD
          </T>
        </View>
        <T v="small" tone={g.status === "declined" ? "alert" : "muted"}>
          {DAYS_WORD[g.status]}
        </T>
      </View>
      <T v="small" num>
        {rangeLine(g)}
      </T>
      {g.reason ? <FullReason text={g.reason} testID={`adays-${g.id}-reason`} /> : null}
      {canAct && g.status === "pending" ? (
        <Locked>
          <View style={{ flexDirection: "row", gap: space[2], paddingTop: space[1] }}>
            <SmallButton label="Approve" busy={act.busy === `${g.id}-approved`} onPress={() => act.decide(g, "approved", g.name)} testID={`adays-${g.id}-approve`} />
            <SmallButton label="Not approve" danger busy={act.busy === `${g.id}-declined`} onPress={() => act.decide(g, "declined", g.name)} testID={`adays-${g.id}-decline`} />
          </View>
        </Locked>
      ) : null}
    </View>
  );
}

function RowLine({ children }: { children: React.ReactNode }) {
  const c = useTheme();
  return <View style={{ borderTopWidth: 1, borderColor: c.hairline }}>{children}</View>;
}

/**
 * Leave requests and days off OPD in one place: the waiting ones first, each with the full
 * reason and a quiet "Beyond allowance" tag. Waiting leave requests can be ticked and decided
 * together; every decision has Undo for a while.
 */
export function AdminLeavesScreen() {
  const [status, setStatus] = React.useState<"pending" | "all">("pending");
  const q = useAdminLeaves(status);
  const { canWrite } = useAdminRole();
  const { refresh, refreshing } = useRefreshAdmin();
  const [open, setOpen] = React.useState<{ item: AdminLeave; d: "approve" | "reject" } | null>(null);
  const rows = React.useMemo(() => (q.data ? queueRows(q.data) : []), [q.data]);
  const chips = React.useMemo(() => (q.data?.daysOff?.length ? LEAVE_CHIPS : LEAVE_CHIPS.filter((c) => c.id !== "days")), [q.data]);
  const find = useListFind({ items: rows, person, chips });
  const [picked, setPicked] = React.useState<string[]>([]);
  const { run, busy } = useAdminAction();
  const undo = useLeaveUndo();
  // Only waiting leave requests still on the list can be ticked and sent.
  const live = picked.filter((id) => rows.some((x) => x.type === "leave" && x.id === id && x.r.status === "pending"));
  const many = async (decision: "approve" | "reject") => {
    const r = await run("clinic", () => adminClinicCalls.decideMany({ ids: live, decision }));
    if (r === undefined) return;
    setPicked([]);
    const ids = r.done.map((x) => x.id);
    toast.show(bulkWords(decision, r), ids.length ? { action: { label: "Undo", onPress: () => undo(ids) } } : undefined);
  };
  const pick = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return (
    <Screen
      testID="admin-leaves"
      title="Leave requests"
      onRefresh={refresh}
      refreshing={refreshing}
      footer={
        canWrite && live.length ? (
          <ActionBar count={live.length} onClear={() => setPicked([])} noun="requests" testID="aleave-bar">
            <SmallButton label="Approve" busy={busy === "clinic"} onPress={() => { if (!busy) void many("approve"); }} testID="aleave-bar-approve" />
            <SmallButton label="Not approve" danger busy={busy === "clinic"} onPress={() => { if (!busy) void many("reject"); }} testID="aleave-bar-reject" />
          </ActionBar>
        ) : null
      }
    >
      <FilterChips label="Show" value={status} onChange={setStatus} testID="aleave-filter" options={[{ id: "pending", name: "Waiting" }, { id: "all", name: "All" }]} />
      <ClinicLoaded admin q={q} what="leave requests" skeleton={<ClinicRequestsSkeleton />}>
        {() =>
          rows.length ? (
            <View style={{ gap: space[3] }}>
              {rows.length > 1 ? <ListFinder find={find} chips={chips} placeholder="Find a student" label="Find a student by name or roll number" noun={{ one: "request", many: "requests" }} testID="aleave-find" /> : null}
              <StaggerList>
                {find.rows.map((x) => (
                  <RowLine key={x.id}>
                    {x.type === "days" ? (
                      <DaysOffCard g={x.r} canAct={canWrite} />
                    ) : canWrite && x.r.status === "pending" ? (
                      <SelectRow on={picked.includes(x.id)} onToggle={() => pick(x.id)} label={`Tick ${x.r.name}, ${requestTitle(x.r)}`} testID={`aleave-${x.id}-pick`}>
                        <LeaveCard l={x.r} onDecide={(d) => setOpen({ item: x.r, d })} />
                      </SelectRow>
                    ) : (
                      <LeaveCard l={x.r} onDecide={(d) => setOpen({ item: x.r, d })} />
                    )}
                  </RowLine>
                ))}
              </StaggerList>
              {find.rows.length ? null : <Quiet>No student matches. Check the spelling, or try the roll number.</Quiet>}
            </View>
          ) : (
            <Quiet>{status === "pending" ? "Nothing waiting." : "No requests yet."}</Quiet>
          )
        }
      </ClinicLoaded>
      <DecideSheet key={open ? `${open.item.id}|${open.d}` : "none"} item={open?.item ?? null} decision={open?.d ?? "approve"} onClose={() => setOpen(null)} />
    </Screen>
  );
}
