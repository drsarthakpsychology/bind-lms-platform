"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { LEAVE_STATUS_LABEL, askLine, clock, dayShort, leaves } from "@/components/clinic/format";
import { ListFinder, useListFind } from "@/components/admin/list-finder";
import type { FindChip } from "@/lib/admin/find";
import { StudentLink } from "@/components/admin/student-link";
import type { Res } from "@/components/clinic/result";
import type { ClinicOpdAdminAwayRangePatch, ClinicOpdAdminAwayRangeResult } from "@/lib/app-api/contract";
import type { ClinicLeaveBulkBody, ClinicLeaveBulkResult, ClinicLeaveDecisionBody, ClinicLeaveQueue, ClinicLeaveQueueDaysOff, ClinicLeaveQueueDaysOffFields, ClinicLeaveRequest } from "@/lib/clinic/types";
import { cn } from "@/lib/utils";
import { SaveError, SavedMark, useSaveState } from "@/components/ds/save";
import { Empty, Rows, RowItem, Status, Tag, btn, control, link } from "../../_v2/kit";
import { rangeText } from "./board-logic";

/**
 * The leave queue: session leave and days off OPD in one list, so the admin
 * has one place. Each row shows the full reason (a long one opens with Read
 * all), a quiet "Beyond allowance" tag when the student has no leave left for
 * it, and Approve or Reject. Waiting leave requests can be ticked and decided
 * together. Every decision has Undo for a while (then: Change to, with a note).
 */

type Req = ClinicLeaveQueue["requests"][number];
export type QueueItem = { type: "leave"; id: string; r: Req } | { type: "days"; id: string; r: ClinicLeaveQueueDaysOff };

const TONE = { pending: "warn", approved: "ok", rejected: "alert", cancelled: "quiet" } as const;
const RANGE_TONE = { pending: "warn", approved: "ok", declined: "alert" } as const;
const RANGE_WORD = { pending: "Waiting", approved: "Approved", declined: "Not approved" } as const;

/** A leave the student has no allowance left for (now, or when it was decided). */
export const beyondAllowance = (r: Req) => r.kind !== "early" && Boolean(r.overLimit || r.overLimitNow);

/** `?show=` values: over, early, days. */
export const LEAVE_CHIPS: FindChip<QueueItem>[] = [
  { id: "all", label: "Everyone" },
  { id: "over", label: "Beyond allowance", test: (x) => x.type === "leave" && beyondAllowance(x.r) },
  { id: "early", label: "Leaving early", test: (x) => x.type === "leave" && x.r.kind === "early" },
  { id: "days", label: "Days off OPD", test: (x) => x.type === "days" },
];
const asPerson = (x: QueueItem) => ({ name: x.r.name, roll: x.r.roll });
const NOUN = { one: "request", many: "requests" };
/** A short queue needs no finder; a long one (the All view of a term) does. */
const FINDER_FROM = 8;

/** Leave requests and days off together: waiting ones oldest first, decided ones newest first. */
export function queueItems(data: ClinicLeaveQueue & ClinicLeaveQueueDaysOffFields): QueueItem[] {
  const all: (QueueItem & { at: string })[] = [...data.requests.map((r) => ({ type: "leave" as const, id: r.id, r, at: r.createdAt })), ...(data.daysOff ?? []).map((r) => ({ type: "days" as const, id: r.id, r, at: r.createdAt }))];
  const waiting = all.length > 0 && all.every((x) => x.r.status === "pending");
  return all.sort((a, b) => (waiting ? a.at.localeCompare(b.at) : b.at.localeCompare(a.at))).map((x) => (x.type === "leave" ? { type: x.type, id: x.id, r: x.r } : { type: x.type, id: x.id, r: x.r }));
}

/** "Approved 3", "Not approved 1", "Back to waiting 2" (and how many could not be, with the first reason). */
export function bulkLine(decision: ClinicLeaveBulkBody["decision"], r: ClinicLeaveBulkResult): { done: string | null; failed: string | null } {
  const word = decision === "approve" ? "Approved" : decision === "reject" ? "Not approved" : "Back to waiting";
  const n = r.done.length;
  const done = n ? `${word}: ${n} ${n === 1 ? "request" : "requests"}.` : null;
  const f = r.failed.length;
  const failed = f ? `${f} not changed. ${r.failed[0]!.message}` : null;
  return { done, failed };
}

export type LeaveQueueActions = {
  decide: (id: string, body: ClinicLeaveDecisionBody) => Promise<Res<unknown>>;
  /** Several at once, and Undo. Left out: no ticks, no Undo (an older page). */
  decideMany?: (body: ClinicLeaveBulkBody) => Promise<Res<ClinicLeaveBulkResult>>;
  /** Days off OPD: approve, decline, or back to waiting (Undo). */
  patchRange?: (rangeId: string, body: ClinicOpdAdminAwayRangePatch) => Promise<Res<ClinicOpdAdminAwayRangeResult>>;
};

export function LeaveQueue({
  data,
  decide,
  decideMany,
  patchRange,
  canWrite,
  empty = "Nothing waiting.",
  find: findFirst,
}: LeaveQueueActions & {
  data: ClinicLeaveQueue & ClinicLeaveQueueDaysOffFields;
  canWrite: boolean;
  empty?: string;
  /** The search and chip the address held. */
  find?: { query?: string | null; chip?: string | null };
}) {
  const router = useRouter();
  const items = React.useMemo(() => queueItems(data), [data]);
  const chips = React.useMemo(() => (data.daysOff?.length ? LEAVE_CHIPS : LEAVE_CHIPS.filter((c) => c.id !== "days")), [data.daysOff]);
  const find = useListFind({ items, person: asPerson, chips, defaultChip: "all", initial: findFirst });
  // Ticked waiting leave requests (ids), for Approve or Not approve together.
  const [picked, setPicked] = React.useState<ReadonlySet<string>>(new Set());
  const [busy, setBusy] = React.useState(false);
  const canPick = canWrite && Boolean(decideMany);
  const pickable = canPick ? find.rows.filter((x) => x.type === "leave" && x.r.status === "pending").map((x) => x.id) : [];
  // Only ticks still on screen count (a row decided elsewhere drops out after the refresh).
  const live = pickable.filter((id) => picked.has(id));

  async function undoMany(ids: string[]) {
    if (!decideMany) return;
    const res = await decideMany({ ids, decision: "undo" });
    if (!res.ok) return void toast.error(`Not undone. ${res.error}`);
    const line = bulkLine("undo", res.data);
    if (line.done) toast(line.done);
    if (line.failed) toast.error(line.failed);
    router.refresh();
  }

  async function runMany(decision: "approve" | "reject") {
    if (!decideMany || !live.length || busy) return;
    setBusy(true);
    const res = await decideMany({ ids: live, decision });
    setBusy(false);
    if (!res.ok) return void toast.error(`Not saved. ${res.error}`);
    const line = bulkLine(decision, res.data);
    const ids = res.data.done.map((r) => r.id);
    if (line.done) toast.success(line.done, { duration: 10_000, action: { label: "Undo", onClick: () => void undoMany(ids) } });
    if (line.failed) toast.error(line.failed);
    setPicked(new Set());
    router.refresh();
  }

  if (!items.length) return <Empty>{empty}</Empty>;
  const long = items.length >= FINDER_FROM || find.narrowed;
  return (
    <section aria-label="Leave requests" className="flex min-w-0 flex-col gap-2">
      {long ? <ListFinder {...find.bar} label="Find a student" noun={NOUN} sticky /> : null}
      {pickable.length > 1 ? (
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2" data-bulk-bar>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 type-small font-semibold">
            <input
              type="checkbox"
              className="size-5 accent-[var(--link)]"
              checked={live.length === pickable.length}
              onChange={(e) => setPicked(e.target.checked ? new Set(pickable) : new Set())}
            />
            Tick all waiting
          </label>
          {live.length ? (
            <span className="flex flex-wrap items-center gap-2">
              <span className="type-small type-num" role="status">
                {live.length} ticked
              </span>
              <button type="button" disabled={busy} onClick={() => void runMany("approve")} className={cn(btn.ink, "ds-press")}>
                Approve {live.length}
              </button>
              <button type="button" disabled={busy} onClick={() => void runMany("reject")} className={cn(btn.danger, "ds-press")}>
                Reject {live.length}
              </button>
            </span>
          ) : null}
        </div>
      ) : null}
      {find.rows.length ? (
        <Rows label="Leave requests">
          {find.rows.map((x) =>
            x.type === "leave" ? (
              <RequestItem
                key={x.id}
                r={x.r}
                decide={decide}
                onUndo={decideMany ? () => undoMany([x.id]) : undefined}
                canWrite={canWrite}
                pick={canPick && x.r.status === "pending" ? { on: picked.has(x.id), toggle: () => setPicked((p) => toggled(p, x.id)) } : undefined}
              />
            ) : (
              <DaysOffItem key={x.id} r={x.r} canWrite={canWrite} patchRange={patchRange} />
            ),
          )}
        </Rows>
      ) : (
        <Empty>
          No request matches.{" "}
          <button type="button" onClick={find.clear} className="font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:underline">
            Show every request
          </button>
        </Empty>
      )}
    </section>
  );
}

function toggled(set: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

/** Past this many letters a reason opens with Read all. */
export const REASON_FOLD = 220;

/** The student's reason, in full. A long one shows three lines and opens with Read all. */
export function FullReason({ text }: { text: string }) {
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  const long = text.length > REASON_FOLD;
  return (
    <div className="flex min-w-0 max-w-[65ch] flex-col items-start gap-0.5">
      <p id={id} className={cn("type-small whitespace-pre-line [overflow-wrap:anywhere]", long && !open && "line-clamp-3")}>
        {text}
      </p>
      {long ? (
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className={cn(link, "min-h-11 type-small")}>
          {open ? "Show less" : "Read all"}
        </button>
      ) : null}
    </div>
  );
}

function Who({ r }: { r: { userId: string; cohortId: string; name: string | null; roll: string | null } }) {
  return (
    <span className="min-w-0">
      <StudentLink userId={r.userId} cohort={r.cohortId} className="type-body">
        {r.name ?? "Student"}
      </StudentLink>
      {r.roll ? <span className="ml-2 type-small text-muted-foreground">{r.roll}</span> : null}
    </span>
  );
}

function RequestItem({
  r,
  decide,
  onUndo,
  canWrite,
  pick,
}: {
  r: Req;
  decide: (id: string, body: ClinicLeaveDecisionBody) => Promise<Res<unknown>>;
  onUndo?: () => Promise<void>;
  canWrite: boolean;
  pick?: { on: boolean; toggle: () => void };
}) {
  const router = useRouter();
  const [note, setNote] = React.useState("");
  const [, startTransition] = React.useTransition();
  const save = useSaveState();
  // The decision shows on the row at once; if the server says no it goes back to Waiting and says why.
  // A decision the server accepted is kept until the refreshed row arrives, so the row never flicks back.
  const [saved, setSaved] = React.useState(r.status);
  const [seen, setSeen] = React.useState(r.status);
  if (seen !== r.status) {
    setSeen(r.status);
    setSaved(r.status);
  }
  const [status, show] = React.useOptimistic<Req["status"], Req["status"]>(saved, (_s, next) => next);
  // A decided leave can be turned the other way: a note is needed and the student gets a notice.
  const [changing, setChanging] = React.useState(false);
  const [noteError, setNoteError] = React.useState<string | null>(null);
  function go(decision: ClinicLeaveDecisionBody["decision"]) {
    const change = status !== "pending";
    if (change && !changing) return;
    if (change && !note.trim()) return setNoteError("Write a short note for the student: why it changed.");
    setNoteError(null);
    const was = status;
    const next = decision === "approve" ? "approved" : "rejected";
    if (change && next === was) return;
    startTransition(async () => {
      show(next);
      let notTold = false;
      const ok = await save.run(async () => {
        const res = (await decide(r.id, { decision, note: note.trim() || undefined, ...(change ? { change: true } : {}) })) as Res<ClinicLeaveRequest>;
        notTold = res.ok && res.data != null && res.data.notifyFailed === true;
        return res;
      });
      if (ok) {
        startTransition(() => setSaved(next));
        setChanging(false);
        setNote("");
        // A first decision can be taken back for a while (the student was told; Undo tells them it waits again).
        if (!change && onUndo) toast.success(`${next === "approved" ? "Approved" : "Not approved"}: ${r.name ?? "the student"}.${notTold ? " Saved, but the student was not told." : ""}`, { duration: 10_000, action: { label: "Undo", onClick: () => void onUndo() } });
        router.refresh();
      }
    });
  }
  const flip: ClinicLeaveDecisionBody["decision"] = status === "approved" ? "reject" : "approve";
  const flipWord = flip === "approve" ? "approved" : "not approved";
  const over = beyondAllowance(r);
  return (
    <RowItem>
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="flex min-w-0 items-center gap-3">
          {pick ? (
            <input type="checkbox" aria-label={`Tick ${r.name ?? "this request"}`} checked={pick.on} onChange={pick.toggle} className="size-5 shrink-0 accent-[var(--link)]" />
          ) : null}
          <Who r={r} />
        </span>
        <span className="flex flex-wrap items-center gap-2">
          {over ? <Tag>Beyond allowance</Tag> : null}
          <Status tone={TONE[status]}>{LEAVE_STATUS_LABEL[status]}</Status>
        </span>
      </div>
      <p className="type-small">
        <span className="font-semibold">{askLine(r)}</span>
        <span className="text-muted-foreground">
          {" "}
          · {leaves(r.balance.left)} left of {r.balance.allowance}
          {r.balance.pending ? `, ${r.balance.pending} waiting` : ""}
        </span>
      </p>
      <ul className="flex min-w-0 flex-col type-small text-muted-foreground">
        {r.sessions.map((s) => (
          <li key={s.id} className="[overflow-wrap:anywhere]">
            {dayShort(s.date)}, {clock(s.start)}, {s.title}
          </li>
        ))}
      </ul>
      {r.reason ? <FullReason text={r.reason} /> : null}
      {r.decisionNote ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">Note: {r.decisionNote}</p> : null}
      {canWrite && status === "pending" ? (
        <div className="flex min-w-0 flex-col gap-2 md:flex-row md:items-center">
          <input aria-label={`Note for ${r.name ?? "this student"}`} placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} className={cn(control, "md:w-72")} />
          <div className="flex gap-2">
            <button type="button" onClick={() => go("approve")} className={cn(btn.ink, "ds-press")}>
              Approve
            </button>
            <button type="button" onClick={() => go("reject")} className={cn(btn.danger, "ds-press")}>
              Reject
            </button>
          </div>
        </div>
      ) : null}
      {canWrite && (status === "approved" || status === "rejected") && !changing ? (
        <div>
          <button type="button" onClick={() => setChanging(true)} className={cn(btn.quiet, "ds-press")}>
            Change to {flipWord}
          </button>
        </div>
      ) : null}
      {canWrite && changing && (status === "approved" || status === "rejected") ? (
        <div className="flex min-w-0 flex-col gap-2">
          <p className="type-small">
            This leave is {status === "approved" ? "approved" : "not approved"} now. It changes to {flipWord}
            {r.kind !== "early" ? (flip === "approve" ? " and uses a leave again" : " and gives the leave back") : ""}. The student gets a notice with your note.
          </p>
          <div className="flex min-w-0 flex-col gap-2 md:flex-row md:items-center">
            <input aria-label={`Note for ${r.name ?? "this student"}: why it changed`} placeholder="Note to the student" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} className={cn(control, "md:w-72")} />
            <div className="flex gap-2">
              <button type="button" onClick={() => go(flip)} className={cn(flip === "approve" ? btn.ink : btn.danger, "ds-press")}>
                Change it
              </button>
              <button type="button" onClick={() => { setChanging(false); setNoteError(null); }} className={cn(btn.quiet, "ds-press")}>
                Keep it
              </button>
            </div>
          </div>
          <SaveError message={noteError} />
        </div>
      ) : null}
      {save.status === "saved" ? <SavedMark /> : null}
      <SaveError message={save.error ? `Not saved. ${save.error}` : null} />
    </RowItem>
  );
}

/** Days off OPD a student asked for: the dates, the full reason, Approve or Decline with Undo. */
function DaysOffItem({ r, canWrite, patchRange }: { r: ClinicLeaveQueueDaysOff; canWrite: boolean; patchRange?: LeaveQueueActions["patchRange"] }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [shown, setShown] = React.useState<ClinicLeaveQueueDaysOff["status"] | null>(null);
  const status = shown ?? r.status;
  const who = r.name ?? "The student";
  async function set(next: ClinicLeaveQueueDaysOff["status"], undo = false) {
    if (!patchRange) return;
    setBusy(true);
    setShown(next);
    const res = await patchRange(r.id, { cohortId: r.cohortId, status: next });
    setBusy(false);
    if (!res.ok) {
      setShown(null);
      return void toast.error(`Not saved. ${res.error}`);
    }
    if (undo) toast(`Back to waiting: ${who}, ${rangeText(r)}.`);
    else
      toast.success(next === "approved" ? `${who} is off OPD ${rangeText(r)}. The planner keeps those days free.` : `Not approved: ${who}, ${rangeText(r)}.`, {
        duration: 10_000,
        action: { label: "Undo", onClick: () => void set("pending", true) },
      });
    router.refresh();
  }
  return (
    <RowItem>
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <Who r={r} />
        <Status tone={RANGE_TONE[status]}>{RANGE_WORD[status]}</Status>
      </div>
      <p className="type-small">
        <span className="font-semibold">Days off OPD</span>
        <span className="text-muted-foreground type-num"> · {rangeText(r)}</span>
      </p>
      {r.reason ? <FullReason text={r.reason} /> : null}
      {canWrite && patchRange && status === "pending" ? (
        <div className="flex gap-2">
          <button type="button" disabled={busy} onClick={() => void set("approved")} className={cn(btn.ink, "ds-press")}>
            Approve
          </button>
          <button type="button" disabled={busy} onClick={() => void set("declined")} className={cn(btn.danger, "ds-press")}>
            Reject
          </button>
        </div>
      ) : null}
    </RowItem>
  );
}
