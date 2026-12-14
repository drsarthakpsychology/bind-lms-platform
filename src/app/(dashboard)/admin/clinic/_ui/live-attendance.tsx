"use client";

import * as React from "react";

import { STATUS_LABEL, STATUS_TONE, duration, instantClock } from "@/components/clinic/format";
import type { Res } from "@/components/clinic/result";
import type { ClinicAttendanceRow, ClinicLiveAttendance, ClinicManualMarkBody } from "@/lib/clinic/types";
import { cn } from "@/lib/utils";
import { Block, Empty, Figures, Notice, Status, btn, control, table } from "../../_v2/kit";
import { BulkBar, CsvButton, EndOfSession, OnTimeAll, TrackingBar, clinicMoment, usePress, type ToolsApi } from "./attendance-tools";

/**
 * One session's attendance as it happens: who is in, who left, who is late,
 * who is missing, and marking someone by hand with a note. Refreshes every
 * 5 seconds while the session is open.
 */

type Filter = "all" | "missing" | "in" | "late" | "out";

export function filterRows(rows: ClinicAttendanceRow[], f: Filter): ClinicAttendanceRow[] {
  if (f === "all") return rows;
  if (f === "missing") return rows.filter((r) => !r.inAt && r.status !== "on_leave" && r.status !== "not_required" && r.status !== "cancelled");
  if (f === "in") return rows.filter((r) => r.inAt && !r.outAt);
  if (f === "out") return rows.filter((r) => r.outAt);
  return rows.filter((r) => r.late);
}

/** Missing first, then in, then out, each by name. The one who needs a look is at the top. */
export function sortRows(rows: ClinicAttendanceRow[]): ClinicAttendanceRow[] {
  const rank = (r: ClinicAttendanceRow) => (r.status === "absent" || (!r.inAt && r.status === "upcoming") ? 0 : r.inAt && !r.outAt ? 1 : r.outAt ? 2 : 3);
  return [...rows].sort((a, b) => rank(a) - rank(b) || (a.name ?? "").localeCompare(b.name ?? ""));
}

export function LiveAttendance({
  first,
  sessionId,
  load,
  mark,
  canWrite,
  tools,
  codeHref,
}: {
  first: Res<ClinicLiveAttendance>;
  sessionId: string;
  load: (sessionId: string) => Promise<Res<ClinicLiveAttendance>>;
  mark: (sessionId: string, body: ClinicManualMarkBody) => Promise<Res<ClinicLiveAttendance>>;
  canWrite: boolean;
  /** Start tracking, on time, marks for many, CSV (absent: the old screen). */
  tools?: ToolsApi;
  codeHref?: string;
}) {
  const [res, setRes] = React.useState(first);
  const [picked, setPicked] = React.useState<Set<string>>(new Set());
  const setLive = React.useCallback((l: ClinicLiveAttendance) => setRes({ ok: true, data: l }), []);
  const pickable = Boolean(canWrite && tools);
  const [filter, setFilter] = React.useState<Filter>("all");
  const [q, setQ] = React.useState("");
  const [marking, setMarking] = React.useState<string | null>(null);
  const open = res.ok && res.data.open;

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
  }, [open, sessionId, load]);

  if (!res.ok) return <Notice tone="alert">{res.error}</Notice>;
  const d = res.data;
  const needle = q.trim().toLowerCase();
  const rows = sortRows(filterRows(d.rows, filter)).filter((r) => !needle || (r.name ?? "").toLowerCase().includes(needle) || (r.roll ?? "").toLowerCase().includes(needle));
  const FILTERS: { id: Filter; label: string; n: number }[] = [
    { id: "all", label: "Everyone", n: d.rows.length },
    { id: "missing", label: "Missing", n: d.counts.missing },
    { id: "in", label: "In now", n: d.rows.filter((r) => r.inAt && !r.outAt).length },
    { id: "late", label: "Late", n: d.counts.late },
    { id: "out", label: "Left", n: d.counts.out },
  ];

  const allPicked = rows.length > 0 && rows.every((r) => picked.has(r.userId));
  const togglePick = (id: string) => setPicked((p) => {
    const n = new Set(p);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    return n;
  });
  const pickAll = () => setPicked(allPicked ? new Set() : new Set(rows.map((r) => r.userId)));
  const saveOne = async (body: ClinicManualMarkBody & { onTime?: boolean }) => {
    // With the new tools: through the marks-for-many door (one student), which knows "count as on time".
    if (tools && body.direction !== "clear" && (body.onTime !== undefined || body.at)) {
      const x = await tools.bulk(sessionId, { userIds: [body.userId], action: body.direction, at: body.at, note: body.note, ...(body.onTime !== undefined ? { onTime: body.onTime } : {}) });
      if (!x.ok) return x;
      if (!x.data.changed) return { ok: false as const, error: body.direction === "out" ? "Out must be after in." : "In must be before out." };
      setRes({ ok: true, data: x.data.live });
      setMarking(null);
      return x;
    }
    const { onTime: _ignored, ...plain } = body;
    void _ignored;
    const x = await mark(sessionId, plain);
    if (x.ok) {
      setRes(x);
      setMarking(null);
    }
    return x;
  };

  return (
    <div className="flex min-w-0 flex-col gap-6">
      {tools ? <TrackingBar d={d} sessionId={sessionId} canWrite={canWrite} codeHref={codeHref ?? `/admin/clinic/session/${sessionId}/code`} api={tools} onLive={setLive} /> : null}
      <Figures
        items={[
          { value: `${d.counts.in} of ${d.counts.expected}`, label: "In" },
          { value: d.counts.missing, label: "Missing" },
          { value: d.counts.late, label: d.tracking?.startedAt ? `Late (${d.lateMinutes} min after Start)` : `Late (after ${d.lateMinutes} min)` },
          { value: d.counts.out, label: "Left" },
          { value: d.counts.onLeave, label: "On leave" },
        ]}
      />

      {tools ? (
        <div className="flex min-w-0 flex-col gap-3 md:flex-row md:items-start md:justify-between">
          {canWrite ? (
            <div className="flex min-w-0 flex-col gap-3">
              <OnTimeAll d={d} sessionId={sessionId} api={tools} onLive={setLive} />
              <EndOfSession d={d} sessionId={sessionId} api={tools} onLive={setLive} />
            </div>
          ) : (
            <span />
          )}
          <CsvButton sessionId={sessionId} api={tools} />
        </div>
      ) : null}

      <Block title="Students" count={rows.length}>
        <div className="flex min-w-0 flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div role="group" aria-label="Show" className="flex min-w-0 flex-wrap gap-1">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={cn(btn.ghost, filter === f.id && "bg-[var(--ds-tint)] text-foreground")}
              >
                {f.label} <span className="type-caption type-num text-muted-foreground">{f.n}</span>
              </button>
            ))}
          </div>
          <input aria-label="Find a student" placeholder="Find a student" value={q} onChange={(e) => setQ(e.target.value)} className={cn(control, "md:w-64")} />
        </div>

        {rows.length ? (
          <>
            <table className={cn(table.root, "hidden md:table")}>
              <thead>
                <tr>
                  {pickable ? (
                    <th className={cn(table.th, "w-10")}>
                      <input type="checkbox" aria-label="Pick everyone shown" checked={allPicked} onChange={pickAll} className="size-4" />
                    </th>
                  ) : null}
                  <th className={table.th}>Student</th>
                  <th className={table.th}>Status</th>
                  <th className={cn(table.th, "text-right")}>In</th>
                  <th className={cn(table.th, "text-right")}>Out</th>
                  <th className={cn(table.th, "text-right")}>Time</th>
                  {canWrite ? <th className={cn(table.th, "text-right")}><span className="sr-only">Mark</span></th> : null}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <React.Fragment key={r.userId}>
                    <tr className={table.tr}>
                      {pickable ? (
                        <td className={table.td}>
                          <input type="checkbox" aria-label={`Pick ${r.name ?? "student"}`} checked={picked.has(r.userId)} onChange={() => togglePick(r.userId)} className="size-4" />
                        </td>
                      ) : null}
                      <td className={table.td}>
                        <span className="font-semibold [overflow-wrap:anywhere]">{r.name ?? "Student"}</span>
                        {r.roll ? <span className="ml-2 text-muted-foreground">{r.roll}</span> : null}
                        {r.note ? <span className="block text-muted-foreground [overflow-wrap:anywhere]">{r.note}</span> : null}
                      </td>
                      <td className={table.td}>
                        <RowStatus r={r} />
                      </td>
                      <td className={cn(table.td, table.num)}>{instantClock(r.inAt)}</td>
                      <td className={cn(table.td, table.num)}>{instantClock(r.outAt)}</td>
                      <td className={cn(table.td, table.num)}>{duration(r.minutes)}</td>
                      {canWrite ? (
                        <td className={cn(table.td, "text-right")}>
                          <span className="inline-flex flex-wrap justify-end gap-1">
                            {tools && d.tracking?.ready ? <OnTimeQuick r={r} sessionId={sessionId} api={tools} onLive={setLive} /> : null}
                            <button type="button" className={btn.ghost} aria-expanded={marking === r.userId} onClick={() => setMarking(marking === r.userId ? null : r.userId)}>
                              Mark
                            </button>
                          </span>
                        </td>
                      ) : null}
                    </tr>
                    {marking === r.userId ? (
                      <tr>
                        <td colSpan={7} className="border-b border-[var(--ds-hairline)] py-3">
                          <MarkForm r={r} date={d.session.date} withOnTime={Boolean(tools && d.tracking?.ready)} withTime={Boolean(tools)} onSave={saveOne} />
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
                    {pickable ? <input type="checkbox" aria-label={`Pick ${r.name ?? "student"}`} checked={picked.has(r.userId)} onChange={() => togglePick(r.userId)} className="mt-1 size-5 shrink-0" /> : null}
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="type-body font-semibold [overflow-wrap:anywhere]">{r.name ?? "Student"}</span>
                      <span className="type-small text-muted-foreground type-num">
                        {[r.roll, r.inAt ? `in ${instantClock(r.inAt)}` : null, r.outAt ? `out ${instantClock(r.outAt)}` : null].filter(Boolean).join(", ")}
                      </span>
                    </span>
                    <RowStatus r={r} />
                  </div>
                  {r.note ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{r.note}</p> : null}
                  {canWrite ? (
                    marking === r.userId ? (
                      <MarkForm r={r} date={d.session.date} withOnTime={Boolean(tools && d.tracking?.ready)} withTime={Boolean(tools)} onSave={saveOne} />
                    ) : (
                      <span className="flex flex-wrap gap-2">
                        {tools && d.tracking?.ready ? <OnTimeQuick r={r} sessionId={sessionId} api={tools} onLive={setLive} /> : null}
                        <button type="button" className={btn.quiet} onClick={() => setMarking(r.userId)}>
                          Mark by hand
                        </button>
                      </span>
                    )
                  ) : null}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <Empty>No one here.</Empty>
        )}
        {pickable ? (
          <div className="flex flex-wrap items-center gap-2 md:hidden">
            <button type="button" className={btn.ghost} onClick={pickAll}>
              {allPicked ? "Pick none" : "Pick everyone shown"}
            </button>
          </div>
        ) : null}
      </Block>
      {pickable && tools ? <BulkBar d={d} sessionId={sessionId} picked={[...picked]} api={tools} onDone={setLive} /> : null}
    </div>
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
      {r.manual ? <span className="type-caption text-muted-foreground">By hand</span> : null}
      {r.onTime ? <span className="type-caption text-muted-foreground">On time, set by {r.onTimeBy ?? "admin"}.{r.inAt ? ` In ${instantClock(r.inAt)}` : ""}</span> : null}
      {r.earlyLeaveAt && r.mark !== "left_early" ? <span className="type-caption text-muted-foreground">Leaving early, approved</span> : null}
    </span>
  );
}

function MarkForm({ r, date, withTime, withOnTime, onSave }: { r: ClinicAttendanceRow; date: string; withTime: boolean; withOnTime: boolean; onSave: (body: ClinicManualMarkBody & { onTime?: boolean }) => Promise<Res<unknown>> }) {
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
    <div className="flex min-w-0 flex-col gap-2 md:flex-row md:flex-wrap md:items-center">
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
        <button type="button" disabled={busy !== null} onClick={() => go("in")} className={btn.ink}>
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
