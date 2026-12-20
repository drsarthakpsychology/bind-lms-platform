"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { chipClass, chipRow, fieldClass, labelClass, primaryButton } from "@/components/ds/parts";
import type { ClinicOpdAvailability, ClinicOpdAvailabilityBody, ClinicOpdAwayRange, ClinicOpdShift } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { WEEKDAYS_SHORT, dayShort, weekdayOf } from "./format";
import type { Res } from "./result";

/**
 * Your OPD availability: morning or evening (once, then only the admin
 * changes it; the internship length is the admin's), and the dates you cannot
 * come, tapped on a calendar of OPD dates only (Monday to Saturday). Saving
 * says what it did in one line. No dashes in any line.
 */

const SHIFTS: { id: ClinicOpdShift; label: string }[] = [
  { id: "morning", label: "Morning" },
  { id: "evening", label: "Evening" },
  { id: "both", label: "Either" },
];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** OPD dates grouped by month, each month as weeks of Monday to Saturday (null where a day has no OPD). */
export function monthsOf(dates: readonly string[]): { key: string; label: string; weeks: (string | null)[][] }[] {
  const byMonth = new Map<string, string[]>();
  for (const d of [...dates].sort()) {
    const k = d.slice(0, 7);
    byMonth.set(k, [...(byMonth.get(k) ?? []), d]);
  }
  return [...byMonth].map(([key, list]) => {
    const weeks: (string | null)[][] = [];
    let row: (string | null)[] = [null, null, null, null, null, null];
    let lastMonday: string | null = null;
    for (const d of list) {
      const wd = weekdayOf(d);
      if (wd === 0) continue;
      const monday = mondayKey(d);
      if (lastMonday !== null && monday !== lastMonday) {
        weeks.push(row);
        row = [null, null, null, null, null, null];
      }
      lastMonday = monday;
      row[wd - 1] = d;
    }
    if (row.some(Boolean)) weeks.push(row);
    return { key, label: `${MONTHS[Number(key.slice(5, 7)) - 1]} ${key.slice(0, 4)}`, weeks };
  });
}

function mondayKey(d: string): string {
  const t = Date.parse(`${d}T00:00:00Z`) - (weekdayOf(d) - 1) * 86_400_000;
  return new Date(t).toISOString().slice(0, 10);
}

export type StretchActions = {
  add: (body: { from: string; to: string; reason?: string }) => Promise<Res<{ range: ClinicOpdAwayRange | null }>>;
  remove: (rangeId: string) => Promise<Res<unknown>>;
};

export function AvailabilityForm({ a, save, onSaved, stretch }: { a: ClinicOpdAvailability; save: (body: ClinicOpdAvailabilityBody) => Promise<Res<unknown>>; onSaved?: () => void; /** A week or a month away in one go. */ stretch?: StretchActions }) {
  const router = useRouter();
  const id = React.useId();
  const [shift, setShift] = React.useState<ClinicOpdShift | null>(a.shift);
  const [away, setAway] = React.useState<Set<string>>(() => new Set(a.away));
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  const blocked = new Set(a.blocked);
  const months = React.useMemo(() => monthsOf(a.openDates), [a.openDates]);
  const detailsDone = Boolean(a.shift);
  // Tap one day, or a first and a last day for a stretch (owner, 20 Dec 2026). The stretch is saved with its own button.
  const [mode, setMode] = React.useState<"day" | "stretch">("day");
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const inStretch = React.useMemo(() => {
    const out = new Set<string>();
    for (const r of a.ranges ?? []) if (r.status === "approved" || r.status === "pending") for (const d of a.openDates) if (d >= r.from && d <= r.to) out.add(d);
    return out;
  }, [a.ranges, a.openDates]);
  const picking = (d: string) => mode === "stretch" && from !== "" && (d === from || (to !== "" && d >= from && d <= to));
  function tap(d: string) {
    if (mode === "day") return toggle(d);
    if (!from || to) {
      setFrom(d);
      setTo("");
    } else if (d < from) {
      setTo(from);
      setFrom(d);
    } else setTo(d);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const body: ClinicOpdAvailabilityBody = {};
    if (a.canEditDetails) {
      // Students answer only morning or evening; the internship length is set by the admin.
      if (!shift) return setMsg({ ok: false, text: "Choose morning or evening." });
      body.shift = shift;
    }
    if (a.canEdit) body.away = [...away].filter((d) => d >= a.editableFrom).sort();
    setBusy(true);
    setMsg(null);
    const r = await save(body);
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: r.error || "Could not save. Check your connection and try again." });
    setMsg({ ok: true, text: "Saved. You can change the dates you are away until a few days before." });
    onSaved?.();
    router.refresh();
  }

  const toggle = (d: string) =>
    setAway((s) => {
      const n = new Set(s);
      if (n.has(d)) n.delete(d);
      else n.add(d);
      return n;
    });

  return (
    <section aria-labelledby={`${id}-t`} className="flex min-w-0 flex-col gap-4">
      <h2 id={`${id}-t`} className="type-h3">
        Your OPD availability
      </h2>
      <form onSubmit={submit} className="flex min-w-0 flex-col gap-6">
        {a.canEditDetails ? (
          <>
            <fieldset className="flex min-w-0 flex-col gap-2">
              <legend className={cn(labelClass, "mb-2")}>Morning or evening?</legend>
              <div className={chipRow}>
                {SHIFTS.map((o) => (
                  <button key={o.id} type="button" aria-pressed={shift === o.id} onClick={() => setShift(o.id)} className={chipClass(shift === o.id)}>
                    {o.label}
                  </button>
                ))}
              </div>
            </fieldset>
          </>
        ) : detailsDone ? (
          <p className="type-small text-muted-foreground">
            {SHIFTS.find((s) => s.id === a.shift)?.label}. Ask the admin to change it.
          </p>
        ) : null}

        {a.locked ? <p className="type-small font-semibold">Choices are locked. Ask the admin to change.</p> : null}

        {a.canEdit && months.length ? (
          <fieldset className="flex min-w-0 flex-col gap-3">
            <legend className={cn(labelClass, "mb-1")}>Days you cannot come</legend>
            {stretch ? (
              <div className={chipRow} role="group" aria-label="How to pick">
                <button type="button" aria-pressed={mode === "day"} onClick={() => setMode("day")} className={chipClass(mode === "day")}>
                  One day at a time
                </button>
                <button type="button" aria-pressed={mode === "stretch"} onClick={() => setMode("stretch")} className={chipClass(mode === "stretch")}>
                  A stretch of days
                </button>
              </div>
            ) : null}
            <p className="type-small text-muted-foreground">{mode === "stretch" ? "Tap your first day away, then your last day." : "OPD runs Monday to Saturday. Tap any date you are away."}</p>
            {months.map((m) => (
              <div key={m.key} className="flex min-w-0 flex-col gap-1">
                <p className="type-small font-semibold">{m.label}</p>
                <div role="group" aria-label={m.label} className="grid min-w-0 grid-cols-6 gap-1">
                  {WEEKDAYS_SHORT.slice(1).map((w) => (
                    <span key={w} aria-hidden className="text-center type-caption text-muted-foreground">
                      {w}
                    </span>
                  ))}
                  {m.weeks.flat().map((d, i) =>
                    d ? (
                      <button
                        key={d}
                        type="button"
                        aria-pressed={away.has(d) || blocked.has(d) || inStretch.has(d) || picking(d)}
                        disabled={blocked.has(d) || d < a.editableFrom || (mode === "day" && inStretch.has(d))}
                        aria-label={`${dayShort(d)}${away.has(d) ? ", away" : ""}${inStretch.has(d) ? ", in a stretch away" : ""}${blocked.has(d) ? ", set by the admin" : ""}`}
                        onClick={() => tap(d)}
                        className={cn(
                          "ds-press flex min-h-11 min-w-0 items-center justify-center rounded-md border-[1.5px] type-small type-num outline-none transition-colors duration-[var(--ds-state)] focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-50",
                          away.has(d) || blocked.has(d) || inStretch.has(d) ? "border-foreground bg-foreground text-background" : picking(d) ? "border-foreground bg-primary text-primary-foreground" : "border-[var(--ds-card-line)] hover:border-foreground",
                        )}
                      >
                        {Number(d.slice(8, 10))}
                      </button>
                    ) : (
                      <span key={`gap-${m.key}-${i}`} aria-hidden />
                    ),
                  )}
                </div>
              </div>
            ))}
            <DayChips days={[...away].filter((d) => d >= a.editableFrom).sort()} onRemove={toggle} />
          </fieldset>
        ) : null}

        {a.canEdit && stretch ? <AwayStretches a={a} actions={stretch} from={from} to={to} setFrom={setFrom} setTo={setTo} /> : null}

        {msg ? (
          <p role={msg.ok ? "status" : "alert"} className={cn("type-small", msg.ok ? "text-status-success-fg" : "text-status-alert-fg")}>
            {msg.text}
          </p>
        ) : null}
        {a.canEdit || a.canEditDetails ? (
          <div>
            <button type="submit" className={primaryButton} disabled={busy}>
              {busy ? "Saving" : "Save"}
            </button>
          </div>
        ) : null}
      </form>
    </section>
  );
}

/** "Mon 4 Jan to Sun 31 Jan (28 days)" */
export function stretchText(r: { from: string; to: string; days: number }): string {
  return r.from === r.to ? dayShort(r.from) : `${dayShort(r.from)} to ${dayShort(r.to)} (${r.days} days)`;
}

const daysIn = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000) + 1;

/**
 * Away for a week or a month: a first and a last day in one go. Up to the most a student may set
 * (31 days) is used at once; longer waits for the admin. Each stretch shows as one line.
 */
/** The single days picked, as chips that each take the day back off (saved with Save). */
function DayChips({ days, onRemove }: { days: string[]; onRemove: (d: string) => void }) {
  if (!days.length) return null;
  return (
    <ul className="flex min-w-0 flex-wrap gap-2" aria-label="Days you picked">
      {days.map((d) => (
        <li key={d}>
          <button type="button" onClick={() => onRemove(d)} aria-label={`Remove ${dayShort(d)}`} className={cn(chipClass(true), "min-h-11 gap-1")}>
            {dayShort(d)} <span aria-hidden>×</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function AwayStretches({ a, actions, from, to, setFrom, setTo }: { a: ClinicOpdAvailability; actions: StretchActions; from: string; to: string; setFrom: (v: string) => void; setTo: (v: string) => void }) {
  const router = useRouter();
  const id = React.useId();
  const max = a.maxRangeDays ?? 31;
  // A server with no limit (one year): nothing waits for the admin, so the line does not say it does.
  const limited = max < 366;
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  const days = from && to && to >= from ? daysIn(from, to) : 0;

  async function add() {
    if (!from || !to) return setMsg({ ok: false, text: "Pick your first and last day away." });
    if (to < from) return setMsg({ ok: false, text: "The last day is before the first day. Swap them." });
    if (from < a.editableFrom) return setMsg({ ok: false, text: `Days before ${dayShort(a.editableFrom)} cannot be changed now. Start on that day or later, or ask the admin.` });
    if (a.ranges === undefined && days > max) return setMsg({ ok: false, text: `Pick up to ${max} days for now, or ask the admin.` });
    setBusy(true);
    setMsg(null);
    const r = await actions.add({ from, to });
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: r.error || "Could not save. Check your connection and try again." });
    const waits = r.data.range?.status === "pending";
    setMsg({ ok: true, text: waits ? `Saved. More than ${max} days needs the admin's OK. It shows below until then.` : `Saved. No OPD days from ${dayShort(from)} to ${dayShort(to)}.` });
    setFrom("");
    setTo("");
    router.refresh();
  }

  async function remove(r: ClinicOpdAwayRange) {
    setBusy(true);
    const res = await actions.remove(r.id);
    setBusy(false);
    if (!res.ok) return setMsg({ ok: false, text: res.error || "Could not remove it. Try again." });
    setMsg({ ok: true, text: "Removed." });
    router.refresh();
  }

  const ranges = (a.ranges ?? []).filter((r) => r.status !== "declined" || r.to >= a.editableFrom);
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className={cn(labelClass, "mb-1")}>Away for a week or more</legend>
      <p className="type-small text-muted-foreground">{limited ? <>Pick your first and last day away. Up to {max} days is saved at once. Longer needs the admin&apos;s OK.</> : "Tap the first and last day on the calendar above, or pick them here."}</p>
      <div className="flex min-w-0 flex-wrap items-end gap-3">
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="type-small">First day</span>
          <input id={`${id}-f`} type="date" min={a.editableFrom} value={from} onChange={(e) => setFrom(e.target.value)} className={cn(fieldClass, "w-48")} />
        </label>
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="type-small">Last day</span>
          <input id={`${id}-t`} type="date" min={from || a.editableFrom} value={to} onChange={(e) => setTo(e.target.value)} className={cn(fieldClass, "w-48")} />
        </label>
        <button type="button" className={cn(chipClass(false), "min-h-12")} disabled={busy} onClick={() => void add()}>
          {busy ? "Saving" : days ? `Save ${days} ${days === 1 ? "day" : "days"}` : "Save these days"}
        </button>
      </div>
      {msg ? (
        <p role={msg.ok ? "status" : "alert"} className={cn("type-small", msg.ok ? "text-status-success-fg" : "text-status-alert-fg")}>
          {msg.text}
        </p>
      ) : null}
      {ranges.length ? (
        <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
          {ranges.map((r) => (
            <li key={r.id} className="flex min-h-12 min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2 type-small">
              <span className="min-w-0">
                <span className="font-semibold">{stretchText(r)}</span>
                {r.status === "pending" ? <span className="block text-status-pending-fg">Waiting for the admin&apos;s OK</span> : r.status === "declined" ? <span className="block text-status-alert-fg">Not approved. Ask the admin.</span> : r.byAdmin ? <span className="block text-muted-foreground">Set by the admin</span> : null}
              </span>
              {r.status === "pending" || (r.status === "approved" && r.from >= a.editableFrom) ? (
                <button type="button" className={cn(chipClass(false), "min-w-11")} disabled={busy} onClick={() => void remove(r)}>
                  Remove
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </fieldset>
  );
}
