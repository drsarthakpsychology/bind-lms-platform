"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { chipClass, chipRow, labelClass, primaryButton } from "@/components/ds/parts";
import type { ClinicOpdAvailability, ClinicOpdAvailabilityBody, ClinicOpdAwayRange, ClinicOpdShift } from "@/lib/app-api/contract";
import { localDate } from "@/lib/clinic/time";
import { cn } from "@/lib/utils";
import { AwayCalendar, SAVE_BAR } from "./away-calendar";
import { asDays, AWAY_WORDS, daysIn, draftFrom, savePlan, type AwayDraft } from "./away-cal";
import { dayShort, weekdayOf } from "./format";
import type { Res } from "./result";

/**
 * Your OPD availability: the dates you cannot come first, then morning or
 * evening (once, then only the admin changes it; the internship length is the
 * admin's). Saving says what it did in one line. No dashes in any line.
 */

const SHIFTS: { id: ClinicOpdShift; label: string }[] = [
  { id: "morning", label: "Morning" },
  { id: "evening", label: "Evening" },
  { id: "both", label: "Either" },
];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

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
    return { key, label: `${MONTHS_LONG[Number(key.slice(5, 7)) - 1]} ${key.slice(0, 4)}`, weeks };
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

/** A saved stretch can come off while it waits, or before it reaches the notice days (the server's rule). */
const canTakeOff = (r: { status: string; from: string }, editableFrom: string) => r.status === "pending" || (r.status === "approved" && r.from >= editableFrom);

/** The calendar's starting marks: single days that can still change, and my stretches (an old declined one is left out). */
export function startDraft(a: ClinicOpdAvailability): AwayDraft {
  const ranges = (a.ranges ?? []).filter((r) => r.status !== "declined" || r.to >= a.editableFrom);
  return draftFrom(
    a.away.filter((d) => d >= a.editableFrom),
    ranges,
    (r) => canTakeOff(r, a.editableFrom),
  );
}

/**
 * Your OPD availability, in this order: the dates you cannot come (one
 * calendar for single days and stretches), morning or evening, then Save.
 * Save sends the stretches taken off, then the time and single days, then the
 * new stretches. Without stretch actions (an older server) every marked day
 * is saved as a single day.
 */
export function AvailabilityForm({ a, save, onSaved, stretch }: { a: ClinicOpdAvailability; save: (body: ClinicOpdAvailabilityBody) => Promise<Res<unknown>>; onSaved?: () => void; /** A week or a month away in one go. */ stretch?: StretchActions }) {
  const router = useRouter();
  const id = React.useId();
  const [shift, setShift] = React.useState<ClinicOpdShift | null>(a.shift);
  const [base, setBase] = React.useState<AwayDraft>(() => startDraft(a));
  const [draft, setDraft] = React.useState<AwayDraft>(base);
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  const detailsDone = Boolean(a.shift);
  const [today] = React.useState(() => localDate(Date.now()));
  const open = React.useMemo(() => a.openDates.filter((d) => d >= a.editableFrom && !a.blocked.includes(d)), [a.openDates, a.editableFrom, a.blocked]);
  const stretches = Boolean(stretch) && a.ranges !== undefined;
  const max = a.maxRangeDays ?? 31;
  const long = stretches && max < 366 && draft.spans.some((s) => !s.id && daysIn(s.from, s.to) > max);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const step = savePlan(base, draft);
    const body: ClinicOpdAvailabilityBody = {};
    if (a.canEditDetails) {
      // Students answer only morning or evening; the internship length is set by the admin.
      if (!shift) return setMsg({ ok: false, text: "Choose morning or evening." });
      body.shift = shift;
    }
    if (a.canEdit) body.away = (stretches ? step.days : asDays(draft, open)).filter((d) => d >= a.editableFrom).sort();
    setBusy(true);
    setMsg(null);
    const fail = (text: string) => {
      setBusy(false);
      setMsg({ ok: false, text: text || "Could not save. Check your connection and try again." });
      router.refresh();
    };
    // Each step that worked is kept, so trying again only sends what is left.
    let now = base;
    let cur = draft;
    if (a.canEdit && stretches && stretch) {
      for (const rid of step.remove) {
        const r = await stretch.remove(rid);
        if (!r.ok) return fail(r.error);
        now = { ...now, spans: now.spans.filter((s) => s.id !== rid) };
        setBase(now);
      }
    }
    const r = await save(body);
    if (!r.ok) return fail(r.error);
    now = { ...now, days: [...(body.away ?? now.days)] };
    setBase(now);
    let waits = false;
    if (a.canEdit && stretches && stretch) {
      for (const s of draft.spans.filter((x) => !x.id)) {
        const x = await stretch.add({ from: s.from, to: s.to });
        if (!x.ok) return fail(x.error);
        if (x.data.range?.status === "pending") waits = true;
        const savedId = x.data.range?.id ?? s.key;
        const saved = { ...s, key: `range:${savedId}`, id: savedId, status: x.data.range?.status ?? ("approved" as const) };
        now = { ...now, spans: [...now.spans, saved] };
        cur = { ...cur, spans: cur.spans.map((y) => (y.key === s.key ? saved : y)) };
        setBase(now);
        setDraft(cur);
      }
    }
    setBusy(false);
    setMsg({ ok: true, text: waits ? `Saved. More than ${max} days in a row waits for the admin's OK.` : "Saved. You can change the dates you are away until a few days before." });
    onSaved?.();
    router.refresh();
  }

  return (
    <section aria-labelledby={`${id}-t`} className="flex min-w-0 flex-col gap-4">
      <h2 id={`${id}-t`} className="type-h3">
        Your OPD availability
      </h2>
      <form onSubmit={submit} className="flex min-w-0 flex-col gap-7">
        <fieldset className="flex min-w-0 flex-col gap-2" data-testid="avail-sec-away">
          <legend className={cn(labelClass, "mb-2")}>{AWAY_WORDS.title}</legend>
          {a.locked ? <p className="type-small font-semibold">Choices are locked. Ask the admin to change.</p> : null}
          {a.canEdit ? <AwayCalendar open={open} value={draft} onChange={setDraft} today={today} label={AWAY_WORDS.title} idPrefix="avail-away" /> : !a.locked ? <p className="type-small text-muted-foreground">Dates away cannot be changed right now. Ask the admin if you need to.</p> : null}
          {long ? <p className="type-small text-muted-foreground">{`More than ${max} days in a row waits for the admin's OK.`}</p> : null}
        </fieldset>

        {a.canEditDetails ? (
          <fieldset className="flex min-w-0 flex-col gap-2" data-testid="avail-sec-time">
            <legend className={cn(labelClass, "mb-2")}>Morning or evening?</legend>
            <div className={chipRow}>
              {SHIFTS.map((o) => (
                <button key={o.id} type="button" aria-pressed={shift === o.id} onClick={() => setShift(o.id)} className={chipClass(shift === o.id)}>
                  {o.label}
                </button>
              ))}
            </div>
          </fieldset>
        ) : detailsDone ? (
          <p className="type-small text-muted-foreground" data-testid="avail-sec-time">
            {SHIFTS.find((s) => s.id === a.shift)?.label}. Ask the admin to change it.
          </p>
        ) : null}

        {a.canEdit || a.canEditDetails ? (
          <div className={SAVE_BAR} data-save-bar>
            {msg ? (
              <p role={msg.ok ? "status" : "alert"} className={cn("type-small", msg.ok ? "text-status-success-fg" : "text-status-alert-fg")}>
                {msg.text}
              </p>
            ) : null}
            <div>
              <button type="submit" className={primaryButton} disabled={busy}>
                {busy ? "Saving" : "Save"}
              </button>
            </div>
          </div>
        ) : msg ? (
          <p role={msg.ok ? "status" : "alert"} className={cn("type-small", msg.ok ? "text-status-success-fg" : "text-status-alert-fg")}>
            {msg.text}
          </p>
        ) : null}
      </form>
    </section>
  );
}

/** "Mon 4 Jan to Sun 31 Jan (28 days)" */
export function stretchText(r: { from: string; to: string; days: number }): string {
  return r.from === r.to ? dayShort(r.from) : `${dayShort(r.from)} to ${dayShort(r.to)} (${r.days} days)`;
}


