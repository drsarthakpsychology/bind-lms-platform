"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, Ellipsis, MessageSquare, Play, QrCode, RotateCcw, Square, SquareCheck, MoreHorizontal } from "lucide-react";

import { dayLong } from "@/components/clinic/format";
import type { Res } from "@/components/clinic/result";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import type { ClinicAttendanceCsv, ClinicBulkMarkBody, ClinicBulkMarkResult, ClinicCheckOutAllBody, ClinicLiveAttendance, ClinicOnTimeAllBody, ClinicTracking, ClinicTrackingBody } from "@/lib/clinic/types";
import { checkOutTargets, fullTargets } from "@/lib/clinic/tracking-view";
import { localDate } from "@/lib/clinic/time";
import { cn } from "@/lib/utils";
import { Status, btn, control } from "../../_v2/kit";

/**
 * The admin's attendance controls on a session: Start / Stop tracking, mark
 * everyone on time, marks for the students picked, and the CSV. Each button
 * shows it is working at once and ignores a second tap while it works.
 */

export type ToolsApi = {
  track: (sessionId: string, body: ClinicTrackingBody) => Promise<Res<ClinicLiveAttendance>>;
  bulk: (sessionId: string, body: ClinicBulkMarkBody) => Promise<Res<ClinicBulkMarkResult>>;
  onTimeAll: (sessionId: string, body: ClinicOnTimeAllBody) => Promise<Res<ClinicBulkMarkResult>>;
  csv: (sessionId: string) => Promise<Res<ClinicAttendanceCsv>>;
  checkOutAll?: (sessionId: string, body: ClinicCheckOutAllBody) => Promise<Res<ClinicBulkMarkResult>>;
  full?: (sessionId: string, body: ClinicOnTimeAllBody) => Promise<Res<ClinicBulkMarkResult>>;
};

const FAIL = { ok: false as const, error: "Could not reach the server. Try again." };

/** One press at a time: `busy` is the key of the press that is working. */
export function usePress() {
  const [busy, setBusy] = React.useState<string | null>(null);
  const lock = React.useRef(false);
  const press = React.useCallback(async <T,>(key: string, fn: () => Promise<T>): Promise<T | null> => {
    if (lock.current) return null;
    lock.current = true;
    setBusy(key);
    try {
      return await fn();
    } finally {
      lock.current = false;
      setBusy(null);
    }
  }, []);
  return { busy, press };
}

/** "2026-11-16" + "08:50" in clinic time to an ISO moment. */
export function clinicMoment(date: string, hhmm: string): string | undefined {
  if (!/^\d{2}:\d{2}$/.test(hhmm)) return undefined;
  return new Date(`${date}T${hhmm}:00+05:30`).toISOString();
}

/** The time now, to the minute (enough to word a choice: before, during or after the session). */
export function useNowMinute(): number {
  const [nowMs, setNowMs] = React.useState(() => Date.now());
  React.useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(t);
  }, []);
  return nowMs;
}

export type SessionPhase = "before" | "running" | "over";
/** Has the session started, is it on, or is it over? Ended by hand counts as over; Start pressed early counts as running. */
export function sessionPhase(d: Pick<ClinicLiveAttendance, "session" | "tracking">, nowMs: number): SessionPhase {
  const t = d.tracking;
  if (t?.state === "ended" || t?.state === "closed") return "over";
  const startsAt = Date.parse(clinicMoment(d.session.date, d.session.start) ?? "");
  const endsAt = Date.parse(clinicMoment(d.session.date, d.session.end) ?? "");
  if (nowMs >= endsAt) return "over";
  if (t?.startedAt || Number.isNaN(startsAt) || nowMs >= startsAt) return "running";
  return "before";
}

const TONE: Record<ClinicTracking["state"], "ok" | "warn" | "info" | "quiet"> = { legacy: "quiet", not_started: "warn", tracking: "ok", stopped: "info", ended: "quiet", closed: "quiet", cancelled: "quiet" };

/** The question End session asks first. */
export const END_ASK = "End this session? Everyone still signed in is signed out now and students can no longer scan.";

/** The session's tracking state with Start, Stop, Start again, End session, Reopen and Show code. */
export function TrackingBar({ d, sessionId, canWrite, codeHref, api, onLive }: { d: ClinicLiveAttendance; sessionId: string; canWrite: boolean; codeHref: string; api: ToolsApi; onLive: (l: ClinicLiveAttendance) => void }) {
  const t = d.tracking;
  const { busy, press } = usePress();
  const [err, setErr] = React.useState<string | null>(null);
  const [askEnd, setAskEnd] = React.useState(false);
  const [now] = React.useState(() => Date.now());
  if (!t || d.session.status === "cancelled") return null;
  const go = (action: ClinicTrackingBody["action"]) =>
    press(action, async () => {
      setErr(null);
      const r = await api.track(sessionId, { action }).catch(() => FAIL);
      if (r.ok) {
        setAskEnd(false);
        onLive(r.data);
      } else setErr(r.error);
    });
  // A class on a later day: the button stands where it will be, and the line says when it works.
  const coming = d.session.date > localDate(now) && t.state !== "ended";
  const showCode = coming ? (
    <button type="button" className={btn.quiet} disabled>
      <QrCode aria-hidden /> Show code
    </button>
  ) : d.open && t.state !== "ended" && d.session.kind !== "opd_morning" && d.session.kind !== "opd_evening" ? (
    <Link href={codeHref} className={btn.primary}>
      <QrCode aria-hidden /> Show code
    </Link>
  ) : null;
  return (
    <section aria-label="Attendance tracking" className="flex min-w-0 flex-col gap-3 rounded-[10px] border border-[var(--ds-card-line)] p-4 md:flex-row md:items-center md:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <Status tone={TONE[t.state]}>{t.line}</Status>
        {!t.ready ? <span className="type-small text-muted-foreground">Start tracking is not ready yet. It turns on once the database update is run.</span> : null}
        {coming ? <span className="type-body">The QR opens on {dayLong(d.session.date)}. On that day press Start tracking here, then Show code.</span> : null}
        {!coming && t.ready && t.state === "not_started" ? <span className="type-small text-muted-foreground">Students cannot scan until you press Start.</span> : null}
        {t.onTimeUntil && (t.state === "tracking" || t.state === "stopped") ? <span className="type-small text-muted-foreground type-num">On time until {clock(t.onTimeUntil)}</span> : null}
        {t.state === "ended" ? <span className="type-small text-muted-foreground">Students can no longer scan.{canWrite && t.canReopen ? " Reopen to take scans again today." : ""}</span> : null}
        {askEnd ? (
          <div role="alert" className="flex min-w-0 flex-col gap-2 pt-1">
            <p className="type-small font-semibold">{END_ASK}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btn.ink} disabled={busy !== null} aria-busy={busy === "end"} onClick={() => go("end")}>
                {busy === "end" ? "Ending..." : "End session"}
              </button>
              <button type="button" className={btn.ghost} disabled={busy !== null} onClick={() => setAskEnd(false)}>
                Keep it going
              </button>
            </div>
          </div>
        ) : null}
        {err ? (
          <p role="alert" className="type-small text-status-alert-fg">
            {err}
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        {canWrite && t.canStart ? (
          <button type="button" className={btn.primary} disabled={busy !== null} aria-busy={busy === "start"} onClick={() => go("start")}>
            <Play aria-hidden /> {busy === "start" ? "Starting..." : "Start tracking"}
          </button>
        ) : null}
        {showCode}
        {canWrite && t.state === "tracking" ? (
          <button type="button" className={btn.quiet} disabled={busy !== null} aria-busy={busy === "stop"} onClick={() => go("stop")}>
            <Square aria-hidden /> {busy === "stop" ? "Stopping..." : "Stop check-in"}
          </button>
        ) : null}
        {canWrite && t.state === "stopped" ? (
          <button type="button" className={btn.quiet} disabled={busy !== null} aria-busy={busy === "resume"} onClick={() => go("resume")}>
            <Play aria-hidden /> {busy === "resume" ? "Starting..." : "Start check-in again"}
          </button>
        ) : null}
        {canWrite && t.canEnd && !askEnd ? (
          <button type="button" className={btn.quiet} disabled={busy !== null} onClick={() => setAskEnd(true)}>
            <SquareCheck aria-hidden /> End session
          </button>
        ) : null}
        {canWrite && t.canReopen ? (
          <button type="button" className={btn.quiet} disabled={busy !== null} aria-busy={busy === "reopen"} onClick={() => go("reopen")}>
            <RotateCcw aria-hidden /> {busy === "reopen" ? "Reopening..." : "Reopen"}
          </button>
        ) : null}
      </div>
    </section>
  );
}

/** "8:40 am" in clinic time. */
export function clock(iso: string): string {
  const d = new Date(Date.parse(iso) + 330 * 60_000);
  const h = d.getUTCHours();
  return `${h % 12 === 0 ? 12 : h % 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h >= 12 ? "pm" : "am"}`;
}

/** Mark everyone on time: who checked in, or everyone expected. */
export function OnTimeAll({ d, sessionId, api, onLive }: { d: ClinicLiveAttendance; sessionId: string; api: ToolsApi; onLive: (l: ClinicLiveAttendance) => void }) {
  const [open, setOpen] = React.useState(false);
  const { busy, press } = usePress();
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  if (!d.tracking?.ready || d.session.status === "cancelled") return null;
  const came = d.rows.filter((r) => r.inAt).length;
  const go = (scope: ClinicOnTimeAllBody["scope"]) =>
    press(scope, async () => {
      setMsg(null);
      const r = await api.onTimeAll(sessionId, { scope }).catch(() => FAIL);
      if (!r.ok) return setMsg({ ok: false, text: r.error });
      onLive(r.data.live);
      setOpen(false);
      setMsg({ ok: true, text: r.data.changed ? `Done. ${r.data.changed} marked on time.` : "Everyone was already on time." });
    });
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <button type="button" className={cn(btn.quiet, "self-start")} aria-expanded={open} onClick={() => setOpen(!open)}>
        Mark everyone on time
      </button>
      {open ? (
        <div className="flex min-w-0 flex-col gap-2 rounded-[10px] border border-[var(--ds-card-line)] p-3">
          <button type="button" className={cn(btn.ink, "justify-start")} disabled={busy !== null} aria-busy={busy === "checked_in"} onClick={() => go("checked_in")}>
            {busy === "checked_in" ? "Saving..." : `Everyone who checked in (${came})`}
          </button>
          <button type="button" className={cn(btn.quiet, "justify-start")} disabled={busy !== null} aria-busy={busy === "expected"} onClick={() => go("expected")}>
            {busy === "expected" ? "Saving..." : `Everyone expected (${d.counts.expected}), present from the start`}
          </button>
          <span className="type-small text-muted-foreground">Your name and the time are saved on each student. Undo with Use late rule or Clear.</span>
        </div>
      ) : null}
      {msg ? (
        <p role={msg.ok ? "status" : "alert"} className={cn("type-small", msg.ok ? "text-muted-foreground" : "text-status-alert-fg")}>
          {msg.text}
        </p>
      ) : null}
    </div>
  );
}

/** Actions for the students picked: in or out at a time, on time, late rule, clear. */
export function BulkBar({ d, sessionId, picked, api, onDone }: { d: ClinicLiveAttendance; sessionId: string; picked: string[]; api: ToolsApi; onDone: (l: ClinicLiveAttendance) => void }) {
  const { busy, press } = usePress();
  const [time, setTime] = React.useState("");
  const [onTime, setOnTime] = React.useState(false);
  const [sureClear, setSureClear] = React.useState(false);
  const [more, setMore] = React.useState(false);
  const [undo, setUndo] = React.useState<{ made: string[]; outs: string[] } | null>(null);
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  const ready = Boolean(d.tracking?.ready);
  if (!picked.length) return null;
  const many = `${picked.length} ${picked.length === 1 ? "student" : "students"}`;
  const go = (action: ClinicBulkMarkBody["action"]) =>
    press(action, async () => {
      setMsg(null);
      const at = time ? clinicMoment(d.session.date, time) : undefined;
      const body: ClinicBulkMarkBody = { userIds: picked, action, ...(at && (action === "in" || action === "out") ? { at } : {}), ...(ready && action === "in" ? { onTime } : {}) };
      const r = await api.bulk(sessionId, body).catch(() => FAIL);
      if (!r.ok) return setMsg({ ok: false, text: r.error });
      onDone(r.data.live);
      setSureClear(false);
      setMsg({ ok: true, text: `Done for ${r.data.changed}.${r.data.skipped ? ` ${r.data.skipped} left as they were.` : ""}` });
    });
  /** Check-in and check-out get the session's times where they are missing. Undo takes away only what this press added. */
  const present = () =>
    press("present", async () => {
      setMsg(null);
      setUndo(null);
      const onlyOut = d.rows.filter((r) => picked.includes(r.userId) && r.inAt && !r.outAt).map((r) => r.userId);
      const r = await api.bulk(sessionId, { userIds: picked, action: "present" }).catch(() => FAIL);
      if (!r.ok) return setMsg({ ok: false, text: r.error });
      onDone(r.data.live);
      setMsg({ ok: true, text: `Marked present: ${r.data.changed}.${r.data.skipped ? ` ${r.data.skipped} already were.` : ""}` });
      if (r.data.changed) setUndo({ made: r.data.made ?? [], outs: onlyOut });
    });
  const takeBack = () =>
    press("undo", async () => {
      if (!undo) return;
      for (const [ids, action] of [[undo.made, "clear"], [undo.outs, "clear_out"]] as const) {
        if (!ids.length) continue;
        const r = await api.bulk(sessionId, { userIds: [...ids], action }).catch(() => FAIL);
        if (!r.ok) return setMsg({ ok: false, text: r.error });
        onDone(r.data.live);
      }
      setUndo(null);
      setMsg({ ok: true, text: "Undone." });
    });
  const label = (key: string, idle: string) => (busy === key ? "Saving..." : idle);
  return (
    <div role="region" aria-label="Mark the students picked" className="sticky bottom-[calc(var(--nav-h,0px)+0.75rem)] z-20 flex min-w-0 flex-col gap-2 rounded-[10px] border-[1.5px] border-foreground bg-background p-3 md:flex-row md:flex-wrap md:items-center">
      <div className="flex min-w-0 items-center gap-2">
        <span className="mr-auto type-small font-semibold type-num md:mr-2">{picked.length} picked</span>
        <button type="button" disabled={busy !== null} onClick={present} className={btn.primary}>
          {label("present", "Mark present")}
        </button>
        <button type="button" aria-expanded={more} aria-label="More ways to mark" onClick={() => setMore((m) => !m)} className={btn.ghost}>
          <MoreHorizontal aria-hidden />
        </button>
      </div>
      {more ? (
      <>
      <label className="flex items-center gap-2 type-small">
        Time
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Time (leave empty for now)" className={cn(control, "w-32")} />
      </label>
      {ready ? (
        <label className="flex min-h-11 items-center gap-2 type-small">
          <input type="checkbox" checked={onTime} onChange={(e) => setOnTime(e.target.checked)} className="size-4" />
          Count as on time
        </label>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy !== null} onClick={() => go("in")} className={btn.quiet}>
          {label("in", "Check in")}
        </button>
        <button type="button" disabled={busy !== null} onClick={() => go("out")} className={btn.quiet}>
          {label("out", "Check out")}
        </button>
        <button type="button" disabled={busy !== null} onClick={() => go("clear_out")} className={btn.quiet}>
          {label("clear_out", "Remove check-out")}
        </button>
        {ready ? (
          <>
            <button type="button" disabled={busy !== null} onClick={() => go("on_time")} className={btn.quiet}>
              {label("on_time", "On time")}
            </button>
            <button type="button" disabled={busy !== null} onClick={() => go("late_rule")} className={btn.quiet}>
              {label("late_rule", "Use late rule")}
            </button>
          </>
        ) : null}
        {sureClear ? (
          <>
            <button type="button" disabled={busy !== null} onClick={() => go("clear")} className={btn.danger}>
              {label("clear", `Yes, clear ${many}`)}
            </button>
            <button type="button" disabled={busy !== null} onClick={() => setSureClear(false)} className={btn.ghost}>
              Keep
            </button>
          </>
        ) : (
          <button type="button" disabled={busy !== null} onClick={() => setSureClear(true)} className={btn.danger}>
            Clear
          </button>
        )}
      </div>
      {sureClear ? <p className="type-small text-status-alert-fg">This removes the check-in and check-out of {many}.</p> : null}
      </>
      ) : null}
      {msg ? (
        <p role={msg.ok ? "status" : "alert"} className={cn("flex items-center gap-2 type-small", msg.ok ? "text-muted-foreground" : "text-status-alert-fg")}>
          {msg.text}
          {msg.ok && undo ? (
            <button type="button" disabled={busy !== null} onClick={takeBack} className={btn.ghost}>
              {label("undo", "Undo")}
            </button>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}

/** Download this session's list as a spreadsheet file. */
export function CsvButton({ sessionId, api }: { sessionId: string; api: Pick<ToolsApi, "csv"> }) {
  const { busy, press } = usePress();
  const [err, setErr] = React.useState<string | null>(null);
  const go = () =>
    press("csv", async () => {
      setErr(null);
      const r = await api.csv(sessionId).catch(() => FAIL);
      if (!r.ok) return setErr(r.error);
      const url = URL.createObjectURL(new Blob([r.data.csv], { type: "text/csv;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = r.data.filename;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  return (
    <span className="flex flex-col gap-1">
      <button type="button" className={btn.quiet} disabled={busy !== null} aria-busy={busy === "csv"} onClick={go}>
        <Download aria-hidden /> {busy ? "Preparing..." : "Download CSV"}
      </button>
      {err ? (
        <span role="alert" className="type-small text-status-alert-fg">
          {err}
        </span>
      ) : null}
    </span>
  );
}

/** Start tracking from a list (Clinic today): presses once, then reloads the page. */
export function StartButton({ sessionId, track }: { sessionId: string; track: ToolsApi["track"] }) {
  const router = useRouter();
  const { busy, press } = usePress();
  const [err, setErr] = React.useState<string | null>(null);
  const go = () =>
    press("start", async () => {
      setErr(null);
      const r = await track(sessionId, { action: "start" }).catch(() => FAIL);
      if (r.ok) router.refresh();
      else setErr(r.error);
    });
  return (
    <span className="flex flex-col gap-1">
      <button type="button" className={btn.primary} disabled={busy !== null} aria-busy={busy !== null} onClick={go}>
        <Play aria-hidden /> {busy ? "Starting..." : "Start tracking"}
      </button>
      {err ? (
        <span role="alert" className="type-small text-status-alert-fg">
          {err}
        </span>
      ) : null}
    </span>
  );
}

const students = (n: number) => `${n} ${n === 1 ? "student" : "students"}`;

/**
 * The two end-of-session presses: Check everyone out, and Give full
 * attendance. Each asks first, naming how many students.
 */
export function EndOfSession({ d, sessionId, api, onLive }: { d: ClinicLiveAttendance; sessionId: string; api: ToolsApi; onLive: (l: ClinicLiveAttendance) => void }) {
  const { busy, press } = usePress();
  const [ask, setAsk] = React.useState<"out" | "checked_in" | "expected" | null>(null);
  const [time, setTime] = React.useState("");
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  // The time now, to the minute: enough to word the choice (before, during or after the session).
  const [nowMs, setNowMs] = React.useState(() => Date.now());
  React.useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(t);
  }, []);
  if (!api.checkOutAll || !api.full || d.session.status === "cancelled") return null;
  const out = d.endCounts?.checkOut ?? checkOutTargets(d.rows).length;
  const came = d.endCounts?.checkedIn ?? fullTargets(d.rows, "checked_in").length;
  const all = d.endCounts?.expected ?? fullTargets(d.rows, "expected").length;
  // Before the start, no full attendance; while it runs, check-outs wait for the end.
  const startsAt = Date.parse(clinicMoment(d.session.date, d.session.start) ?? "");
  const endsAt = Date.parse(clinicMoment(d.session.date, d.session.end) ?? "");
  const notYet = nowMs < startsAt;
  const running = !notYet && nowMs < endsAt;
  const done = (r: Res<ClinicBulkMarkResult>) => {
    if (!r.ok) return setMsg({ ok: false, text: r.error });
    onLive(r.data.live);
    setAsk(null);
    setTime("");
    const extra = `${r.data.outLater ? " Check-outs are left for the end of the session." : ""}${r.data.onTimeSaved === false ? " Times filled. On time starts once the database update is run." : ""}`;
    setMsg({ ok: true, text: `Done for ${students(r.data.changed)}.${r.data.skipped ? ` ${r.data.skipped} left as they were.` : ""}${extra}` });
  };
  const go = () =>
    press(ask ?? "x", async () => {
      setMsg(null);
      if (ask === "out") {
        const at = time ? clinicMoment(d.session.date, time) : undefined;
        done(await api.checkOutAll!(sessionId, at ? { at } : {}).catch(() => FAIL));
      } else if (ask) {
        done(await api.full!(sessionId, { scope: ask }).catch(() => FAIL));
      }
    });
  const n = ask === "out" ? out : ask === "checked_in" ? came : all;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn.quiet} disabled={busy !== null || !out} aria-expanded={ask === "out"} onClick={() => setAsk(ask === "out" ? null : "out")}>
          Check everyone out ({out})
        </button>
        <button type="button" className={btn.quiet} disabled={busy !== null || notYet} title={notYet ? "Once the session has started" : undefined} aria-expanded={ask === "checked_in" || ask === "expected"} onClick={() => setAsk(ask && ask !== "out" ? null : "checked_in")}>
          Give full attendance
        </button>
      </div>
      {ask ? (
        <div role="group" aria-label="Confirm" className="flex min-w-0 flex-col gap-2 rounded-[10px] border border-[var(--ds-card-line)] p-3">
          {ask === "out" ? (
            <label className="flex items-center gap-2 type-small">
              Check-out time
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Check-out time (leave empty for the planned end, or now if it is still on)" className={cn(control, "w-32")} />
            </label>
          ) : (
            <div role="radiogroup" aria-label="Who" className="flex flex-wrap gap-2">
              <button type="button" role="radio" aria-checked={ask === "checked_in"} className={cn(btn.ghost, ask === "checked_in" && "bg-[var(--ds-tint)] text-foreground")} onClick={() => setAsk("checked_in")}>
                Everyone who checked in ({came})
              </button>
              <button type="button" role="radio" aria-checked={ask === "expected"} className={cn(btn.ghost, ask === "expected" && "bg-[var(--ds-tint)] text-foreground")} onClick={() => setAsk("expected")}>
                Everyone expected ({all})
              </button>
            </div>
          )}
          <p className="type-small text-muted-foreground">
            {ask === "out"
              ? `${students(n)} get a check-out${time ? ` at ${time}` : " at the planned end (or now, if the session is still on)"}.`
              : running
                ? `${students(n)} get a check-in at ${d.session.start} where missing, counted on time. Check-outs are left for the end of the session. Students on leave are left as they are.`
                : `${students(n)} get a check-in at ${d.session.start} and a check-out at ${d.session.end} where missing, counted on time. Students on leave are left as they are.`}
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btn.ink} disabled={busy !== null || !n} aria-busy={busy !== null} onClick={go}>
              {busy !== null ? "Saving..." : ask === "out" ? `Check out ${students(n)}` : `Give full attendance to ${students(n)}`}
            </button>
            <button type="button" className={btn.ghost} disabled={busy !== null} onClick={() => setAsk(null)}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}
      {msg ? (
        <p role={msg.ok ? "status" : "alert"} className={cn("type-small", msg.ok ? "text-muted-foreground" : "text-status-alert-fg")}>
          {msg.text}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Everything that acts on the whole session, behind one "More" button so the
 * list starts right under the finder: mark everyone on time, check everyone
 * out, give full attendance, message the missing, download the list. Each
 * tool is the same part as before (same questions, same counts), only housed
 * in a sheet. A view-only admin has just the download, so they get that
 * button and no menu.
 */
export function SessionTools({ d, sessionId, canWrite, api, onLive, missing = 0, onMessage }: { d: ClinicLiveAttendance; sessionId: string; canWrite: boolean; api: ToolsApi; onLive: (l: ClinicLiveAttendance) => void; /** How many are not marked in; with `onMessage`, offers to message them. */ missing?: number; onMessage?: () => void }) {
  const [open, setOpen] = React.useState(false);
  if (!canWrite) return <CsvButton sessionId={sessionId} api={api} />;
  const part = "flex min-w-0 flex-col gap-2 border-t border-[var(--ds-hairline)] py-4 first:border-t-0 first:pt-0";
  const live = d.session.status !== "cancelled";
  return (
    <>
      <button type="button" className={btn.quiet} aria-haspopup="dialog" aria-expanded={open} aria-label="More for this session" onClick={() => setOpen(true)}>
        <Ellipsis aria-hidden /> More
      </button>
      <MobileBottomSheet open={open} onOpenChange={setOpen} title="More for this session" className="mx-auto max-w-xl">
        <div className="flex min-w-0 flex-col">
          {live && d.tracking?.ready ? (
            <div className={part}>
              <OnTimeAll d={d} sessionId={sessionId} api={api} onLive={onLive} />
            </div>
          ) : null}
          {live && api.checkOutAll && api.full ? (
            <div className={part}>
              <EndOfSession d={d} sessionId={sessionId} api={api} onLive={onLive} />
            </div>
          ) : null}
          {live && onMessage ? (
            <div className={part}>
              <button
                type="button"
                className={cn(btn.quiet, "self-start")}
                disabled={!missing}
                onClick={() => {
                  setOpen(false);
                  onMessage();
                }}
              >
                <MessageSquare aria-hidden /> Message the missing ({missing})
              </button>
              <span className="type-small text-muted-foreground">You read and change the message before it goes.</span>
            </div>
          ) : null}
          <div className={part}>
            <CsvButton sessionId={sessionId} api={api} />
          </div>
        </div>
      </MobileBottomSheet>
    </>
  );
}
