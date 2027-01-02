"use client";

import * as React from "react";
import { MoreHorizontal } from "lucide-react";
import { toast } from "sonner";

import { ListFinder, useListFind } from "@/components/admin/list-finder";
import { RemindSheet, type RemindNotify } from "@/components/admin/remind-sheet";
import { KIND_LABEL, STATUS_LABEL, STATUS_TONE, dayLong, duration, instantClock, timeRange } from "@/components/clinic/format";
import type { Res } from "@/components/clinic/result";
import { byName, findIn, type FindChip } from "@/lib/admin/find";
import type { ClinicAttendanceRow, ClinicLiveAttendance, ClinicManualMarkBody } from "@/lib/clinic/types";
import { cn } from "@/lib/utils";
import { Empty, Notice, Status, btn, control, table } from "../../_v2/kit";
import { BulkBar, SessionTools, TrackingBar, clinicMoment, sessionPhase, useNowMinute, usePress, type ToolsApi } from "./attendance-tools";
import { PersonPhoto } from "@/components/person/person-photo";
import { useFresh } from "@/components/live/use-fresh";

/**
 * One session's attendance as it happens. The tracking bar, then one pinned
 * finder (search, state chips with their counts, one count line), then the
 * list in name order. Rows never move on their own: the 5 second refresh
 * changes a row's state where it sits. Everything that acts on the whole
 * session lives behind "More".
 */

type Filter = "all" | "missing" | "in" | "late" | "out" | "leave" | "typed";

export function filterRows(rows: ClinicAttendanceRow[], f: Filter): ClinicAttendanceRow[] {
  if (f === "all") return rows;
  if (f === "missing") return rows.filter((r) => !r.inAt && r.status !== "on_leave" && r.status !== "not_required" && r.status !== "cancelled");
  if (f === "in") return rows.filter((r) => r.inAt && !r.outAt);
  if (f === "out") return rows.filter((r) => r.outAt);
  if (f === "typed") return rows.filter((r) => r.inAt && r.how === "typed");
  if (f === "leave") return rows.filter((r) => r.status === "on_leave");
  return rows.filter((r) => r.late);
}

/** By name. Status is a chip, never the order, so a row stays where the admin last saw it. */
export function sortRows(rows: ClinicAttendanceRow[]): ClinicAttendanceRow[] {
  return [...rows].sort(byName);
}

const one = (f: Filter) => (r: ClinicAttendanceRow) => filterRows([r], f).length === 1;
/** The state chips. Their counts replace the old row of figures. */
export const CHIPS: FindChip<ClinicAttendanceRow>[] = [
  { id: "all", label: "Everyone" },
  { id: "missing", label: "Missing", test: one("missing") },
  { id: "in", label: "In now", test: one("in") },
  { id: "late", label: "Late", test: one("late") },
  { id: "out", label: "Left", test: one("out") },
  { id: "leave", label: "On leave", test: one("leave") },
  { id: "typed", label: "Typed the code", test: one("typed") },
];
const person = (r: ClinicAttendanceRow) => ({ name: r.name, roll: r.roll });
const NO_ROWS: ClinicAttendanceRow[] = [];
/** The table header sits under the pinned finder, not behind it. */
const th = (extra?: string) => cn(table.th, "top-[calc(var(--top-h)+var(--finder-h,0px))]", extra);

/**
 * The first draft of "Message the missing". The admin reads and edits it
 * before it goes. Once the session is over it no longer says "check in now".
 */
export function missingDraft(s: ClinicLiveAttendance["session"], over = false): { title: string; text: string } {
  const what = s.title || KIND_LABEL[s.kind];
  const when = `${what} on ${dayLong(s.date)}, ${timeRange(s.start, s.end)}`;
  return {
    title: `Attendance: ${what}`,
    text: over
      ? `You were not marked in for ${when}.\n\nIf you were there, tell the staff so it can be corrected. If you could not come, send a leave request.`
      : `You are not marked in for ${when}.\n\nIf you are at the session, check in now or tell the staff. If you cannot come, send a leave request.`,
  };
}

export function LiveAttendance({
  first,
  sessionId,
  load,
  mark,
  canWrite,
  tools,
  codeHref,
  find: findFirst,
  notify,
}: {
  first: Res<ClinicLiveAttendance>;
  sessionId: string;
  load: (sessionId: string) => Promise<Res<ClinicLiveAttendance>>;
  mark: (sessionId: string, body: ClinicManualMarkBody) => Promise<Res<ClinicLiveAttendance>>;
  canWrite: boolean;
  /** Start tracking, on time, marks for many, CSV (absent: the old screen). */
  tools?: ToolsApi;
  codeHref?: string;
  /** The search and chip the address bar held when the page was built. */
  find?: { query?: string | null; chip?: string | null };
  /** The existing notification sender; with it, "Message the missing" is offered. */
  notify?: RemindNotify;
}) {
  const [res, setRes] = useFresh(first);
  const [picked, setPicked] = React.useState<Set<string>>(new Set());
  const setLive = React.useCallback((l: ClinicLiveAttendance) => setRes({ ok: true, data: l }), [setRes]);
  const pickable = Boolean(canWrite && tools);
  const [marking, setMarking] = React.useState<{ id: string; byKey: boolean } | null>(null);
  const [messaging, setMessaging] = React.useState(false);
  /** The student "Mark present" is saving now. */
  const [presenting, setPresenting] = React.useState<string | null>(null);
  const open = res.ok && res.data.open;
  const nowMs = useNowMinute();

  React.useEffect(() => {
    if (!open) return;
    let alive = true;
    const t = window.setInterval(async () => {
      const next = await load(sessionId).catch(() => null);
      if (alive && next?.ok) setRes(next);
    }, 5000);
    return () => {
      alive = false;
      window.clearInterval(t);
    };
  }, [open, sessionId, load, setRes]);

  const all = res.ok ? res.data.rows : NO_ROWS;
  const sorted = React.useMemo(() => sortRows(all), [all]);
  // The row whose form is open stays put even when a scan moves it out of the chip.
  const markingId = marking?.id ?? null;
  const keep = React.useCallback((r: ClinicAttendanceRow) => r.userId === markingId, [markingId]);
  const find = useListFind({ items: sorted, person, chips: CHIPS, defaultChip: "all", initial: findFirst, keep });

  if (!res.ok) return <Notice tone="alert">{res.error}</Notice>;
  const d = res.data;
  const rows = find.rows;
  const missing = filterRows(d.rows, "missing");
  const phase = sessionPhase(d, nowMs);

  const allPicked = rows.length > 0 && rows.every((r) => picked.has(r.userId));
  const togglePick = (id: string) => setPicked((p) => {
    const n = new Set(p);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    return n;
  });
  const pickAll = () => setPicked(allPicked ? new Set() : new Set(rows.map((r) => r.userId)));

  /** Take back a single mark this screen just made. `note`: what the row's note was before, when the mark typed a new one. */
  const undo = async (userId: string, direction: "in" | "out", note?: string) => {
    const fail = { ok: false as const, error: "Could not reach the server." };
    if (direction === "in") {
      const x = await mark(sessionId, { userId, direction: "clear" }).catch(() => fail);
      if (!x.ok) return void toast.error(x.error);
      setRes(x);
    } else {
      if (!tools) return;
      const x = await tools.bulk(sessionId, { userIds: [userId], action: "clear_out", ...(note !== undefined ? { note } : {}) }).catch(() => fail);
      if (!x.ok) return void toast.error(x.error);
      setLive(x.data.live);
    }
    toast.success("Undone.");
  };
  /**
   * After a single mark is saved: say what happened, and get ready for the
   * next student at the desk. Undo is offered only when the SERVER says this
   * mark created the check-in or check-out. The screen can be 5 seconds old,
   * so it cannot know; a student who scanned in meanwhile keeps their scan.
   */
  const saved = (body: ClinicManualMarkBody, made: boolean) => {
    const before = d.rows.find((r) => r.userId === body.userId);
    const name = before?.name?.trim() || "Student";
    const dir = body.direction;
    if (dir === "clear") toast.success(`Marks cleared for ${name}.`);
    else if (made && (dir === "in" || tools)) {
      // Undoing a check-out also takes away the note typed with it.
      const noteBack = dir === "out" && body.note ? (before?.note ?? "") : undefined;
      toast.success(dir === "in" ? `${name} checked in.` : `${name} checked out.`, { action: { label: "Undo", onClick: () => void undo(body.userId, dir, noteBack) }, duration: 8000 });
    } else if (made) toast.success(`${name} checked out.`);
    else if (body.at) toast.success(`Time changed for ${name}.`);
    else toast.success(dir === "in" ? `${name} was already in. Their time is kept.` : `${name} was already checked out. Their time is kept.`);
    setMarking(null);
    if (find.query.trim()) {
      find.setQuery("");
      find.focus();
    }
  };
  const saveOne = async (body: ClinicManualMarkBody & { onTime?: boolean }) => {
    // With the new tools: through the marks-for-many door (one student), which knows "count as on time".
    if (tools && body.direction !== "clear" && (body.onTime !== undefined || body.at)) {
      const x = await tools.bulk(sessionId, { userIds: [body.userId], action: body.direction, at: body.at, note: body.note, ...(body.onTime !== undefined ? { onTime: body.onTime } : {}) });
      if (!x.ok) return x;
      // Nothing changed with a typed time: the time is out of order. With no time: a check-in was already there and is kept.
      if (!x.data.changed && body.at) return { ok: false as const, error: body.direction === "out" ? "Out must be after in." : "In must be before out." };
      setRes({ ok: true, data: x.data.live });
      saved(body, Boolean(x.data.made?.includes(body.userId)));
      return x;
    }
    const { onTime: _ignored, ...plain } = body;
    void _ignored;
    const x = await mark(sessionId, plain);
    if (x.ok) {
      setRes(x);
      saved(plain, Boolean(x.data.madeMark));
    }
    return x;
  };
  /**
   * "Mark present", one tap: check-in and check-out get the session's times
   * where they are missing (a scanned time stays). Undo puts back exactly what
   * was missing: the whole mark, or only the check-out it added.
   */
  const present = async (r: ClinicAttendanceRow) => {
    if (!tools || presenting) return;
    setPresenting(r.userId);
    const x = await tools.bulk(sessionId, { userIds: [r.userId], action: "present" }).catch(() => ({ ok: false as const, error: "Could not reach the server." }));
    setPresenting(null);
    if (!x.ok) return void toast.error(x.error);
    setLive(x.data.live);
    toast.success(`${r.name?.trim() || "Student"} is present.`, x.data.changed ? { action: { label: "Undo", onClick: () => void undo(r.userId, x.data.made?.includes(r.userId) ? "in" : "out") }, duration: 8000 } : undefined);
  };
  const canPresent = (r: ClinicAttendanceRow) => Boolean(tools) && (!r.inAt || !r.outAt) && r.status !== "cancelled" && r.status !== "on_leave" && phase !== "before";
  const presentButton = (r: ClinicAttendanceRow) =>
    canPresent(r) ? (
      <button type="button" disabled={presenting !== null} onClick={() => void present(r)} className={btn.ink} aria-label={`Mark ${r.name ?? "student"} present`}>
        {presenting === r.userId ? "Saving" : "Mark present"}
      </button>
    ) : null;
  /** Enter in the finder: one student left means "mark this one". */
  const onEnter = () => {
    if (!canWrite) return;
    const left = findIn(sorted, { query: find.query, chip: find.chip, chips: CHIPS, person });
    if (left.length === 1) setMarking({ id: left[0]!.userId, byKey: true });
  };
  const closeMark = () => {
    setMarking(null);
    find.focus();
  };
  const form = (r: ClinicAttendanceRow) => (
    <MarkForm r={r} date={d.session.date} withOnTime={Boolean(tools && d.tracking?.ready)} withTime={Boolean(tools)} focusFirst={Boolean(marking?.byKey)} onSave={saveOne} onClose={closeMark} />
  );
  const draft = missingDraft(d.session, phase === "over");
  const inNow = filterRows(d.rows, "in").length;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {tools ? <TrackingBar d={d} sessionId={sessionId} canWrite={canWrite} codeHref={codeHref ?? `/admin/clinic/session/${sessionId}/code`} api={tools} onLive={setLive} /> : null}

      <section aria-label="Students" className="flex min-w-0 flex-col gap-2">
        <ListFinder
          {...find.bar}
          label="Find a student"
          sticky
          onEnter={onEnter}
          note={
            <>
              <span className="font-semibold text-foreground">
                {d.counts.in} of {d.counts.expected} came
              </span>
              . {inNow} in now, {d.counts.out} left.
              {/* The late rule is extra; phones keep the line short (the tracking bar says "On time until"). */}
              <span className="hidden sm:inline"> {d.tracking?.startedAt ? `Late ${d.lateMinutes} min after Start.` : `Late after ${d.lateMinutes} min.`}</span>
            </>
          }
          end={tools ? <SessionTools d={d} sessionId={sessionId} canWrite={canWrite} api={tools} onLive={setLive} missing={missing.length} onMessage={notify && phase !== "before" ? () => setMessaging(true) : undefined} /> : null}
        />

        {pickable && rows.length ? (
          <div className="flex md:hidden">
            <button type="button" className={cn(btn.ghost, "-ml-3")} onClick={pickAll}>
              {allPicked ? "Pick none" : `Pick everyone shown (${rows.length})`}
            </button>
          </div>
        ) : null}

        {rows.length ? (
          <>
            <table className={cn(table.root, "hidden md:table")}>
              <thead>
                <tr>
                  {pickable ? (
                    <th className={th("w-10")}>
                      <Pick label="Pick everyone shown" checked={allPicked} onChange={pickAll} />
                    </th>
                  ) : null}
                  <th className={th()}>Student</th>
                  <th className={th()}>Status</th>
                  <th className={th("hidden text-right xl:table-cell")}>In</th>
                  <th className={th("hidden text-right xl:table-cell")}>Out</th>
                  <th className={th("hidden text-right xl:table-cell")}>Time</th>
                  {canWrite ? <th className={th("text-right")}><span className="sr-only">Mark</span></th> : null}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <React.Fragment key={r.userId}>
                    <tr className={table.tr}>
                      {pickable ? (
                        <td className={table.td}>
                          <Pick label={`Pick ${r.name ?? "student"}`} checked={picked.has(r.userId)} onChange={() => togglePick(r.userId)} />
                        </td>
                      ) : null}
                      <td className={table.td}>
                        <span className="font-semibold [overflow-wrap:anywhere]"><PersonPhoto id={r.userId} name={r.name} onlyPhoto className="mr-2 size-8 align-middle" />{r.name ?? "Student"}</span>
                        {r.roll ? <span className="block whitespace-nowrap text-muted-foreground xl:ml-2 xl:inline">{r.roll}</span> : null}
                        {r.note ? <span className="block text-muted-foreground [overflow-wrap:anywhere]">{r.note}</span> : null}
                      </td>
                      <td className={cn(table.td, "min-w-28")}>
                        <RowStatus r={r} />
                        {/* Under 1280px there is no room for three more columns: the same facts in one line. */}
                        {r.inAt || r.outAt ? (
                          <span className="block type-caption text-muted-foreground type-num xl:hidden">
                            {[r.inAt ? `In ${instantClock(r.inAt)}` : null, r.outAt ? `Out ${instantClock(r.outAt)}` : null, duration(r.minutes)].filter(Boolean).join(", ")}
                          </span>
                        ) : null}
                      </td>
                      <td className={cn(table.td, table.num, "hidden xl:table-cell")}>{instantClock(r.inAt)}</td>
                      <td className={cn(table.td, table.num, "hidden xl:table-cell")}>{instantClock(r.outAt)}</td>
                      <td className={cn(table.td, table.num, "hidden xl:table-cell")}>{duration(r.minutes)}</td>
                      {canWrite ? (
                        <td className={cn(table.td, "text-right")}>
                          <span className="inline-flex items-center justify-end gap-1">
                            {presentButton(r)}
                            {tools && d.tracking?.ready ? <OnTimeQuick r={r} sessionId={sessionId} api={tools} onLive={setLive} /> : null}
                            <button type="button" className={btn.ghost} aria-label={`More for ${r.name ?? "student"}`} aria-expanded={markingId === r.userId} onClick={() => setMarking(markingId === r.userId ? null : { id: r.userId, byKey: false })}>
                              <MoreHorizontal aria-hidden />
                            </button>
                          </span>
                        </td>
                      ) : null}
                    </tr>
                    {markingId === r.userId ? (
                      <tr>
                        <td colSpan={7} className="border-b border-[var(--ds-hairline)] py-3">
                          {form(r)}
                        </td>
                      </tr>
                    ) : null}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
            <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)] md:hidden">
              {rows.map((r) => (
                <li key={r.userId} className="flex min-w-0 flex-col gap-2 py-3">
                  <div className="flex min-w-0 items-start justify-between gap-3">
                    {pickable ? <Pick big label={`Pick ${r.name ?? "student"}`} checked={picked.has(r.userId)} onChange={() => togglePick(r.userId)} /> : null}
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="type-body font-semibold [overflow-wrap:anywhere]"><PersonPhoto id={r.userId} name={r.name} onlyPhoto className="mr-2 size-8 align-middle" />{r.name ?? "Student"}</span>
                      <span className="type-small text-muted-foreground type-num">
                        {[r.roll, r.inAt ? `in ${instantClock(r.inAt)}` : null, r.outAt ? `out ${instantClock(r.outAt)}` : null].filter(Boolean).join(", ")}
                      </span>
                    </span>
                    <RowStatus r={r} />
                    {canWrite && markingId !== r.userId ? (
                      <button type="button" className={cn(btn.ghost, "-my-3 -mr-3 -ml-2")} aria-label={`More for ${r.name ?? "student"}`} onClick={() => setMarking({ id: r.userId, byKey: false })}>
                        <MoreHorizontal aria-hidden />
                      </button>
                    ) : null}
                  </div>
                  {r.note ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{r.note}</p> : null}
                  {canWrite ? (
                    markingId === r.userId ? (
                      form(r)
                    ) : (
                      // Under the name, like every line of the row. Nothing to press: no line.
                      <span className={cn("flex flex-wrap gap-2 empty:hidden", pickable && "min-[360px]:ml-11")}>
                        {presentButton(r)}
                        {tools && d.tracking?.ready ? <OnTimeQuick r={r} sessionId={sessionId} api={tools} onLive={setLive} /> : null}
                      </span>
                    )
                  ) : null}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <Empty>
            {find.narrowed ? "No student matches. " : "No one here."}
            {find.narrowed ? (
              <button type="button" onClick={find.clear} className="font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:underline">
                Show everyone
              </button>
            ) : null}
          </Empty>
        )}
      </section>
      {pickable && tools ? <BulkBar d={d} sessionId={sessionId} picked={[...picked]} api={tools} onDone={setLive} /> : null}
      {notify ? <RemindSheet open={messaging} onOpenChange={setMessaging} who={phase === "over" ? "were not marked in for this session" : "are not marked in for this session"} audience={missing.map((r) => ({ id: r.userId, name: r.name, detail: r.roll }))} defaultTitle={draft.title} defaultText={draft.text} notify={notify} /> : null}
    </div>
  );
}

/** A tick box with a full-size touch area around it (44px on touch widths) that takes no extra room in the row. */
function Pick({ label, checked, onChange, big = false }: { label: string; checked: boolean; onChange: () => void; big?: boolean }) {
  return (
    <label className="-my-2.5 -ml-3 grid size-11 shrink-0 cursor-pointer place-items-center lg:pointer-fine:m-0 lg:pointer-fine:inline-grid lg:pointer-fine:size-6">
      <input type="checkbox" aria-label={label} checked={checked} onChange={onChange} className={big ? "size-5" : "size-4"} />
    </label>
  );
}

/**
 * "Count as on time" on a late row, "Undo" on one counted on time: one tap,
 * Super Admin only (the caller shows it only with write tools, after the
 * database step). The real check-in time is kept and still shown.
 */
export function OnTimeQuick({ r, sessionId, api, onLive }: { r: ClinicAttendanceRow; sessionId: string; api: ToolsApi; onLive: (l: ClinicLiveAttendance) => void }) {
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const lock = React.useRef(false);
  if (!r.inAt || !(r.late || r.onTime)) return null;
  const undo = Boolean(r.onTime);
  const press = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setErr(null);
    const x = await api.bulk(sessionId, { userIds: [r.userId], action: undo ? "late_rule" : "on_time" }).catch(() => ({ ok: false as const, error: "Could not reach the server." }));
    lock.current = false;
    setBusy(false);
    if (!x.ok) return setErr(x.error);
    onLive(x.data.live);
  };
  return (
    <>
      <button type="button" disabled={busy} aria-busy={busy} onClick={() => void press()} className={undo ? btn.ghost : btn.quiet}>
        {busy ? (undo ? "Undoing" : "Saving") : undo ? "Undo" : "Count as on time"}
      </button>
      {err ? (
        <span role="alert" className="type-caption text-status-alert-fg">
          {err}
        </span>
      ) : null}
    </>
  );
}

function RowStatus({ r }: { r: ClinicAttendanceRow }) {
  const inNow = r.inAt && !r.outAt && r.status === "in";
  const text = r.status === "on_leave" ? (r.missedOpd ? "On leave (missed OPD day)" : "On leave") : inNow ? (r.late ? "In, late" : "In") : r.mark === "left_early" ? "Left early (approved)" : r.status === "upcoming" ? "Not in" : STATUS_LABEL[r.status];
  const tone = r.status === "on_leave" ? STATUS_TONE.on_leave : inNow ? (r.late ? "warn" : "info") : r.mark === "left_early" ? "ok" : STATUS_TONE[r.status];
  return (
    <span className="flex flex-col items-end gap-0.5 md:items-start">
      <Status tone={tone}>{text}</Status>
      {r.inAt && r.how ? <span className="type-caption text-muted-foreground">{r.how === "typed" ? "Typed the code" : "Scanned"}</span> : null}
      {r.manual ? <span className="type-caption text-muted-foreground">By hand</span> : null}
      {(r.backs ?? []).map((b) => (
        <span key={b.left} className="type-caption text-muted-foreground">
          Pressed Leave at {instantClock(b.left)}, came back at {instantClock(b.back)}
        </span>
      ))}
      {r.online ? <span className="type-caption text-muted-foreground">Online</span> : r.onlineHeld ? <span className="type-caption text-muted-foreground">Online, counted after the class</span> : null}
      {r.onTime ? <span className="type-caption text-muted-foreground">On time, set by {r.onTimeBy ?? "admin"}.{r.inAt ? ` In ${instantClock(r.inAt)}` : ""}</span> : null}
      {r.earlyLeaveAt && r.mark !== "left_early" ? <span className="type-caption text-muted-foreground">Leaving early, approved</span> : null}
    </span>
  );
}

function MarkForm({ r, date, withTime, withOnTime, focusFirst = false, onSave, onClose }: { r: ClinicAttendanceRow; date: string; withTime: boolean; withOnTime: boolean; /** Opened with Enter from the finder: put the keyboard on Check in (or the note, when already in). */ focusFirst?: boolean; onSave: (body: ClinicManualMarkBody & { onTime?: boolean }) => Promise<Res<unknown>>; onClose?: () => void }) {
  const box = React.useRef<HTMLDivElement>(null);
  const isIn = Boolean(r.inAt);
  React.useEffect(() => {
    const el = box.current;
    // Two copies exist (table and phone list); only the one on screen takes the keyboard.
    if (!focusFirst || !el || !el.getClientRects().length) return;
    el.querySelector<HTMLElement>(isIn ? "input" : "[data-check-in]")?.focus();
    // Once, when the form opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [note, setNote] = React.useState("");
  const [time, setTime] = React.useState("");
  const [onTime, setOnTime] = React.useState(Boolean(r.onTime));
  const { busy, press } = usePress();
  const [err, setErr] = React.useState<string | null>(null);
  const go = (direction: ClinicManualMarkBody["direction"]) =>
    press(direction, async () => {
      setErr(null);
      const at = time ? clinicMoment(date, time) : undefined;
      const x = await onSave({ userId: r.userId, direction, note: note.trim() || undefined, ...(at && direction !== "clear" ? { at } : {}), ...(withOnTime && direction === "in" ? { onTime } : {}) }).catch(() => ({ ok: false as const, error: "Could not reach the server." }));
      if (!x.ok) setErr(x.error);
    });
  const label = (key: string, idle: string) => (busy === key ? "Saving..." : idle);
  return (
    <div
      ref={box}
      role="group"
      aria-label={`Mark ${r.name ?? "this student"}`}
      className="flex min-w-0 flex-col gap-2 md:flex-row md:flex-wrap md:items-center"
      onKeyDown={(e) => {
        if (e.key === "Escape" && onClose && busy === null) {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <input aria-label={`Note for ${r.name ?? "this student"}`} placeholder="Note (phone dead)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={140} className={cn(control, "md:w-72")} />
      {withTime ? (
        <label className="flex items-center gap-2 type-small">
          Time
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Time (leave empty for now)" className={cn(control, "w-32")} />
        </label>
      ) : null}
      {withOnTime ? (
        <label className="flex min-h-11 items-center gap-2 type-small">
          <input type="checkbox" checked={onTime} onChange={(e) => setOnTime(e.target.checked)} className="size-4" />
          Count as on time
        </label>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button type="button" data-check-in disabled={busy !== null} onClick={() => go("in")} className={btn.ink}>
          {label("in", "Check in")}
        </button>
        <button type="button" disabled={busy !== null || !r.inAt} onClick={() => go("out")} className={btn.quiet}>
          {label("out", "Check out")}
        </button>
        <button type="button" disabled={busy !== null || !r.inAt} onClick={() => go("clear")} className={btn.danger}>
          {label("clear", "Clear")}
        </button>
      </div>
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
    </div>
  );
}
