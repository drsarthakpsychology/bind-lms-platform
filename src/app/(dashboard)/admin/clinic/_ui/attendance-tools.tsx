"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, Play, QrCode, Square } from "lucide-react";

import type { Res } from "@/components/clinic/result";
import type { ClinicAttendanceCsv, ClinicBulkMarkBody, ClinicBulkMarkResult, ClinicLiveAttendance, ClinicOnTimeAllBody, ClinicTracking, ClinicTrackingBody } from "@/lib/clinic/types";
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

const TONE: Record<ClinicTracking["state"], "ok" | "warn" | "info" | "quiet"> = { legacy: "quiet", not_started: "warn", tracking: "ok", stopped: "info", closed: "quiet", cancelled: "quiet" };

/** The session's tracking state with Start, Stop, Start again and Show code. */
export function TrackingBar({ d, sessionId, canWrite, codeHref, api, onLive }: { d: ClinicLiveAttendance; sessionId: string; canWrite: boolean; codeHref: string; api: ToolsApi; onLive: (l: ClinicLiveAttendance) => void }) {
  const t = d.tracking;
  const { busy, press } = usePress();
  const [err, setErr] = React.useState<string | null>(null);
  if (!t || d.session.status === "cancelled") return null;
  const go = (action: ClinicTrackingBody["action"]) =>
    press(action, async () => {
      setErr(null);
      const r = await api.track(sessionId, { action }).catch(() => FAIL);
      if (r.ok) onLive(r.data);
      else setErr(r.error);
    });
  const showCode = d.open ? (
    <Link href={codeHref} className={btn.primary}>
      <QrCode aria-hidden /> Show code
    </Link>
  ) : null;
  return (
    <section aria-label="Attendance tracking" className="flex min-w-0 flex-col gap-3 rounded-[10px] border border-[var(--ds-card-line)] p-4 md:flex-row md:items-center md:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <Status tone={TONE[t.state]}>{t.line}</Status>
        {!t.ready ? <span className="type-small text-muted-foreground">Start tracking is not ready yet. It turns on once the database update is run.</span> : null}
        {t.ready && t.state === "not_started" ? <span className="type-small text-muted-foreground">Students cannot scan until you press Start.</span> : null}
        {t.onTimeUntil && (t.state === "tracking" || t.state === "stopped") ? <span className="type-small text-muted-foreground type-num">On time until {clock(t.onTimeUntil)}</span> : null}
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
  const label = (key: string, idle: string) => (busy === key ? "Saving..." : idle);
  return (
    <div role="region" aria-label="Mark the students picked" className="sticky bottom-3 z-[3] flex min-w-0 flex-col gap-2 rounded-[10px] border-[1.5px] border-foreground bg-background p-3 md:flex-row md:flex-wrap md:items-center">
      <span className="type-small font-semibold type-num">{picked.length} picked</span>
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
        <button type="button" disabled={busy !== null} onClick={() => go("in")} className={btn.ink}>
          {label("in", "Check in")}
        </button>
        <button type="button" disabled={busy !== null} onClick={() => go("out")} className={btn.quiet}>
          {label("out", "Check out")}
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
      {msg ? (
        <p role={msg.ok ? "status" : "alert"} className={cn("type-small", msg.ok ? "text-muted-foreground" : "text-status-alert-fg")}>
          {msg.text}
        </p>
      ) : null}
    </div>
  );
}

/** Download this session's list as a spreadsheet file. */
export function CsvButton({ sessionId, api }: { sessionId: string; api: ToolsApi }) {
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
