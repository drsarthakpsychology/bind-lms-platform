"use client";

import type { ClinicSeriesResult } from "@/lib/app-api/contract";
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { KIND_LABEL, WEEKDAYS, dayLong, dayShort, timeRange } from "@/components/clinic/format";
import type { Res } from "@/components/clinic/result";
import type { ClinicSessionSaved } from "@/lib/app-api/contract";
import type { ClinicKind, ClinicRemoveSessionResult, ClinicSession, ClinicSessionBody, ClinicSessionPatch, ClinicSlot, ClinicStopRepeatBody, ClinicStopRepeatResult } from "@/lib/clinic/types";
import { CLINIC_KINDS } from "@/lib/clinic/types";
import { dateChips, nextSessionDraft } from "@/lib/clinic/next-session";
import { cn } from "@/lib/utils";
import { Field, btn, control } from "../../_v2/kit";
import { noticeLine, repeatTag } from "./session-words";

/**
 * Sessions are for one day picked on a calendar (website side): the day
 * control, the New session form (one date; "Repeat every week" only when
 * ticked, with a last day; asks before a clash), and the actions for a
 * mistaken session: Remove this session, Cancel, Stop repeating.
 */

export type SessionDayActions = {
  addSession: (body: ClinicSessionBody) => Promise<Res<ClinicSessionSaved>>;
  removeSession: (id: string) => Promise<Res<ClinicRemoveSessionResult>>;
  patchSession: (id: string, patch: ClinicSessionPatch) => Promise<Res<ClinicSessionSaved>>;
  /** "This and all coming ones" of a weekly session: one notice to students. */
  changeSeries?: (id: string, patch: ClinicSessionPatch) => Promise<Res<ClinicSeriesResult>>;
  stopRepeating: (slotId: string, body: ClinicStopRepeatBody) => Promise<Res<ClinicStopRepeatResult>>;
};

const unreachable: { ok: false; error: string; code?: string; reason?: string } = { ok: false, error: "Could not reach the server." };
const weekdayOf = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();
/** "28 Feb" for "2027-02-28". */
const dayMonth = (date: string) => dayShort(date).split(" ").slice(1).join(" ");

export { repeatTag };

/** "Repeats every Sunday until 28 Feb", "Stopped. Last day 6 Dec", "Repeats every Sunday, no last day". */
export function repeatLine(s: Pick<ClinicSlot, "weekday" | "validTo" | "active">, today: string): string {
  const every = `every ${WEEKDAYS[s.weekday]}`;
  if (!s.active) return "Stopped";
  if (!s.validTo) return `Repeats ${every}, no last day`;
  if (s.validTo < today) return `Stopped. Last day ${dayMonth(s.validTo)}`;
  return `Repeats ${every} until ${dayMonth(s.validTo)}`;
}

/** The confirm line for Stop repeating. */
export function stopLine(title: string, n: { removed: number; cancelled?: number; kept: number }): string {
  const go = n.removed === 0 ? "No sessions still to come are removed." : n.removed === 1 ? "1 session still to come is removed." : `${n.removed} sessions still to come are removed.`;
  const kept = n.kept ? ` ${n.kept === 1 ? "1 session with marks stays" : `${n.kept} sessions with marks stay`}.` : "";
  const off = n.cancelled ? ` ${n.cancelled === 1 ? "1 OPD session with students is" : `${n.cancelled} OPD sessions with students are`} cancelled, not removed.` : "";
  return `${title} stops repeating. ${go}${off}${kept} Past sessions and every mark stay.`;
}

/* ------------------------------------------------------------ day control */

/**
 * The day shown: a real date picker (Show), Today, and the nearest days that
 * have sessions as quick links (the calendar's dots on the website).
 */
export function DayControl({ date, today, days, base, label = "Day" }: { date: string; today: string; days: readonly string[]; /** The address the day is added to, ending in "date=" (plain text: this is drawn by server pages). */ base: string; label?: string }) {
  const router = useRouter();
  const hrefFor = (d: string) => `${base}${d}`;
  const [v, setV] = React.useState(date);
  const near = [...days].sort((a, b) => Math.abs(Date.parse(a) - Date.parse(date)) - Math.abs(Date.parse(b) - Date.parse(date))).slice(0, 7).sort();
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <form
        className="flex min-w-0 flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (/^\d{4}-\d{2}-\d{2}$/.test(v)) router.push(hrefFor(v));
        }}
      >
        <Field label={label}>
          <input type="date" value={v} onChange={(e) => setV(e.target.value)} className={control} aria-describedby="day-shown" />
        </Field>
        <button type="submit" className={btn.ink}>
          Show
        </button>
        {date !== today ? (
          <Link href={hrefFor(today)} className={btn.quiet}>
            Today
          </Link>
        ) : null}
      </form>
      <p id="day-shown" className="type-small font-semibold type-num">
        {date === today ? `Today, ${dayLong(date)}` : dayLong(date)}
      </p>
      {near.length ? (
        <nav aria-label="Days with sessions" className="flex min-w-0 flex-wrap gap-1">
          {near.map((d) => (
            <Link key={d} href={hrefFor(d)} aria-current={d === date ? "date" : undefined} className={cn(btn.ghost, "type-num", d === date && "bg-[var(--ds-tint)] text-foreground")}>
              <span aria-hidden className="mr-1 inline-block size-1.5 rounded-full bg-[var(--link)]" />
              {d === today ? "Today" : dayShort(d)}
            </Link>
          ))}
        </nav>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------ new session */

type Draft = { title: string; date: string; start: string; end: string; kind: ClinicKind; place: string; onlineLink: string; compulsory: boolean; repeat: boolean; until: string };

export function checkDraft(d: Draft): string | null {
  if (!d.title.trim()) return "Name this session.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) return "Pick the date.";
  if (!d.start || !d.end || d.end <= d.start) return "The end must be after the start.";
  if (d.repeat && !d.until) return "Pick the last day it repeats.";
  if (d.repeat && d.until < d.date) return "The last day must be on or after the date.";
  return null;
}

/** The form filled from the cohort's last session: next title, a week later, same times and place, one day. */
export function nextDraft(last: ClinicSession): Draft {
  const n = nextSessionDraft(last);
  return { ...n, kind: last.kind, place: last.place ?? "", onlineLink: last.onlineLink ?? "", compulsory: last.compulsory, until: "" };
}

/**
 * New session: ONE date (default the day shown). "Repeat every week" names the
 * weekday and needs a last day. "Add next session" opens it filled from the
 * cohort's last session (`last`); quick date chips sit under the date.
 */
export function NewSession({ cohortId, date, add, startOpen = false, today, last = null, onClose }: { cohortId: string; date: string; add: SessionDayActions["addSession"]; startOpen?: boolean; /** Today in India, for the date chips (absent: no chips). */ today?: string; /** The cohort's last session (absent: no "Add next session"). */ last?: ClinicSession | null; /** In a dialog: called on Close and after a save. */ onClose?: () => void }) {
  const router = useRouter();
  const blank = (): Draft => ({ title: "", date, start: "09:00", end: "11:00", kind: "class", place: "", onlineLink: "", compulsory: true, repeat: false, until: "" });
  const [d, setD] = React.useState<Draft | null>(startOpen ? blank() : null);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const [overlap, setOverlap] = React.useState<string | null>(null);
  const [done, setDone] = React.useState<string | null>(null);
  const lock = React.useRef(false);
  const set = (p: Partial<Draft>) => {
    setOverlap(null);
    setD((x) => (x ? { ...x, ...p } : x));
  };
  if (!d) {
    return (
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn.primary} onClick={() => { setDone(null); setD(blank()); }}>
            New session
          </button>
          {last ? (
            <button type="button" className={btn.quiet} onClick={() => { setDone(null); setD(nextDraft(last)); }} title={`Filled from ${last.title || KIND_LABEL[last.kind]}, ${dayLong(last.date)}`}>
              Add next session
            </button>
          ) : null}
        </div>
        {done ? (
          <p role="status" className="type-small font-semibold">
            {done}
          </p>
        ) : null}
      </div>
    );
  }
  const weekday = WEEKDAYS[weekdayOf(d.date || date)];
  async function save(check: boolean) {
    if (!d || lock.current) return;
    const bad = checkDraft(d);
    if (bad) return setErr(bad);
    lock.current = true;
    setErr(null);
    setBusy(true);
    const x = await add({ cohortIds: [cohortId], date: d.date, start: d.start, end: d.end, kind: d.kind, title: d.title.trim(), place: d.place.trim() || null, onlineLink: d.onlineLink.trim() || null, compulsory: d.compulsory, notify: true, ...(check ? { checkOverlap: true } : {}), ...(d.repeat ? { repeatUntil: d.until } : {}) }).catch(() => unreachable);
    lock.current = false;
    setBusy(false);
    if (!x.ok) {
      if (x.code === "conflict" && x.reason === "overlap") return setOverlap(x.error);
      return setErr(x.error);
    }
    setDone(d.repeat ? `Added every ${weekday} until ${dayMonth(d.until)}.${noticeLine(x.data.told)}` : `Added for ${dayLong(d.date)}.${noticeLine(x.data.told)}`);
    setD(null);
    onClose?.();
    setOverlap(null);
    router.refresh();
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save(true);
      }}
      aria-label="New session"
      className="flex min-w-0 flex-col gap-4 border-y border-[var(--ds-hairline)] py-4"
    >
      <p className="type-body font-semibold">New session</p>
      <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Title" className="sm:col-span-2">
          <input value={d.title} onChange={(e) => set({ title: e.target.value })} maxLength={80} placeholder="For example: DAY 3" className={control} />
        </Field>
        <Field label="Date">
          <input type="date" value={d.date} onChange={(e) => set({ date: e.target.value })} className={control} />
        </Field>
        <Field label="Kind">
          <select value={d.kind} onChange={(e) => { const kind = e.target.value as ClinicKind; set({ kind, compulsory: kind !== "opd_morning" && kind !== "opd_evening" }); }} className={control}>
            {CLINIC_KINDS.map((k) => (
              <option key={k} value={k}>
                {KIND_LABEL[k]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Starts">
          <input type="time" step={300} value={d.start} onChange={(e) => set({ start: e.target.value })} className={control} />
        </Field>
        <Field label="Ends">
          <input type="time" step={300} value={d.end} onChange={(e) => set({ end: e.target.value })} className={control} />
        </Field>
        {d.kind === "online_class" ? (
          <Field label="Online link" className="sm:col-span-2">
            <input type="url" inputMode="url" value={d.onlineLink} onChange={(e) => set({ onlineLink: e.target.value })} placeholder="https://" className={control} />
          </Field>
        ) : (
          <Field label="Place (optional)" className="sm:col-span-2">
            <input value={d.place} onChange={(e) => set({ place: e.target.value })} maxLength={120} className={control} />
          </Field>
        )}
      </div>
      {today ? (
        <div role="group" aria-label="Quick date" className="flex min-w-0 flex-wrap gap-1 -mt-2">
          {dateChips(today, last?.date).map((c) => (
            <button key={c.label} type="button" aria-pressed={d.date === c.date} onClick={() => set({ date: c.date })} className={cn(btn.ghost, "type-num", d.date === c.date && "bg-[var(--ds-tint)] text-foreground")}>
              {c.label}, {dayMonth(c.date)}
            </button>
          ))}
        </div>
      ) : null}
      {/* One day by default (DAY 1, DAY 2 ...). Weekly only when picked here. */}
      <details className="min-w-0">
        <summary className="inline-flex min-h-11 cursor-pointer items-center type-small font-semibold text-link lg:pointer-fine:min-h-0">More options</summary>
        <div className="mt-2 flex min-w-0 flex-col gap-2">
          <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3">
            <input type="checkbox" checked={d.compulsory} onChange={(e) => set({ compulsory: e.target.checked })} className="size-5 accent-[var(--link)]" />
            <span className="type-small font-semibold">Everyone must attend</span>
          </label>
          <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3">
            <input type="checkbox" checked={d.repeat} onChange={(e) => set({ repeat: e.target.checked })} className="size-5 accent-[var(--link)]" />
            <span className="type-small font-semibold">Repeat every week, every {weekday}</span>
          </label>
          {d.repeat ? (
            <Field label={`Last ${weekday}`} className="max-w-xs">
              <input type="date" value={d.until} min={d.date} onChange={(e) => set({ until: e.target.value })} className={control} />
            </Field>
          ) : null}
        </div>
      </details>
      {d.repeat ? null : <p className="type-small text-muted-foreground">Only on {d.date ? dayLong(d.date) : "the date you pick"}.</p>}
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
      {overlap ? (
        <div role="alert" className="flex min-w-0 flex-col gap-2">
          <p className="type-small font-semibold text-status-alert-fg">{overlap}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} aria-busy={busy} onClick={() => void save(false)} className={btn.ink}>
              Add anyway
            </button>
            <button type="button" onClick={() => setOverlap(null)} className={btn.quiet}>
              Change it
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} aria-busy={busy} className={btn.ink}>
            {busy ? "Saving" : d.repeat ? `Save, every ${weekday}` : "Save for this day"}
          </button>
          <button type="button" onClick={() => { setD(null); onClose?.(); }} className={btn.quiet}>
            Close
          </button>
        </div>
      )}
    </form>
  );
}

/* ------------------------------------------------------------ actions */

/** "Stop repeating" for a weekly slot on the timetable: counts first, then asks. */
export function StopRepeat({ slotId, title, stop }: { slotId: string; title: string; stop: SessionDayActions["stopRepeating"] }) {
  const router = useRouter();
  const [text, setText] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const lock = React.useRef(false);
  const go = async (dryRun: boolean) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setErr(null);
    const x = await stop(slotId, dryRun ? { dryRun: true } : {}).catch(() => unreachable);
    lock.current = false;
    setBusy(false);
    if (dryRun) return setText(x.ok ? stopLine(title, x.data) : `${title} stops repeating. Past sessions and every mark stay.`);
    if (!x.ok) return setErr(x.error);
    setText(null);
    router.refresh();
  };
  return (
    <span className="flex min-w-0 flex-col gap-2">
      {text ? (
        <span role="alertdialog" aria-label="Stop repeating" className="flex min-w-0 flex-col gap-2 border-l-2 border-status-alert-fg pl-3">
          <span className="type-small [overflow-wrap:anywhere]">{text}</span>
          <span className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} aria-busy={busy} className={btn.danger} onClick={() => void go(false)}>
              {busy ? "Working" : "Yes, stop repeating"}
            </button>
            <button type="button" className={btn.quiet} onClick={() => setText(null)}>
              Keep it
            </button>
          </span>
        </span>
      ) : (
        <button type="button" disabled={busy} aria-busy={busy} className={btn.ghost} onClick={() => void go(true)}>
          Stop repeating
        </button>
      )}
      {err ? (
        <span role="alert" className="type-small text-status-alert-fg">
          {err}
        </span>
      ) : null}
    </span>
  );
}

type Ask = { kind: "remove" | "cancel"; text: string } | { kind: "stop"; text: string } | null;

/**
 * Remove this session (when nobody has a mark; `removable` unknown: the server
 * decides and says so), else Cancel; Stop repeating for a weekly one. Each asks
 * first on the page; one press at a time.
 */
export function SessionActions({ s, removable, removeKeeps, api, hideCancel = false }: { s: ClinicSession; removable?: boolean; /** From the day view: Remove keeps it as Cancelled. Absent (timetable): unknown, the text says both. */ removeKeeps?: "open" | "repeats" | null; api: Pick<SessionDayActions, "removeSession" | "patchSession" | "stopRepeating">; /** The calendar has its own Cancel session (with Undo): only Remove and Stop repeating here. */ hideCancel?: boolean }) {
  const router = useRouter();
  const [ask, setAsk] = React.useState<Ask>(null);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const [done, setDone] = React.useState<string | null>(null);
  const lock = React.useRef(false);
  const title = s.title || KIND_LABEL[s.kind];
  const when = `${title}, ${dayShort(s.date)}, ${timeRange(s.start, s.end)}.`;
  const off = s.status === "cancelled";
  const slotId = s.slotId ?? null;
  if (off && !slotId) return null;
  const run = async (fn: () => Promise<Res<unknown>>) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setErr(null);
    const x = await fn().catch(() => unreachable);
    lock.current = false;
    setBusy(false);
    if (!x.ok) return setErr(x.error);
    const r = x.data as Partial<ClinicRemoveSessionResult> | null;
    if (ask?.kind === "remove" && r && r.removed === false) setDone(r.keptBecause === "open" ? "Cancelled. Students can scan for it right now, so it stays in the list as Cancelled." : "Cancelled. It stays in the list as Cancelled so it is not made again.");
    setAsk(null);
    router.refresh();
  };
  const askStop = async () => {
    if (!slotId || lock.current) return;
    lock.current = true;
    setBusy(true);
    setErr(null);
    const x = await api.stopRepeating(slotId, { dryRun: true }).catch(() => unreachable);
    lock.current = false;
    setBusy(false);
    setAsk({ kind: "stop", text: x.ok ? stopLine(title, x.data) : `${title} stops repeating. Past sessions and every mark stay.` });
  };
  const confirmLabel = ask?.kind === "remove" ? "Yes, remove it" : ask?.kind === "cancel" ? "Yes, cancel it" : "Yes, stop repeating";
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {ask ? (
        <div role="alertdialog" aria-label={confirmLabel} className="flex min-w-0 flex-col gap-2 border-l-2 border-status-alert-fg pl-3">
          <p className="type-small [overflow-wrap:anywhere]">{ask.text}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              aria-busy={busy}
              className={btn.danger}
              onClick={() => void run(() => (ask.kind === "remove" ? api.removeSession(s.id) : ask.kind === "cancel" ? api.patchSession(s.id, { status: "cancelled", notify: true }) : api.stopRepeating(slotId!, {})))}
            >
              {busy ? "Working" : confirmLabel}
            </button>
            <button type="button" className={btn.quiet} onClick={() => setAsk(null)}>
              Keep it
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {!off ? (
            removable !== false ? (
              <button type="button" className={btn.danger} onClick={() => setAsk({ kind: "remove", text: removeText(when, removeKeeps) })}>
                Remove this session
              </button>
            ) : hideCancel ? null : (
              <button type="button" className={btn.danger} onClick={() => setAsk({ kind: "cancel", text: `${when} Someone has a mark on it, so it stays on record as cancelled, with every mark kept. Students get a notice.` })}>
                Cancel
              </button>
            )
          ) : null}
          {slotId ? (
            <button type="button" disabled={busy} aria-busy={busy} className={btn.quiet} onClick={() => void askStop()}>
              Stop repeating
            </button>
          ) : null}
        </div>
      )}
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
      {done ? (
        <p role="status" className="type-small font-semibold">
          {done}
        </p>
      ) : null}
    </div>
  );
}

/** What Remove will do, said truthfully before the click. `keeps` undefined: not known on this page. */
export function removeText(when: string, keeps: "open" | "repeats" | null | undefined): string {
  if (keeps === "open") return `${when} Students can scan for it right now, so it stays in the list as Cancelled. Nothing else changes.`;
  if (keeps === "repeats") return `${when} Nobody has a mark on it. It stays in the list as Cancelled so it is not made again.`;
  if (keeps === undefined) return `${when} If nobody has a mark on it, it goes and students stop seeing it. If students can scan for it right now or its weekly timetable would make it again, it stays in the list as Cancelled instead.`;
  return `${when} Nobody has a mark on it. It goes from every list and students stop seeing it.`;
}
