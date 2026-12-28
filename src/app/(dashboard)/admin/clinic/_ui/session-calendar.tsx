"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { KIND_LABEL, dayLong, dayShort, timeRange } from "@/components/clinic/format";
import type { Res } from "@/components/clinic/result";
import type { ClinicSeriesResult } from "@/lib/app-api/contract";
import { addMonths, checkEdit, dayA11y, draftOf, editPatch, editedLine, keyMove, monthGrid, monthLabel, monthOf, summarise, undoPatch, type EditDraft, type EditPatch } from "@/lib/clinic/calendar";
import { noticeLine } from "./session-words";
import type { ClinicSessionSaved } from "@/lib/app-api/contract";
import type { ClinicCohortRef, ClinicKind, ClinicSession, ClinicSessionPatch } from "@/lib/clinic/types";
import { cohortWords } from "@/lib/clinic/calendar";
import { CLINIC_KINDS } from "@/lib/clinic/types";
import { cn } from "@/lib/utils";
import { Field, btn, control } from "../../_v2/kit";

/**
 * The quick-access session calendar on the admin Clinic page: a month (or one
 * week) with today ringed and each day's sessions dotted; a click (or the
 * arrow keys, Home, End, Page Up and Page Down) opens a day. Under it, every
 * session of the day can be edited in place, cancelled or put back on, each
 * saved at once with Undo. Times are India time.
 */

export type SeriesFn = (id: string, patch: ClinicSessionPatch) => Promise<Res<ClinicSeriesResult>>;
export type PatchFn = (id: string, patch: ClinicSessionPatch) => Promise<Res<ClinicSessionSaved>>;
const unreachable = { ok: false as const, error: "Could not reach the server. Check the internet and try again." };
const WEEK_HEAD = [
  ["Mon", "Monday"],
  ["Tue", "Tuesday"],
  ["Wed", "Wednesday"],
  ["Thu", "Thursday"],
  ["Fri", "Friday"],
  ["Sat", "Saturday"],
  ["Sun", "Sunday"],
] as const;

/* ------------------------------------------------------------ undo */

type UndoItem = { id: number; text: string; undo?: () => Promise<Res<unknown>>; goTo?: { href: string; label: string } };
type UndoApi = { show: (item: Omit<UndoItem, "id">) => void };
const UndoCtx = React.createContext<UndoApi | null>(null);

/**
 * Keeps the last change's line and its Undo above the day, so Undo is still
 * there after the page refreshes or the session moves to another day.
 */
export function UndoProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [item, setItem] = React.useState<UndoItem | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const seq = React.useRef(0);
  const api = React.useMemo<UndoApi>(() => ({ show: (x) => { setErr(null); setItem({ ...x, id: ++seq.current }); } }), []);
  const undo = async () => {
    if (!item?.undo || busy) return;
    setBusy(true);
    const r = await item.undo().catch(() => unreachable);
    setBusy(false);
    if (!r.ok) return setErr(`${r.error} The change is still saved.`);
    setItem({ id: ++seq.current, text: "Undone. It is back as it was." });
    router.refresh();
  };
  return (
    <UndoCtx.Provider value={api}>
      <div role="status" aria-live="polite" className="min-w-0 empty:hidden">
        {item ? (
          <div key={item.id} className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-md border border-[var(--ds-card-line)] bg-[var(--ds-tint)] px-3 py-2">
            <span className="min-w-0 flex-1 type-small font-semibold [overflow-wrap:anywhere]">{item.text}</span>
            {item.goTo ? (
              <Link href={item.goTo.href} className={btn.ghost}>
                {item.goTo.label}
              </Link>
            ) : null}
            {item.undo ? (
              <button type="button" className={btn.quiet} disabled={busy} aria-busy={busy} onClick={() => void undo()}>
                {busy ? "Undoing" : "Undo"}
              </button>
            ) : null}
            <button type="button" className={btn.ghost} aria-label="Close this message" onClick={() => setItem(null)}>
              Close
            </button>
            {err ? (
              <span role="alert" className="basis-full type-small text-status-alert-fg">
                {err}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
      {children}
    </UndoCtx.Provider>
  );
}

function useUndo(): UndoApi {
  return React.useContext(UndoCtx) ?? { show: () => undefined };
}

/* ------------------------------------------------------------ calendar */

type Props = {
  /** The month shown, "2026-12". */
  month: string;
  /** The day open under the calendar. */
  date: string;
  /** Today in India. */
  today: string;
  /** Every session in the month's whole weeks (null: the month could not be read, the dots are `days` only). */
  sessions: ClinicSession[] | null;
  /** Days with sessions that are on (the overview's dots), used when `sessions` is null. */
  days: readonly string[];
  /** The page address without date and month, ending in "?" or "&". */
  base: string;
  view: "month" | "week";
  /** Cohort names, said on a session that is for more than one. */
  cohorts?: ClinicCohortRef[];
};

const dayHref = (base: string, d: string, view: Props["view"]) => `${base}date=${d}${view === "week" ? "&view=week" : ""}`;

/** Month or week, today ringed, the open day marked, each day's sessions dotted. */
export function SessionCalendar({ month, date, today, sessions, days, base, view, cohorts = [] }: Props) {
  const router = useRouter();
  const grid = monthGrid(month);
  const byDay = React.useMemo(() => summarise(sessions ?? []), [sessions]);
  const onDays = React.useMemo(() => new Set(days), [days]);
  const focusDay = grid.weeks.flat().includes(date) && monthOf(date) === month ? date : `${month}-01`;
  const refs = React.useRef(new Map<string, HTMLAnchorElement>());
  const go = (d: string, focus = true) => {
    const el = refs.current.get(d);
    if (el && monthOf(d) === month) {
      if (focus) el.focus();
      return;
    }
    router.push(dayHref(base, d, view));
  };
  const onKey = (e: React.KeyboardEvent, d: string) => {
    const to = keyMove(d, e.key);
    if (!to) return;
    e.preventDefault();
    go(to);
  };
  const weekOf = grid.weeks.find((w) => w.includes(date)) ?? monthGrid(monthOf(date)).weeks.find((w) => w.includes(date)) ?? grid.weeks[0]!;
  const monthHref = (m: string) => `${base}month=${m}&date=${date}${view === "week" ? "&view=week" : ""}`;
  return (
    <section aria-label="Session calendar" className="flex min-w-0 flex-col gap-3">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <h2 className="mr-auto type-h3 type-num" id="cal-title">
          {view === "week" ? `Week of ${dayShort(weekOf[0]!)}` : monthLabel(month)}
        </h2>
        {view === "month" ? (
          <>
            <Link href={monthHref(addMonths(month, -1))} className={btn.ghost} aria-label={`Previous month, ${monthLabel(addMonths(month, -1))}`}>
              <ChevronLeft aria-hidden />
            </Link>
            <Link href={monthHref(addMonths(month, 1))} className={btn.ghost} aria-label={`Next month, ${monthLabel(addMonths(month, 1))}`}>
              <ChevronRight aria-hidden />
            </Link>
          </>
        ) : (
          <>
            <Link href={dayHref(base, addDaysIso(weekOf[0]!, -7), view)} className={btn.ghost} aria-label="Previous week">
              <ChevronLeft aria-hidden />
            </Link>
            <Link href={dayHref(base, addDaysIso(weekOf[0]!, 7), view)} className={btn.ghost} aria-label="Next week">
              <ChevronRight aria-hidden />
            </Link>
          </>
        )}
        {date !== today || monthOf(today) !== month ? (
          <Link href={dayHref(base, today, view)} className={btn.quiet}>
            Today
          </Link>
        ) : null}
        <nav aria-label="Calendar view" className="flex gap-1">
          <Link href={`${base}date=${date}`} aria-current={view === "month" ? "page" : undefined} className={cn(btn.ghost, view === "month" && "bg-[var(--ds-tint)] text-foreground")}>
            Month
          </Link>
          <Link href={`${base}date=${date}&view=week`} aria-current={view === "week" ? "page" : undefined} className={cn(btn.ghost, view === "week" && "bg-[var(--ds-tint)] text-foreground")}>
            Week
          </Link>
        </nav>
      </div>

      {view === "month" ? (
        <table aria-labelledby="cal-title" className="w-full min-w-0 table-fixed border-collapse">
          <thead>
            <tr>
              {WEEK_HEAD.map(([s, l]) => (
                <th key={s} scope="col" className="pb-1 text-center type-caption font-semibold text-muted-foreground">
                  <abbr title={l} className="no-underline">
                    {s}
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.weeks.map((w) => (
              <tr key={w[0]}>
                {w.map((d) => {
                  const sum = byDay.get(d);
                  const on = sum ? sum.on : onDays.has(d) ? 1 : 0;
                  const off = sum?.cancelled ?? 0;
                  const outside = monthOf(d) !== month;
                  const isToday = d === today;
                  const open = d === date;
                  return (
                    <td key={d} className="p-0.5 align-top">
                      <Link
                        ref={(el) => {
                          if (el) refs.current.set(d, el);
                          else refs.current.delete(d);
                        }}
                        href={dayHref(base, d, view)}
                        tabIndex={d === focusDay ? 0 : -1}
                        onKeyDown={(e) => onKey(e, d)}
                        aria-label={dayA11y(d, today, sum ?? (on ? { on, cancelled: 0, online: 0 } : undefined))}
                        aria-current={open ? "date" : undefined}
                        data-testid={`cal-${d}`}
                        className={cn(
                          "flex min-h-11 w-full flex-col items-center justify-start gap-1 rounded-md px-0.5 py-1.5 outline-none transition-colors duration-[var(--ds-state)] hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring md:min-h-16",
                          outside && "text-muted-foreground",
                          open && "bg-[var(--ds-tint)] ring-2 ring-[var(--link)]",
                        )}
                      >
                        <span className={cn("grid size-7 place-items-center rounded-full type-small type-num", isToday && "bg-foreground font-bold text-background", open && !isToday && "font-bold text-[var(--link)]")}>{Number(d.slice(8, 10))}</span>
                        <Dots on={on} off={off} />
                      </Link>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <ol aria-labelledby="cal-title" className="flex min-w-0 flex-col border-t border-[var(--ds-hairline)]">
          {weekOf.map((d) => {
            const sum = byDay.get(d);
            return (
              <li key={d} className={cn("flex min-w-0 flex-col gap-1 border-b border-[var(--ds-hairline)] py-2 sm:flex-row sm:gap-4", d === date && "bg-[var(--ds-tint)]")}>
                <Link href={dayHref(base, d, view)} aria-current={d === date ? "date" : undefined} aria-label={dayA11y(d, today, sum)} className={cn("inline-flex min-h-11 shrink-0 items-center gap-2 px-2 type-small font-semibold type-num sm:w-40", d === today && "text-[var(--link)]")}>
                  {d === today ? `Today, ${dayShort(d)}` : dayShort(d)}
                </Link>
                {sum?.sessions.length ? (
                  <ul className="flex min-w-0 flex-col gap-1 px-2">
                    {sum.sessions.map((s) => {
                      const full = (sessions ?? []).find((x) => x.id === s.id);
                      return (
                        <li key={s.id} className="type-small [overflow-wrap:anywhere]">
                          <Link href={`/admin/clinic/session/${s.id}${/[?&](cohort=[^&]+)/.exec(base)?.[1] ? `?${/[?&](cohort=[^&]+)/.exec(base)![1]}` : ""}`} className={cn("inline-flex min-h-11 items-center hover:underline lg:pointer-fine:min-h-0", s.status === "cancelled" && "text-muted-foreground line-through")}>
                            <span className="type-num">{timeRange(s.start, s.end)}</span>, {full?.title || KIND_LABEL[s.kind as ClinicKind]}
                          </Link>
                          <span className="text-muted-foreground">{full ? `, ${whereWord(full)}${cohortWords(full, cohorts)}` : ""}{s.status === "cancelled" ? ", cancelled" : ""}</span>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <span className="px-2 type-small text-muted-foreground sm:self-center">No sessions</span>
                )}
              </li>
            );
          })}
        </ol>
      )}
      <p className="type-caption text-muted-foreground">
        <span aria-hidden className="mr-1 inline-block size-2 rounded-full bg-[var(--link)]" /> session{" "}
        <span aria-hidden className="mx-1 ml-3 inline-block size-2 rounded-full border border-muted-foreground" /> cancelled. Times are India time.
      </p>
    </section>
  );
}

const addDaysIso = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
/** ", Cohort 1 and Cohort 2" when a session is for more than one cohort. */
export const whereWord = (s: ClinicSession) => (s.kind === "online_class" || (s.onlineLink && !s.place) ? "Online" : s.place || "In person");

/** Up to three dots (filled: on; ring: cancelled), then a count. */
function Dots({ on, off }: { on: number; off: number }) {
  if (!on && !off) return <span aria-hidden className="h-2" />;
  const filled = Math.min(on, 3);
  const rings = Math.min(off, 3 - filled);
  return (
    <span aria-hidden className="flex h-2 items-center gap-0.5">
      {Array.from({ length: filled }, (_, i) => (
        <span key={`o${i}`} className="size-1.5 rounded-full bg-[var(--link)]" />
      ))}
      {Array.from({ length: rings }, (_, i) => (
        <span key={`c${i}`} className="size-1.5 rounded-full border border-muted-foreground" />
      ))}
      {on + off > 3 ? <span className="hidden type-caption type-num text-muted-foreground md:inline">+{on + off - 3}</span> : null}
    </span>
  );
}

/* ------------------------------------------------------------ edit */

/** Edit button plus Cancel or Put back on, for one session in the day list. */
export function SessionQuickEdit({ s, cohorts, patch, series, dayBase }: { s: ClinicSession; cohorts: ClinicCohortRef[]; patch: PatchFn; /** "This and all coming ones" of a weekly session. */ series?: SeriesFn; /** The page address ending in "date=". */ dayBase: string }) {
  const router = useRouter();
  const undo = useUndo();
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const title = s.title || KIND_LABEL[s.kind];
  const off = s.status === "cancelled";
  const flip = async () => {
    if (busy) return;
    setBusy(true);
    setErr(null);
    const to = off ? "scheduled" : "cancelled";
    const r = await patch(s.id, { status: to, notify: true }).catch(() => unreachable);
    setBusy(false);
    if (!r.ok) return setErr(r.error);
    undo.show({ text: off ? `${title} is back on.${noticeLine(r.data.told)}` : `${title} is cancelled.${noticeLine(r.data.told)}`, undo: () => patch(s.id, { status: off ? "cancelled" : "scheduled", notify: true }) });
    router.refresh();
  };
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn.quiet} aria-expanded={open} aria-controls={`edit-${s.id}`} onClick={() => setOpen((x) => !x)}>
          {open ? "Close edit" : "Edit"}
        </button>
        <button type="button" className={off ? btn.quiet : btn.ghost} disabled={busy} aria-busy={busy} onClick={() => void flip()}>
          {busy ? "Saving" : off ? "Put back on" : "Cancel session"}
        </button>
      </div>
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
      {open ? <SessionEditor id={`edit-${s.id}`} s={s} cohorts={cohorts} patch={patch} series={series} dayBase={dayBase} onDone={() => setOpen(false)} /> : null}
    </div>
  );
}

/** What really happened to a weekly session. `opened`: the day he changed it from; one that is over stays as it was. */
export function seriesLine(r: Pick<ClinicSeriesResult, "from" | "changed" | "told" | "session">, opened: string, notify: boolean): string {
  const start = `Changed from ${dayShort(r.from)} on, ${r.changed} ${r.changed === 1 ? "session" : "sessions"}.`;
  const past = r.from > opened && r.session.date !== opened && new Date(`${opened}T23:59:59+05:30`).getTime() < Date.now() ? ` The one on ${dayShort(opened)} is over and stays as it was.` : "";
  return `${start}${past}${r.told ? ` ${r.told} ${r.told === 1 ? "student" : "students"} got one notice.` : notify ? " No notice went out: nothing new for students." : ""}`;
}

/**
 * Edit one session: name, date, times (India time), kind, place or online
 * link, cohorts, everyone must attend. Saves only what changed, with Undo;
 * students are told unless "Tell students" is off.
 */
export function SessionEditor({ id, s, cohorts, patch, series, dayBase, onDone }: { id?: string; s: ClinicSession; cohorts: ClinicCohortRef[]; patch: PatchFn; series?: SeriesFn; dayBase: string; onDone: () => void }) {
  const router = useRouter();
  const undo = useUndo();
  const before = { title: s.title, date: s.date, start: s.start, end: s.end, kind: s.kind, place: s.place, onlineLink: s.onlineLink, cohortIds: s.cohortIds, compulsory: s.compulsory };
  const [d, setD] = React.useState<EditDraft>(() => draftOf(before));
  const [notify, setNotify] = React.useState(true);
  const [all, setAll] = React.useState(false);
  const weekly = Boolean(series && s.slotId);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const first = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => first.current?.focus(), []);
  const set = (p: Partial<EditDraft>) => setD((x) => ({ ...x, ...p }));
  const save = async () => {
    if (busy) return;
    const bad = checkEdit(d);
    if (bad) return setErr(bad);
    const p: EditPatch = editPatch(before, d);
    if (!Object.keys(p).length) return onDone();
    setBusy(true);
    setErr(null);
    if (weekly && all) {
      const x = await series!(s.id, { ...(p as ClinicSessionPatch), notify }).catch(() => unreachable);
      setBusy(false);
      if (!x.ok) return setErr(x.error);
      undo.show({ text: seriesLine(x.data, s.date, notify), goTo: x.data.from !== s.date ? { href: `${dayBase}${x.data.from}`, label: `Open ${dayShort(x.data.from)}` } : undefined });
      onDone();
      return router.refresh();
    }
    const r = await patch(s.id, { ...(p as ClinicSessionPatch), notify }).catch(() => unreachable);
    setBusy(false);
    if (!r.ok) return setErr(r.error);
    if (p.cohortIds && [...r.data.cohortIds].sort().join() !== [...p.cohortIds].sort().join()) setErr("Saved, but this server cannot change batches yet. The batches stay as they were.");
    const moved = Boolean(p.date && p.date !== s.date);
    undo.show({
      text: `${editedLine(p, r.data)}${notify ? noticeLine(r.data.told) : ""}`,
      undo: () => patch(s.id, { ...(undoPatch(before, p) as ClinicSessionPatch), notify }),
      goTo: moved ? { href: `${dayBase}${r.data.date}`, label: `Open ${dayShort(r.data.date)}` } : undefined,
    });
    onDone();
    router.refresh();
  };
  return (
    <form
      id={id}
      aria-label={`Edit ${s.title || KIND_LABEL[s.kind]}`}
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") onDone();
      }}
      className="flex min-w-0 flex-col gap-4 border-y border-[var(--ds-hairline)] py-4"
    >
      <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Name" className="sm:col-span-2">
          <input ref={first} value={d.title} onChange={(e) => set({ title: e.target.value })} maxLength={120} className={control} />
        </Field>
        <Field label="Date">
          <input type="date" value={d.date} onChange={(e) => set({ date: e.target.value })} className={control} />
        </Field>
        <Field label="Kind">
          <select value={d.kind} onChange={(e) => set({ kind: e.target.value })} className={control}>
            {CLINIC_KINDS.map((k) => (
              <option key={k} value={k}>
                {KIND_LABEL[k]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Starts (India time)">
          <input type="time" step={300} value={d.start} onChange={(e) => set({ start: e.target.value })} className={control} />
        </Field>
        <Field label="Ends (India time)">
          <input type="time" step={300} value={d.end} onChange={(e) => set({ end: e.target.value })} className={control} />
        </Field>
        <Field label="Place (optional)" className="sm:col-span-2">
          <input value={d.place} onChange={(e) => set({ place: e.target.value })} maxLength={200} className={control} />
        </Field>
        <Field label="Online link (optional)" className="sm:col-span-2 lg:col-span-4">
          <input type="url" inputMode="url" value={d.onlineLink} onChange={(e) => set({ onlineLink: e.target.value })} placeholder="https://" className={control} />
        </Field>
      </div>
      {cohorts.length > 1 ? (
        <fieldset className="flex min-w-0 flex-col gap-1">
          <legend className="type-small font-semibold">Batches</legend>
          <div className="flex flex-wrap gap-x-4">
            {/* Ended batches only while this session still has them. */}
            {cohorts.filter((c) => !(c as { ended?: boolean }).ended || d.cohortIds.includes(c.id)).map((c) => (
              <label key={c.id} className="flex min-h-11 cursor-pointer items-center gap-2">
                <input type="checkbox" checked={d.cohortIds.includes(c.id)} onChange={(e) => set({ cohortIds: e.target.checked ? [...d.cohortIds, c.id] : d.cohortIds.filter((x) => x !== c.id) })} className="size-5 accent-[var(--link)]" />
                <span className="type-small">{c.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3">
        <input type="checkbox" checked={d.compulsory} onChange={(e) => set({ compulsory: e.target.checked })} className="size-5 accent-[var(--link)]" />
        <span className="type-small font-semibold">Everyone must attend</span>
      </label>
      {weekly ? (
        <fieldset className="flex min-w-0 flex-col gap-1">
          <legend className="type-small font-semibold">This session repeats every week. Change</legend>
          <div className="flex flex-wrap gap-x-4">
            {[false, true].map((x) => (
              <label key={String(x)} className="flex min-h-11 cursor-pointer items-center gap-2">
                <input type="radio" name={`which-${s.id}`} checked={all === x} onChange={() => setAll(x)} className="size-5 accent-[var(--link)]" />
                <span className="type-small">{x ? "This and all coming ones" : "Only this one"}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3">
        <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="size-5 accent-[var(--link)]" />
        <span className="type-small font-semibold">Tell students about this change</span>
      </label>
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} aria-busy={busy} className={btn.ink}>
          {busy ? "Saving" : "Save changes"}
        </button>
        <button type="button" onClick={onDone} className={btn.quiet}>
          Close
        </button>
      </div>
      <p className="type-caption text-muted-foreground">Was {dayLong(s.date)}, {timeRange(s.start, s.end)}.</p>
    </form>
  );
}
