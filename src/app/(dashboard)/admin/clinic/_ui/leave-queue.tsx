"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { LEAVE_STATUS_LABEL, askLine, clock, dayShort, leaves } from "@/components/clinic/format";
import { ListFinder, useListFind } from "@/components/admin/list-finder";
import type { FindChip } from "@/lib/admin/find";
import { StudentLink } from "@/components/admin/student-link";
import type { Res } from "@/components/clinic/result";
import type { ClinicLeaveDecisionBody, ClinicLeaveQueue } from "@/lib/clinic/types";
import { cn } from "@/lib/utils";
import { SaveError, SavedMark, useSaveState } from "@/components/ds/save";
import { Empty, Rows, RowItem, Status, Tag, btn, control } from "../../_v2/kit";

type Req = ClinicLeaveQueue["requests"][number];

const TONE = { pending: "warn", approved: "ok", rejected: "alert", cancelled: "quiet" } as const;


/** `?show=` values: over, early. */
export const LEAVE_CHIPS: FindChip<Req>[] = [
  { id: "all", label: "Everyone" },
  { id: "over", label: "Over the limit", test: (r) => r.kind !== "early" && Boolean(r.overLimit || r.overLimitNow) },
  { id: "early", label: "Leaving early", test: (r) => r.kind === "early" },
];
const asPerson = (r: Req) => ({ name: r.name, roll: r.roll });
const NOUN = { one: "request", many: "requests" };
/** A short queue needs no finder; a long one (the All view of a term) does. */
const FINDER_FROM = 8;

export function LeaveQueue({
  data,
  decide,
  canWrite,
  empty = "Nothing waiting.",
  find: findFirst,
}: {
  data: ClinicLeaveQueue;
  decide: (id: string, body: ClinicLeaveDecisionBody) => Promise<Res<unknown>>;
  canWrite: boolean;
  empty?: string;
  /** The search and chip the address held. */
  find?: { query?: string | null; chip?: string | null };
}) {
  const find = useListFind({ items: data.requests, person: asPerson, chips: LEAVE_CHIPS, defaultChip: "all", initial: findFirst });
  if (!data.requests.length) return <Empty>{empty}</Empty>;
  const long = data.requests.length >= FINDER_FROM || find.narrowed;
  return (
    <section aria-label="Leave requests" className="flex min-w-0 flex-col gap-2">
      {long ? <ListFinder {...find.bar} label="Find a student" noun={NOUN} sticky /> : null}
      {find.rows.length ? (
        <Rows label="Leave requests">
          {find.rows.map((r) => (
            <RequestItem key={r.id} r={r} decide={decide} canWrite={canWrite} />
          ))}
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

function RequestItem({ r, decide, canWrite }: { r: Req; decide: (id: string, body: ClinicLeaveDecisionBody) => Promise<Res<unknown>>; canWrite: boolean }) {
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
      const ok = await save.run(() => decide(r.id, { decision, note: note.trim() || undefined, ...(change ? { change: true } : {}) }));
      if (ok) {
        startTransition(() => setSaved(next));
        setChanging(false);
        setNote("");
        router.refresh();
      }
    });
  }
  const flip: ClinicLeaveDecisionBody["decision"] = status === "approved" ? "reject" : "approve";
  const flipWord = flip === "approve" ? "approved" : "not approved";
  const over = r.kind !== "early" && (r.overLimit || r.overLimitNow);
  return (
    <RowItem>
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="min-w-0">
          <StudentLink userId={r.userId} cohort={r.cohortId} className="type-body">
            {r.name ?? "Student"}
          </StudentLink>
          {r.roll ? <span className="ml-2 type-small text-muted-foreground">{r.roll}</span> : null}
        </span>
        <span className="flex flex-wrap items-center gap-2">
          {over ? <Tag tone="warn">Over the limit</Tag> : null}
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
      {r.reason ? <p className="max-w-[65ch] type-small [overflow-wrap:anywhere]">{r.reason}</p> : null}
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
