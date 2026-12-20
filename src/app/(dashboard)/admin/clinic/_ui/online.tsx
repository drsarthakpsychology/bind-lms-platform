"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { WEEKDAYS_SHORT, dayShort, timeRange } from "@/components/clinic/format";
import { ListFinder, useListFind } from "@/components/admin/list-finder";
import { useRowPatches } from "@/components/admin/optimistic";
import { StudentLink } from "@/components/admin/student-link";
import type { Res } from "@/components/clinic/result";
import type { FindChip } from "@/lib/admin/find";
import type {
  ClinicOnlineAssignBody,
  ClinicOnlineAssignOptions,
  ClinicOnlineAssignResult,
  ClinicOnlineDecideBody,
  ClinicOnlineDecideResult,
  ClinicOnlineQueue,
  ClinicOnlineQueueRow,
  ClinicOnlineStatus,
  ClinicOnlineUndoResult,
} from "@/lib/clinic/types";
import { localDate } from "@/lib/clinic/time";
import { cn } from "@/lib/utils";
import { Block, Empty, Field, Rows, RowItem, Status, btn, control } from "../../_v2/kit";

/**
 * Online attendance, admin side. The queue: find a student, quick filters,
 * tick one or many and approve or decline (the row changes on the tap; Undo in
 * the notice puts it all back). Mark online: pick students and classes (or
 * weekdays between two dates), one press, Undo. View Admin reads only.
 */

type Undo = (batchId: string) => Promise<Res<ClinicOnlineUndoResult>>;
const UNREACHABLE = "Could not reach the server. Check your connection and try again.";

const STATUS: Record<ClinicOnlineStatus, { text: string; tone: "ok" | "warn" | "alert" | "quiet" }> = {
  pending: { text: "Waiting", tone: "warn" },
  approved: { text: "Approved", tone: "ok" },
  declined: { text: "Not approved", tone: "alert" },
  withdrawn: { text: "Withdrawn", tone: "quiet" },
};

/** `?show=` values: past, coming. */
const QUEUE_CHIPS: FindChip<ClinicOnlineQueueRow>[] = [
  { id: "all", label: "Everyone" },
  { id: "past", label: "Class over", test: (r) => r.over },
  { id: "coming", label: "Coming", test: (r) => !r.over },
];
const asPerson = (r: { name: string | null; roll: string | null }) => ({ name: r.name, roll: r.roll });
const NOUN = { one: "request", many: "requests" };

/** Undo in a notice: one tap puts the action back; the page refreshes either way. */
function useUndoToast(undo: Undo) {
  const router = useRouter();
  return React.useCallback(
    (text: string, batchId: string | null) => {
      if (!batchId) return void toast.success(text);
      toast.success(text, {
        duration: 10000,
        action: {
          label: "Undo",
          onClick: () =>
            void undo(batchId)
              .catch(() => ({ ok: false as const, error: UNREACHABLE }))
              .then((r) => {
                if (r.ok) toast.success("Undone.");
                else toast.error(`Not undone. ${r.error}`);
                router.refresh();
              }),
        },
      });
    },
    [undo, router],
  );
}

export function OnlineQueue({
  data,
  canWrite,
  find: findFirst,
  actions,
}: {
  data: ClinicOnlineQueue;
  canWrite: boolean;
  find?: { query?: string | null; chip?: string | null };
  actions: { decide: (body: ClinicOnlineDecideBody) => Promise<Res<ClinicOnlineDecideResult>>; undo: Undo };
}) {
  const router = useRouter();
  const patches = useRowPatches<ClinicOnlineStatus>(data.requests);
  const rowsAll = React.useMemo(() => data.requests.map((r) => ({ ...r, status: patches.patches.get(r.id) ?? r.status })), [data.requests, patches.patches]);
  const find = useListFind({ items: rowsAll, person: asPerson, chips: QUEUE_CHIPS, defaultChip: "all", initial: findFirst });
  const [picked, setPicked] = React.useState<ReadonlySet<string>>(() => new Set());
  const [note, setNote] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const notify = useUndoToast(actions.undo);

  async function decide(ids: string[], decision: ClinicOnlineDecideBody["decision"]) {
    if (!ids.length || busy) return;
    setError(null);
    setBusy(true);
    const t = patches.set(ids, decision === "approve" ? "approved" : "declined");
    const res = await actions.decide({ ids, decision, note: note.trim() || undefined }).catch(() => ({ ok: false as const, error: UNREACHABLE }));
    setBusy(false);
    if (!res.ok) {
      patches.drop(ids, t);
      setError(`Not saved. ${res.error}`);
      return;
    }
    patches.settle(ids, t);
    setPicked(new Set());
    setNote("");
    const n = res.data.changed;
    const word = decision === "approve" ? "Approved" : "Not approved";
    notify(n === 1 ? `${word}. The student gets a notice.` : `${word}: ${n}. Each student gets a notice.`, res.data.batchId);
    router.refresh();
  }

  if (!data.requests.length) return <Empty>{data.status === "pending" ? "Nothing waiting." : "No requests here."}</Empty>;
  const shownIds = find.rows.map((r) => r.id);
  const allPicked = shownIds.length > 0 && shownIds.every((id) => picked.has(id));
  const toggle = (id: string) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const pickedIds = [...picked].filter((id) => rowsAll.some((r) => r.id === id));

  return (
    <section aria-label="Online requests" className="flex min-w-0 flex-col gap-2">
      <ListFinder {...find.bar} label="Find a student" noun={NOUN} sticky={data.requests.length >= 8} />
      {canWrite && find.rows.length ? (
        <div className="flex min-w-0 flex-col gap-2 border-b border-[var(--ds-hairline)] pb-2 md:flex-row md:items-center">
          <label className="inline-flex min-h-11 items-center gap-2 type-small font-semibold lg:min-h-9">
            <input type="checkbox" className="size-5 accent-[var(--link)]" checked={allPicked} onChange={() => setPicked(allPicked ? new Set() : new Set(shownIds))} />
            {pickedIds.length ? `${pickedIds.length} picked` : "Pick all shown"}
          </label>
          {pickedIds.length ? (
            <>
              <input aria-label="Note for the students (optional)" placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} className={cn(control, "md:w-64")} />
              <div className="flex gap-2">
                <button type="button" disabled={busy} onClick={() => void decide(pickedIds, "approve")} className={cn(btn.ink, "ds-press")}>
                  Approve
                </button>
                <button type="button" disabled={busy} onClick={() => void decide(pickedIds, "decline")} className={cn(btn.danger, "ds-press")}>
                  Decline
                </button>
              </div>
            </>
          ) : null}
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {error}
        </p>
      ) : null}
      {find.rows.length ? (
        <Rows label="Online requests">
          {find.rows.map((r) => (
            <RowItem key={r.id}>
              <div className="flex min-w-0 items-start gap-3">
                {canWrite ? <input type="checkbox" aria-label={`Pick ${r.name ?? "this student"}, ${r.session.title}`} className="mt-1 size-5 shrink-0 accent-[var(--link)]" checked={picked.has(r.id)} onChange={() => toggle(r.id)} /> : null}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <span className="min-w-0">
                      <StudentLink userId={r.userId} cohort={r.cohortId} className="type-body">
                        {r.name ?? "Student"}
                      </StudentLink>
                      {r.roll ? <span className="ml-2 type-small text-muted-foreground">{r.roll}</span> : null}
                    </span>
                    <Status tone={STATUS[r.status].tone}>{STATUS[r.status].text}</Status>
                  </div>
                  <p className="type-small">
                    <span className="font-semibold">{r.session.title}</span>
                    <span className="text-muted-foreground type-num">
                      {" "}
                      · {dayShort(r.session.date)}, {timeRange(r.session.start, r.session.end)}
                    </span>
                  </p>
                  {r.reason ? <p className="max-w-[65ch] type-small [overflow-wrap:anywhere]">{r.reason}</p> : null}
                  {r.decisionNote ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">Note: {r.decisionNote}</p> : null}
                  {canWrite && r.status !== "withdrawn" ? (
                    <div className="flex flex-wrap gap-2">
                      {r.status !== "approved" ? (
                        <button type="button" disabled={busy} onClick={() => void decide([r.id], "approve")} className={cn(r.status === "pending" ? btn.ink : btn.quiet, "ds-press")}>
                          {r.status === "pending" ? "Approve" : "Approve instead"}
                        </button>
                      ) : null}
                      {r.status !== "declined" ? (
                        <button type="button" disabled={busy} onClick={() => void decide([r.id], "decline")} className={cn(r.status === "pending" ? btn.danger : btn.quiet, "ds-press")}>
                          {r.status === "pending" ? "Decline" : "Decline instead"}
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            </RowItem>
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

/* ------------------------------------------------------------ assign */

type Student = ClinicOnlineAssignOptions["students"][number];
const STUDENT_NOUN = { one: "student", many: "students" };

export function assignLine(r: Pick<ClinicOnlineAssignResult, "marked" | "held" | "skipped">): string {
  const parts: string[] = [];
  if (r.marked) parts.push(`${r.marked} marked present online`);
  if (r.held) parts.push(`${r.held} for coming classes, counted after each class`);
  const skipped = r.skipped.already + r.skipped.inPerson + r.skipped.onLeave;
  if (!parts.length) parts.push("Nothing new to mark");
  const why = [r.skipped.already ? `${r.skipped.already} already online` : "", r.skipped.inPerson ? `${r.skipped.inPerson} came in person` : "", r.skipped.onLeave ? `${r.skipped.onLeave} on leave` : ""].filter(Boolean);
  return `${parts.join(". ")}.${skipped ? ` Left as they are: ${why.join(", ")}.` : ""}`;
}

/** What a press would do, shown before Confirm (the server's own count, nothing saved yet). */
export function previewLine(r: Pick<ClinicOnlineAssignResult, "marked" | "held" | "skipped" | "students" | "sessions">): string {
  const skipped = r.skipped.inPerson + r.skipped.onLeave;
  const parts = [`${r.marked} will be marked online`, `${r.held} held for future classes`, `${skipped} skipped (came in person or on leave)`];
  const already = r.skipped.already ? ` ${r.skipped.already} already online.` : "";
  return `${r.students} ${r.students === 1 ? "student" : "students"}, ${r.sessions.length} ${r.sessions.length === 1 ? "class" : "classes"}: ${parts.join(", ")}.${already}`;
}

export function OnlineAssign({
  data,
  canWrite,
  actions,
}: {
  data: ClinicOnlineAssignOptions;
  canWrite: boolean;
  actions: { assign: (body: ClinicOnlineAssignBody) => Promise<Res<ClinicOnlineAssignResult>>; undo: Undo };
}) {
  const router = useRouter();
  const notify = useUndoToast(actions.undo);
  const find = useListFind<Student>({ items: data.students, person: asPerson, url: false });
  const [students, setStudents] = React.useState<ReadonlySet<string>>(() => new Set());
  const [mode, setMode] = React.useState<"pick" | "weekly">("pick");
  const [classes, setClasses] = React.useState<ReadonlySet<string>>(() => new Set());
  const [days, setDays] = React.useState<ReadonlySet<number>>(() => new Set());
  const [from, setFrom] = React.useState(data.from);
  const [to, setTo] = React.useState(data.to);
  const [reason, setReason] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);

  const flip = <T,>(set: React.Dispatch<React.SetStateAction<ReadonlySet<T>>>, v: T) =>
    set((p) => {
      const n = new Set(p);
      if (n.has(v)) n.delete(v);
      else n.add(v);
      return n;
    });
  const shownIds = find.rows.map((s) => s.userId);
  const allShown = shownIds.length > 0 && shownIds.every((id) => students.has(id));
  const ready = students.size > 0 && (mode === "pick" ? classes.size > 0 : days.size > 0 && Boolean(from) && Boolean(to));

  /** New class dates: the page loads the classes for them and keeps everything picked (the students stay). */
  function showRange(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const q = new URLSearchParams({ view: "assign", ...(data.cohortId ? { cohort: data.cohortId } : {}), from: String(f.get("from") ?? ""), to: String(f.get("to") ?? "") });
    router.push(`/admin/clinic/online?${q.toString()}`, { scroll: false });
  }

  // The press asks the server what would happen (dryRun) and shows it; only Confirm saves.
  const body: ClinicOnlineAssignBody | null = data.cohortId
    ? { cohortId: data.cohortId, userIds: [...students].sort(), reason: reason.trim() || undefined, ...(mode === "pick" ? { sessionIds: [...classes].filter((id) => data.sessions.some((x) => x.id === id)).sort() } : { rule: { weekdays: [...days].sort(), from, to } }) }
    : null;
  const bodyKey = JSON.stringify(body);
  const [preview, setPreview] = React.useState<{ key: string; line: string; nothing: boolean } | null>(null);
  const showPreview = preview && preview.key === bodyKey ? preview : null;

  async function check() {
    if (!ready || busy || !body) return;
    setBusy(true);
    setMsg(null);
    const res = await actions.assign({ ...body, dryRun: true }).catch(() => ({ ok: false as const, error: UNREACHABLE }));
    setBusy(false);
    if (!res.ok) return setMsg({ ok: false, text: res.error });
    setPreview({ key: bodyKey, line: previewLine(res.data), nothing: res.data.marked + res.data.held === 0 });
  }

  async function confirm() {
    if (!showPreview || busy || !body) return;
    setBusy(true);
    setMsg(null);
    const res = await actions.assign(body).catch(() => ({ ok: false as const, error: UNREACHABLE }));
    setBusy(false);
    setPreview(null);
    if (!res.ok) return setMsg({ ok: false, text: `Not saved. ${res.error}` });
    const line = assignLine(res.data);
    setMsg({ ok: true, text: line });
    notify(line, res.data.batchId);
    if (res.data.batchId) {
      setStudents(new Set());
      setClasses(new Set());
      setReason("");
    }
    router.refresh();
  }

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      {canWrite ? (
        <>
          <Block title="Students" count={students.size ? `${students.size} picked` : undefined}>
            <ListFinder {...find.bar} label="Find a student" noun={STUDENT_NOUN} />
            <label className="inline-flex min-h-11 items-center gap-2 type-small font-semibold lg:min-h-9">
              <input type="checkbox" className="size-5 accent-[var(--link)]" checked={allShown} onChange={() => setStudents((p) => { const n = new Set(p); for (const id of shownIds) { if (allShown) n.delete(id); else n.add(id); } return n; })} />
              {allShown ? "Unpick all shown" : "Pick all shown"}
            </label>
            <ul className="flex max-h-[22rem] min-w-0 flex-col divide-y divide-[var(--ds-hairline)] overflow-y-auto border-y border-[var(--ds-hairline)]">
              {find.rows.map((s) => (
                <li key={s.userId}>
                  <label className="flex min-h-11 min-w-0 cursor-pointer items-center gap-3 py-1.5">
                    <input type="checkbox" className="size-5 shrink-0 accent-[var(--link)]" checked={students.has(s.userId)} onChange={() => flip(setStudents, s.userId)} />
                    <span className="min-w-0 type-small font-semibold [overflow-wrap:anywhere]">{s.name ?? "Student"}</span>
                    {s.roll ? <span className="type-small text-muted-foreground">{s.roll}</span> : null}
                  </label>
                </li>
              ))}
            </ul>
          </Block>

          <Block title="Classes">
            <div role="radiogroup" aria-label="How to pick classes" className="flex gap-2">
              {(["pick", "weekly"] as const).map((m) => (
                <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className={cn(mode === m ? btn.ink : btn.quiet)}>
                  {m === "pick" ? "Pick classes" : "Every week"}
                </button>
              ))}
            </div>
            {mode === "pick" ? (
              <>
                <form onSubmit={showRange} className="flex min-w-0 flex-wrap items-end gap-2">
                  <Field label="From">
                    <input type="date" name="from" defaultValue={data.from} className={control} />
                  </Field>
                  <Field label="To">
                    <input type="date" name="to" defaultValue={data.to} className={control} />
                  </Field>
                  <button type="submit" className={btn.quiet}>
                    Show classes
                  </button>
                </form>
                {data.sessions.length ? (
                  <ul className="flex max-h-[22rem] min-w-0 flex-col divide-y divide-[var(--ds-hairline)] overflow-y-auto border-y border-[var(--ds-hairline)]">
                    {data.sessions.map((s) => (
                      <li key={s.id}>
                        <label className="flex min-h-11 min-w-0 cursor-pointer items-center gap-3 py-1.5">
                          <input type="checkbox" className="size-5 shrink-0 accent-[var(--link)]" checked={classes.has(s.id)} onChange={() => flip(setClasses, s.id)} />
                          <span className="min-w-0 type-small">
                            <span className="font-semibold [overflow-wrap:anywhere]">{s.title}</span>
                            <span className="text-muted-foreground type-num">
                              {" "}
                              · {dayShort(s.date)}, {timeRange(s.start, s.end)}
                            </span>
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty>No in-person classes in these dates.</Empty>
                )}
              </>
            ) : (
              <div className="flex min-w-0 flex-col gap-3">
                <div role="group" aria-label="Weekdays" className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                    <button key={d} type="button" aria-pressed={days.has(d)} onClick={() => flip(setDays, d)} className={cn(days.has(d) ? btn.ink : btn.quiet, "min-w-14")}>
                      {WEEKDAYS_SHORT[d]}
                    </button>
                  ))}
                </div>
                <div className="flex min-w-0 flex-wrap gap-2">
                  <Field label="From">
                    <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={control} />
                  </Field>
                  <Field label="To">
                    <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={control} />
                  </Field>
                </div>
              </div>
            )}
          </Block>

          <div className="flex min-w-0 flex-col gap-2 md:flex-row md:items-end">
            <Field label="Reason (optional)" className="md:w-80">
              <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} placeholder="College on Tuesdays" className={control} />
            </Field>
            {showPreview ? null : (
              <button type="button" disabled={!ready || busy} aria-busy={busy} onClick={() => void check()} className={cn(btn.primary, "ds-press")}>
                {busy ? "Checking" : "Mark online present"}
              </button>
            )}
          </div>
          {showPreview ? (
            <div role="status" className="flex min-w-0 flex-col gap-2 border-y border-[var(--ds-hairline)] py-3">
              <p className="type-small [overflow-wrap:anywhere]">{showPreview.line}</p>
              <div className="flex flex-wrap gap-2">
                {showPreview.nothing ? null : (
                  <button type="button" disabled={busy} aria-busy={busy} onClick={() => void confirm()} className={cn(btn.primary, "ds-press")}>
                    {busy ? "Saving" : "Confirm"}
                  </button>
                )}
                <button type="button" disabled={busy} onClick={() => setPreview(null)} className={btn.quiet}>
                  {showPreview.nothing ? "Close" : "Cancel"}
                </button>
              </div>
            </div>
          ) : null}
          {msg ? (
            <p role={msg.ok ? "status" : "alert"} className={cn("type-small [overflow-wrap:anywhere]", msg.ok ? "text-muted-foreground" : "text-status-alert-fg")}>
              {msg.text}
            </p>
          ) : null}
        </>
      ) : (
        <Empty>Only the Super Admin can mark students online.</Empty>
      )}

      <Block title="Recent">
        {data.batches.length ? (
          <Rows label="Recent online attendance changes">
            {data.batches.map((b) => (
              <RowItem key={b.id}>
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                  <span className="min-w-0 type-small">
                    <span className="font-semibold">{b.kind === "assign" ? "Marked online" : "Requests decided"}</span>
                    <span className="text-muted-foreground">
                      {" "}
                      · {b.students} {b.students === 1 ? "student" : "students"}, {b.sessions} {b.sessions === 1 ? "class" : "classes"}
                      {b.by ? `, by ${b.by}` : ""}, {dayShort(localDate(Date.parse(b.at)))}
                    </span>
                    {b.reason ? <span className="block text-muted-foreground [overflow-wrap:anywhere]">{b.reason}</span> : null}
                  </span>
                  {b.undone ? (
                    <span className="type-small text-muted-foreground">Undone</span>
                  ) : canWrite ? (
                    <UndoButton id={b.id} undo={actions.undo} />
                  ) : null}
                </div>
              </RowItem>
            ))}
          </Rows>
        ) : (
          <Empty>Nothing yet.</Empty>
        )}
      </Block>
    </div>
  );
}

function UndoButton({ id, undo }: { id: string; undo: Undo }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      aria-busy={busy}
      className={btn.quiet}
      onClick={async () => {
        setBusy(true);
        const r = await undo(id).catch(() => ({ ok: false as const, error: UNREACHABLE }));
        setBusy(false);
        if (r.ok) toast.success("Undone.");
        else toast.error(`Not undone. ${r.error}`);
        router.refresh();
      }}
    >
      {busy ? "Undoing" : "Undo"}
    </button>
  );
}
