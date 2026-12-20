"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontal, Pin } from "lucide-react";
import { toast } from "sonner";

import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { Fold } from "@/components/ds/parts";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { dayShort } from "@/components/clinic/format";
import type { ClinicBatch, ClinicOpdBoardRow, ClinicOpdStudentPatch, ClinicOpdPairSplitView, ClinicOpdDayActionBody, ClinicOpdDayUndo, ClinicOpdHistoryItem, ClinicOpdPriority, ClinicOpdWhy } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { Empty, Facts, Field, Notice, Status, btn, control } from "../../_v2/kit";
import { failText, type ActionRes, type BoardActions } from "./board-actions";
import { StudentRanges } from "./board-ranges";
import { TravelPair } from "./board-pairs";
import {
  DURATION_OPTIONS,
  PRIORITY_LABEL,
  SHIFT_LABEL,
  STATUS_LABEL,
  casesLine,
  doneText,
  isSunday,
  papersText,
  parseDates,
  pastDayText,
  rowState,
  seatText,
  undoOf,
  whenText,
  type OpdStudentDay,
  type OpdStudentDetail,
} from "./board-logic";

/* ------------------------------------------------------- day changes */

type DayOp = { action: "add" | "remove" | "pin" | "unpin" | "restore"; userId: string; date: string; batch: ClinicBatch; name: string | null; blockDate?: boolean; allowOver?: boolean; restore?: ClinicOpdDayUndo };
type Full = { op: DayOp; sessions: { date: string; batch: ClinicBatch; used: number; seats: number }[] };

/**
 * One student's day changes from anywhere on the board. Shows the change in a
 * toast with Undo only where the server can put things back exactly (pin,
 * unpin, add; a remove only when it answered its own undo), asks only when
 * a session is full, and quietly retries once when the schedule moved on
 * since the page loaded.
 */
export function useDayChange({ cohortId, version, setVersion, act, onDone }: { cohortId: string; version: number; setVersion: (v: number) => void; act: (b: ClinicOpdDayActionBody) => Promise<ActionRes<{ version: number; undo?: ClinicOpdDayUndo | null; note?: string }>>; onDone: () => void }) {
  const ver = React.useRef(version);
  React.useEffect(() => {
    ver.current = version;
  }, [version]);
  // The Undo in a toast calls the latest send (set after each render).
  const again = React.useRef<(op: DayOp, opts?: { undo?: boolean }) => Promise<boolean>>(async () => false);
  const [busy, setBusy] = React.useState(false);
  const [full, setFull] = React.useState<Full | null>(null);

  const send = React.useCallback(
    async (op: DayOp, opts: { undo?: boolean } = {}): Promise<boolean> => {
      setBusy(true);
      const body = (v: number): ClinicOpdDayActionBody => ({ cohortId, action: op.action, userId: op.userId, date: op.date, batch: op.batch, version: v, ...(op.blockDate ? { blockDate: true } : {}), ...(op.allowOver ? { allowOver: true } : {}), ...(op.restore ? { restore: op.restore } : {}) });
      let r = await act(body(ver.current));
      const d = !r.ok ? (r.details as { status?: string; version?: number; sessions?: Full["sessions"] } | undefined) : undefined;
      if (!r.ok && d?.status === "stale" && typeof d.version === "number") {
        ver.current = d.version;
        setVersion(d.version);
        r = await act(body(d.version));
      }
      setBusy(false);
      if (!r.ok) {
        const det = r.details as { status?: string; sessions?: Full["sessions"] } | undefined;
        if (det?.status === "over_seats") {
          setFull({ op, sessions: det.sessions ?? [] });
          return false;
        }
        toast.error(failText(r));
        return false;
      }
      ver.current = r.data.version;
      setVersion(r.data.version);
      const text = doneText(op.action === "restore" ? "add" : op.action, op.name, op);
      const back = opts.undo || op.action === "restore" ? null : undoFor(op, r.data.undo);
      if (r.data.note) toast.error(r.data.note);
      else if (opts.undo) toast(`Undone. ${text}`);
      else if (!back) toast.success(text);
      else toast.success(text, { duration: 8000, action: { label: "Undo", onClick: () => void again.current(back, { undo: true }) } });
      onDone();
      return true;
    },
    [act, cohortId, onDone, setVersion],
  );
  React.useEffect(() => {
    again.current = send;
  }, [send]);

  const confirm = (
    <Dialog open={Boolean(full)} onOpenChange={(o) => !o && setFull(null)}>
      <DialogContent className="max-w-md">
        <DialogTitle>This session is full</DialogTitle>
        <DialogDescription>
          {full ? `${full.sessions.map((s) => `${seatText(s)}: ${s.used} of ${s.seats} seats`).join(". ") || seatText(full.op)}. Add ${full.op.name ?? "the student"} anyway? One more student than the seats will come that day.` : ""}
        </DialogDescription>
        <DialogFooter>
          <button type="button" className={btn.quiet} onClick={() => setFull(null)}>
            Cancel
          </button>
          <button
            type="button"
            className={btn.ink}
            disabled={busy}
            onClick={async () => {
              const op = full!.op;
              setFull(null);
              await send({ ...op, allowOver: true });
            }}
          >
            Add anyway
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return { run: send, busy, confirm };
}

export type DayChange = ReturnType<typeof useDayChange>;

/**
 * The change that puts a day change back exactly, or null when there is none: a remove is undone
 * only with the undo the server answered (the day's own pin and origin, and the block it made).
 */
export function undoFor(op: DayOp, undo: ClinicOpdDayUndo | null | undefined): DayOp | null {
  if (op.action === "remove") return undo ? { userId: op.userId, date: undo.date, batch: undo.batch, name: op.name, action: "restore", restore: undo } : null;
  if (op.action === "restore") return null;
  return { ...op, action: undoOf(op.action), allowOver: true, blockDate: false };
}

/* ------------------------------------------------------- the panel */

function useLoad<T>(fn: () => Promise<ActionRes<T>>, deps: React.DependencyList) {
  const [tick, setTick] = React.useState(0);
  const key = `${JSON.stringify(deps)}#${tick}`;
  const [state, setState] = React.useState<{ key: string; data: T | null; error: string | null } | null>(null);
  React.useEffect(() => {
    let live = true;
    fn().then(
      (r) => live && setState(r.ok ? { key, data: r.data, error: null } : { key, data: null, error: failText(r) }),
      () => live && setState({ key, data: null, error: "Could not load this. Check your connection and reopen the student." }),
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  // The last answer stays on screen while a fresh one loads (no flicker after a change).
  return { data: state?.data ?? null, error: state?.key === key ? state.error : null, loading: state?.key !== key, reload: () => setTick((t) => t + 1) };
}

export function StudentSheet({ row, cohortId, open, onClose, write, change, actions, rows = [], splits = [] }: { row: ClinicOpdBoardRow | null; cohortId: string; open: boolean; onClose: () => void; write: boolean; change: DayChange; actions: BoardActions; rows?: readonly ClinicOpdBoardRow[]; splits?: readonly ClinicOpdPairSplitView[] }) {
  return (
    <MobileBottomSheet open={open} onOpenChange={(o) => !o && onClose()} title={row?.name ?? "Student"} description={row ? [row.roll, row.duration?.label].filter(Boolean).join(" · ") || undefined : undefined} className="mx-auto max-w-2xl">
      {open && row ? <Panel row={row} cohortId={cohortId} write={write} change={change} actions={actions} rows={rows} splits={splits} /> : null}
    </MobileBottomSheet>
  );
}

function Panel({ row, cohortId, write, change, actions, rows, splits }: { row: ClinicOpdBoardRow; cohortId: string; write: boolean; change: DayChange; actions: BoardActions; rows: readonly ClinicOpdBoardRow[]; splits: readonly ClinicOpdPairSplitView[] }) {
  const router = useRouter();
  const detail = useLoad(() => actions.detail(cohortId, row.userId), [cohortId, row.userId, row]);
  const st = rowState(row);
  const d = detail.data;
  const coming = d?.days.filter((x) => !x.past && !x.logged) ?? [];
  const past = d?.days.filter((x) => x.past || x.logged).reverse() ?? [];
  const after = () => {
    detail.reload();
    router.refresh();
  };
  return (
    <div className="flex min-w-0 flex-col gap-6 pb-6">
      <div className="flex min-w-0 flex-col gap-2">
        <Status tone={st.tone}>{st.text}</Status>
        {row.note ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{row.note}</p> : null}
        <Facts
          items={[
            { label: "Cases", value: `${casesLine(row.cases)}${row.cases.offline ? `, ${row.cases.offline} offline` : ""}` },
            { label: "Papers", value: papersText(row.papers) },
            { label: "Internship", value: [row.duration?.label, row.startDate ? `from ${dayShort(row.startDate)}` : "", row.endDate ? `to ${dayShort(row.endDate)}` : ""].filter(Boolean).join(" ") || "Not given yet" },
            { label: "Time of day", value: row.shift ? SHIFT_LABEL[row.shift] : "Not given yet" },
            { label: "Priority", value: PRIORITY_LABEL[row.priority] },
          ]}
        />
      </div>

      <section aria-labelledby="opd-days" className="flex min-w-0 flex-col gap-2">
        <h3 id="opd-days" className="type-h3">
          Coming days
        </h3>
        {detail.error ? <Notice tone="alert">{detail.error}</Notice> : null}
        {detail.loading && !d ? <p className="type-small text-muted-foreground">Loading</p> : null}
        {d && !coming.length ? <Empty>No days planned.</Empty> : null}
        {coming.length ? (
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {coming.map((day) => (
              <DayRow key={day.id} day={day} row={row} cohortId={cohortId} write={write} change={change} actions={actions} after={after} />
            ))}
          </ul>
        ) : null}
        {write ? <AddDay row={row} change={change} after={after} /> : null}
      </section>

      {d?.ranges ? <StudentRanges ranges={d.ranges} userId={row.userId} name={row.name} cohortId={cohortId} write={write} actions={actions} after={after} /> : null}

      {write ? <PrefsControls row={row} cohortId={cohortId} actions={actions} after={after} /> : null}

      <TravelPair row={row} rows={rows} splits={splits} cohortId={cohortId} write={write} actions={actions} after={after} />

      {past.length ? (
        <Fold title={`Past days (${past.length})`}>
          <ul className="flex min-w-0 flex-col gap-1 py-2">
            {past.map((day) => (
              <li key={day.id} className="flex min-w-0 justify-between gap-3 type-small">
                <span>{seatText(day)}</span>
                <span className="text-muted-foreground">{pastDayText(day)}</span>
              </li>
            ))}
          </ul>
        </Fold>
      ) : null}

      {write && d ? <StaffFields key={JSON.stringify(d)} d={d} cohortId={cohortId} actions={actions} after={after} /> : null}
      {write ? <OfflineCases userId={row.userId} cohortId={cohortId} actions={actions} after={after} /> : null}
      <History userId={row.userId} cohortId={cohortId} actions={actions} />
    </div>
  );
}

function DayRow({ day, row, cohortId, write, change, actions, after }: { day: OpdStudentDay; row: ClinicOpdBoardRow; cohortId: string; write: boolean; change: DayChange; actions: BoardActions; after: () => void }) {
  const [why, setWhy] = React.useState<{ data: ClinicOpdWhy | null; error: string | null } | null>(null);
  const op = (action: "pin" | "unpin" | "remove", blockDate = false) => change.run({ action, userId: row.userId, date: day.date, batch: day.batch, name: row.name, blockDate }).then((ok) => ok && after());
  const fixed = day.pinned || day.byAdmin;
  async function loadWhy() {
    if (why) return setWhy(null);
    setWhy({ data: null, error: null });
    const r = await actions.why(cohortId, row.userId, day.date, day.batch);
    setWhy(r.ok ? { data: r.data, error: null } : { data: null, error: failText(r) });
  }
  return (
    <li className="flex min-w-0 flex-col py-1.5">
      <div className="flex min-h-11 min-w-0 items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2 type-small font-semibold">
          {seatText(day)}
          {fixed ? (
            <span className="inline-flex items-center gap-1 type-caption font-semibold text-muted-foreground">
              <Pin aria-hidden className="size-3.5" />
              {day.pinned ? "Fixed" : "Set by hand"}
            </span>
          ) : null}
        </span>
        <DropdownMenu>
          <DropdownMenuTrigger className={btn.ghost} aria-label={`More for ${seatText(day)}`} disabled={change.busy}>
            <MoreHorizontal aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => void loadWhy()}>{why ? "Hide why" : "Why this date"}</DropdownMenuItem>
            {write ? (
              <>
                <DropdownMenuItem onSelect={() => void op(day.pinned ? "unpin" : "pin")}>{day.pinned ? "Unfix, let the planner move it" : "Fix, the planner never moves it"}</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => void op("remove")}>Remove</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => void op("remove", true)}>Remove and never give this date again</DropdownMenuItem>
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {why ? (
        <div className="mb-2 flex min-w-0 flex-col gap-2 rounded-md bg-[var(--ds-tint)] p-3 type-small">
          {why.error ? <p className="text-status-alert-fg">{why.error}</p> : null}
          {!why.data && !why.error ? <p className="text-muted-foreground">Loading</p> : null}
          {why.data ? (
            <>
              <WhyPart title="Why this day" lines={why.data.why} />
              <WhyPart title="Who else could have had it" lines={why.data.others} />
              <WhyPart title="Rules that applied" lines={why.data.rules} />
            </>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

function WhyPart({ title, lines }: { title: string; lines: string[] }) {
  if (!lines.length) return null;
  return (
    <div className="min-w-0">
      <p className="type-caption font-semibold text-muted-foreground">{title}</p>
      <ul className="list-disc pl-5">
        {lines.map((l, i) => (
          <li key={i} className="[overflow-wrap:anywhere]">
            {l}
          </li>
        ))}
      </ul>
    </div>
  );
}

function AddDay({ row, change, after }: { row: ClinicOpdBoardRow; change: DayChange; after: () => void }) {
  const id = React.useId();
  const [date, setDate] = React.useState("");
  const [batch, setBatch] = React.useState<ClinicBatch>(row.shift === "evening" ? "evening" : "morning");
  const [err, setErr] = React.useState<string | null>(null);
  return (
    <form
      className="flex min-w-0 flex-wrap items-end gap-2 pt-1"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!date) return setErr("Pick a date.");
        if (isSunday(date)) return setErr("There is no OPD on Sundays. Pick another date.");
        setErr(null);
        const ok = await change.run({ action: "add", userId: row.userId, date, batch, name: row.name });
        if (ok) {
          setDate("");
          after();
        }
      }}
    >
      <label className="flex min-w-0 flex-col gap-1">
        <span className="type-caption font-semibold text-muted-foreground">Add a day</span>
        <input id={`${id}-d`} type="date" value={date} onChange={(e) => setDate(e.target.value)} className={cn(control, "w-44")} aria-invalid={Boolean(err) || undefined} aria-describedby={err ? `${id}-e` : undefined} />
      </label>
      <label className="flex min-w-0 flex-col gap-1">
        <span className="sr-only">Time of day</span>
        <select value={batch} onChange={(e) => setBatch(e.target.value as ClinicBatch)} className={cn(control, "w-32")}>
          <option value="morning">Morning</option>
          <option value="evening">Evening</option>
        </select>
      </label>
      <button type="submit" className={btn.quiet} disabled={change.busy}>
        Add day
      </button>
      {err ? (
        <p id={`${id}-e`} role="alert" className="w-full type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
    </form>
  );
}

/* ------------------------------------------ OPD list and preferences */

/**
 * On the OPD list (only then asked to fill OPD preferences; off means never
 * asked and not planned), whether the preferences are filled, and Clear
 * (they fill them again). Clear keeps the old answers here for Undo while the
 * page is open. Editing them for the student is in "Details only staff see".
 */
function PrefsControls({ row, cohortId, actions, after }: { row: ClinicOpdBoardRow; cohortId: string; actions: BoardActions; after: () => void }) {
  const [busy, setBusy] = React.useState(false);
  const patch = async (body: Omit<ClinicOpdStudentPatch, "cohortId">, done: string, undo?: Omit<ClinicOpdStudentPatch, "cohortId">) => {
    setBusy(true);
    const r = await actions.patchStudent(row.userId, { cohortId, ...body });
    setBusy(false);
    if (!r.ok) return void toast.error(failText(r));
    toast.success(done, undo ? { duration: 10000, action: { label: "Undo", onClick: () => void patch(undo, "Put back.") } } : undefined);
    after();
  };
  const on = row.onList === true;
  const was = row.duration || row.shift ? { durationKey: row.duration?.key ?? null, durationWeeks: row.duration?.weeks ?? null, shift: row.shift } : null;
  return (
    <section aria-labelledby="opd-prefs" className="flex min-w-0 flex-col gap-2">
      <h3 id="opd-prefs" className="type-h3">
        OPD preferences
      </h3>
      <label className="flex min-h-11 items-start gap-2 type-small">
        <input type="checkbox" checked={on} disabled={busy} onChange={(e) => void patch({ onList: e.target.checked }, e.target.checked ? "On the OPD list. They are asked to fill their preferences." : "Off the OPD list. Not asked and not planned.", { onList: row.onList ?? null })} className="mt-0.5 size-4" data-testid="opd-on-list" />
        <span>
          <span className="font-semibold">On the OPD list</span>
          <span className="block type-caption text-muted-foreground">Off: never asked to fill OPD preferences and gets no OPD days.</span>
        </span>
      </label>
      <p className="type-small" data-testid="opd-prefs-state">
        {row.prefs === "waiting" ? "Waiting for the student to fill them." : "Filled."}
      </p>
      {row.prefs === "filled" ? (
        <div>
          <button type="button" className={btn.danger} disabled={busy} onClick={() => void patch({ clearPrefs: true }, "Cleared. They fill them again.", was ?? undefined)} data-testid="opd-prefs-clear">
            Clear preferences
          </button>
        </div>
      ) : null}
    </section>
  );
}

/* --------------------------------------------- staff-only fields */

function StaffFields({ d, cohortId, actions, after }: { d: OpdStudentDetail; cohortId: string; actions: BoardActions; after: () => void }) {
  const [priority, setPriority] = React.useState<ClinicOpdPriority>(d.priority);
  const [status, setStatus] = React.useState(d.status);
  const [durationKey, setDurationKey] = React.useState(d.durationKey ?? "");
  const [weeks, setWeeks] = React.useState(d.durationWeeks ? String(d.durationWeeks) : "");
  const [shift, setShift] = React.useState(d.shift ?? "");
  const [start, setStart] = React.useState(d.startOverride ?? "");
  const [end, setEnd] = React.useState(d.endOverride ?? "");
  const [perVisit, setPerVisit] = React.useState(d.casesPerVisit === null ? "" : String(d.casesPerVisit));
  const [away, setAway] = React.useState(d.away.join(", "));
  const [blocked, setBlocked] = React.useState(d.blocked.join(", "));
  const [note, setNote] = React.useState(d.note ?? "");
  const [reason, setReason] = React.useState("");
  const [unlock, setUnlock] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const a = parseDates(away);
    const b = parseDates(blocked);
    if (a.bad.length || b.bad.length) return setErr(`Write dates as 2026-12-21, separated by commas. Check: ${[...a.bad, ...b.bad].slice(0, 3).join(", ")}.`);
    if (durationKey === "other" && !Number(weeks)) return setErr("Say how many weeks the internship is.");
    const per = perVisit.trim() ? Number(perVisit) : null;
    if (per !== null && !(per > 0 && per <= 10)) return setErr("Cases a visit must be a number from 1 to 10, or empty.");
    setErr(null);
    const next = {
      priority,
      status,
      durationKey: (durationKey || null) as OpdStudentDetail["durationKey"],
      durationWeeks: durationKey === "other" ? Number(weeks) : null,
      shift: (shift || null) as OpdStudentDetail["shift"],
      startOverride: start || null,
      endOverride: end || null,
      casesPerVisit: per,
      away: a.dates,
      blocked: b.dates,
      note: note.trim() || null,
    };
    const patch = changedFields(d, next);
    if (!Object.keys(patch).length && !unlock) return setErr("Nothing changed.");
    setBusy(true);
    const r = await actions.patchStudent(d.userId, { cohortId, ...patch, ...(unlock ? { unlockDetails: true } : {}), ...(reason.trim() ? { reason: reason.trim() } : {}) });
    setBusy(false);
    if (!r.ok) return setErr(failText(r));
    // Undo puts back exactly the fields this save changed.
    const was = Object.fromEntries(Object.keys(patch).map((k) => [k, (d as unknown as Record<string, unknown>)[k] ?? null])) as typeof patch;
    toast.success("Saved. The planner uses it on its next run.", {
      duration: 8000,
      action: {
        label: "Undo",
        onClick: () =>
          void actions.patchStudent(d.userId, { cohortId, ...was, reason: "Undo" }).then((u) => {
            if (!u.ok) return void toast.error(failText(u));
            toast("Put back.");
            after();
          }),
      },
    });
    after();
  }

  return (
    <Fold title="Details only staff see">
      <form onSubmit={save} className="grid min-w-0 gap-4 py-3 sm:grid-cols-2">
        <Field label="Priority" hint="High goes first when seats are short.">
          <select value={priority} onChange={(e) => setPriority(e.target.value as ClinicOpdPriority)} className={control}>
            {(["high", "normal", "low"] as const).map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABEL[p]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status" hint="On hold and Finished get no new days.">
          <select value={status} onChange={(e) => setStatus(e.target.value as OpdStudentDetail["status"])} className={control}>
            {(["active", "on_hold", "finished_by_admin", "withdrawn"] as const).map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Internship length">
          <select value={durationKey} onChange={(e) => setDurationKey(e.target.value)} className={control}>
            <option value="">Not given</option>
            {DURATION_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        {durationKey === "other" ? (
          <Field label="How many weeks">
            <input type="number" min={1} max={52} inputMode="numeric" value={weeks} onChange={(e) => setWeeks(e.target.value)} className={control} />
          </Field>
        ) : null}
        <Field label="Time of day">
          <select value={shift} onChange={(e) => setShift(e.target.value)} className={control}>
            <option value="">Not given</option>
            {(["morning", "evening", "both"] as const).map((s) => (
              <option key={s} value={s}>
                {SHIFT_LABEL[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="OPD start date" hint="Empty: the start rule for their length.">
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className={control} />
        </Field>
        <Field label="Internship end date" hint="Empty: worked out from the start and length.">
          <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className={control} />
        </Field>
        <Field label="Cases expected in one visit" hint="Empty: the cohort setting.">
          <input type="number" min={1} max={10} step="0.5" inputMode="decimal" value={perVisit} onChange={(e) => setPerVisit(e.target.value)} className={control} />
        </Field>
        <Field label="Single dates away" hint="The student's own single dates. Stretches are under Days away. Dates like 2026-12-21, with commas." className="sm:col-span-2">
          <input type="text" value={away} onChange={(e) => setAway(e.target.value)} className={control} />
        </Field>
        <Field label="Dates the planner must not use" hint="Only staff see and change these." className="sm:col-span-2">
          <input type="text" value={blocked} onChange={(e) => setBlocked(e.target.value)} className={control} />
        </Field>
        <Field label="Note" className="sm:col-span-2">
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={500} className={cn(control, "h-auto py-2")} />
        </Field>
        <label className="flex min-h-11 items-center gap-2 type-small sm:col-span-2">
          <input type="checkbox" checked={unlock} onChange={(e) => setUnlock(e.target.checked)} className="size-4" />
          Let the student set their length and time of day again
        </label>
        <Field label="Reason for this change (optional)" hint="Kept in the history." className="sm:col-span-2">
          <input type="text" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} className={control} />
        </Field>
        {err ? (
          <p role="alert" className="type-small text-status-alert-fg sm:col-span-2">
            {err}
          </p>
        ) : null}
        <div className="sm:col-span-2">
          <button type="submit" className={btn.ink} disabled={busy}>
            {busy ? "Saving" : "Save"}
          </button>
        </div>
      </form>
    </Fold>
  );
}

/** Only the fields that differ from what is saved (dates compared as sorted lists). */
export function changedFields<T extends Record<string, unknown>>(was: Partial<Record<keyof T, unknown>>, next: T): Partial<T> {
  const out: Partial<T> = {};
  for (const k of Object.keys(next) as (keyof T)[]) {
    const a = was[k];
    const b = next[k];
    const same = Array.isArray(a) && Array.isArray(b) ? a.join(",") === b.join(",") : (a ?? null) === (b ?? null);
    if (!same) out[k] = b;
  }
  return out;
}

/* --------------------------------------------- offline cases */

export function OfflineCases({ userId, cohortId, actions, after }: { userId: string; cohortId: string; actions: Pick<BoardActions, "addOffline">; after: () => void }) {
  const [count, setCount] = React.useState("1");
  const [checked, setChecked] = React.useState(true);
  const [remarks, setRemarks] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  return (
    <Fold title="Add cases done offline">
      <form
        className="flex min-w-0 flex-col gap-3 py-3"
        onSubmit={async (e) => {
          e.preventDefault();
          const n = Number(count);
          if (!Number.isInteger(n) || n < 1 || n > 50) return setErr("Write how many cases, from 1 to 50.");
          setErr(null);
          setBusy(true);
          const r = await actions.addOffline({ cohortId, userId, count: n, verified: checked, ...(remarks.trim() ? { remarks: remarks.trim() } : {}) });
          setBusy(false);
          if (!r.ok) return setErr(failText(r));
          toast.success(`${n} ${n === 1 ? "case" : "cases"} added. The student can now upload their papers.`);
          setCount("1");
          setRemarks("");
          after();
        }}
      >
        <div className="flex min-w-0 flex-wrap items-end gap-3">
          <Field label="How many cases">
            <input type="number" min={1} max={50} inputMode="numeric" value={count} onChange={(e) => setCount(e.target.value)} className={cn(control, "w-28")} />
          </Field>
          <label className="flex min-h-11 items-center gap-2 type-small">
            <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="size-4" />
            Checked by staff
          </label>
        </div>
        <Field label="Remarks (optional)">
          <input type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)} maxLength={500} className={control} />
        </Field>
        {err ? (
          <p role="alert" className="type-small text-status-alert-fg">
            {err}
          </p>
        ) : null}
        <div>
          <button type="submit" className={btn.quiet} disabled={busy}>
            {busy ? "Adding" : "Add cases"}
          </button>
        </div>
      </form>
    </Fold>
  );
}

/* --------------------------------------------- history */

function History({ userId, cohortId, actions }: { userId: string; cohortId: string; actions: BoardActions }) {
  const [items, setItems] = React.useState<ClinicOpdHistoryItem[] | null>(null);
  const [cursor, setCursor] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  async function load(from: string | null) {
    setBusy(true);
    const r = await actions.history(cohortId, { userId, cursor: from });
    setBusy(false);
    if (!r.ok) return setErr(failText(r));
    setErr(null);
    setItems((old) => [...(from ? (old ?? []) : []), ...r.data.items]);
    setCursor(r.data.cursor);
  }
  const [today] = React.useState(() => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10));
  return (
    <details className="group/fold min-w-0 border-y border-[var(--ds-hairline)]" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && items === null && void load(null)}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center type-small font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring">History</summary>
      <div className="flex min-w-0 flex-col gap-2 pb-3">
        {err ? <p role="alert" className="type-small text-status-alert-fg">{err}</p> : null}
        {items === null && !err ? <p className="type-small text-muted-foreground">Loading</p> : null}
        {items && !items.length ? <p className="type-small text-muted-foreground">No changes yet.</p> : null}
        {items?.length ? (
          <ul className="flex min-w-0 flex-col gap-2">
            {items.map((h) => (
              <li key={h.id} className="min-w-0 type-small [overflow-wrap:anywhere]">
                <span className="text-muted-foreground type-num">{whenText(h.at, today)}. </span>
                {h.text}
                {h.auto ? <span className="text-muted-foreground"> By the planner.</span> : h.by ? <span className="text-muted-foreground"> By {h.by}.</span> : null}
                {h.reason ? <span className="text-muted-foreground"> Reason: {h.reason}</span> : null}
              </li>
            ))}
          </ul>
        ) : null}
        {cursor ? (
          <button type="button" className={btn.ghost} disabled={busy} onClick={() => void load(cursor)}>
            Show older
          </button>
        ) : null}
      </div>
    </details>
  );
}
