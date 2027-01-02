"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { quietButton } from "@/components/ds/parts";
import type { ClinicDay } from "@/lib/app-api/contract";
import { isOpdKind } from "@/lib/clinic/scannable";
import { cn } from "@/lib/utils";
import { dayLong, timeRange } from "./format";
import { DayBlock } from "./sessions";

/**
 * My month, the app's Clinic calendar on the website: a blue day is my OPD
 * day, a pale one has a class. A tap on a day shows that day under the month.
 * The page arrives with the first two weeks; the rest of a month comes in one
 * answer when it is on screen, and stays while the page is open.
 */

export type MonthOpd = { date: string; start: string | null; end: string | null };
type Load = (month: string) => Promise<{ ok: true; data: ClinicDay[] } | { ok: false; error: string }>;

const HEAD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const pad = (n: number) => String(n).padStart(2, "0");

/** "2026-12" and n months on. */
export function monthPlus(month: string, n: number): string {
  const [y, m] = month.split("-").map(Number) as [number, number];
  const i = y * 12 + (m - 1) + n;
  return `${Math.floor(i / 12)}-${pad((i % 12) + 1)}`;
}

/** The days of a month in weeks from Monday; null before the first and after the last. */
export function monthGrid(month: string): (string | null)[][] {
  const [y, m] = month.split("-").map(Number) as [number, number];
  const before = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const n = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (string | null)[] = [...Array.from({ length: before }, () => null), ...Array.from({ length: n }, (_, i) => `${month}-${pad(i + 1)}`)];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

const title = (month: string) => new Date(`${month}-15T12:00:00Z`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });

export function MonthView({ first, opd, today, day: asked, load }: { first: ClinicDay[]; opd: MonthOpd[]; today: string; /** Open on this day (an old schedule link). */ day?: string; load: Load }) {
  const [day, setDay] = React.useState(asked ?? today);
  const [month, setMonth] = React.useState((asked ?? today).slice(0, 7));
  const [months, setMonths] = React.useState<Record<string, { from: ClinicDay[]; days: ClinicDay[] }>>({});
  const [err, setErr] = React.useState<string | null>(null);
  const [again, setAgain] = React.useState(0);
  const has = Boolean(months[month]);
  // The page loaded afresh (something changed): this month is asked for again, and the old one stays in view until it comes.
  const current = months[month]?.from === first;
  React.useEffect(() => {
    if (current) return;
    let live = true;
    void load(month)
      .catch(() => ({ ok: false as const, error: "Could not reach the server." }))
      .then((r) => {
        if (!live) return;
        setErr(r.ok ? null : r.error);
        if (r.ok) setMonths((m) => ({ ...m, [month]: { from: first, days: r.data } }));
      });
    return () => {
      live = false;
    };
  }, [month, current, first, again, load]);

  const all = Object.values(months);
  const fresh = all.filter((m) => m.from === first);
  const stale = all.filter((m) => m.from !== first);
  const byDate = new Map([...stale.flatMap((m) => m.days), ...first, ...fresh.flatMap((m) => m.days)].map((d) => [d.date, d]));
  const myOpd = new Map(opd.map((o) => [o.date, o]));
  const turn = (n: 1 | -1) => {
    const to = monthPlus(month, n);
    setMonth(to);
    setDay(to === today.slice(0, 7) ? today : `${to}-01`);
  };
  const now = byDate.get(day);
  const nowOpd = myOpd.get(day);
  // An OPD day whose session is not made yet still says its time.
  const opdLine = nowOpd && !now?.sessions.some((s) => isOpdKind(s.kind) && s.status !== "cancelled");

  return (
    <section aria-labelledby="month-title" className="flex min-w-0 flex-col gap-4">
      <div className="lg:max-w-2xl">
        <div className="mb-2 flex items-center justify-between gap-2">
          <button type="button" aria-label="Month before" className={cn(quietButton, "size-11 px-0")} onClick={() => turn(-1)}>
            <ChevronLeft aria-hidden />
          </button>
          <h2 id="month-title" aria-live="polite" className="type-h3">
            {title(month)}
          </h2>
          <button type="button" aria-label="Month after" className={cn(quietButton, "size-11 px-0")} onClick={() => turn(1)}>
            <ChevronRight aria-hidden />
          </button>
        </div>
        {/* Every day at least 44 px wide on a phone of 360 px. */}
        <div aria-hidden className="-mx-1 mb-1 grid grid-cols-7 gap-0.5 text-center type-caption text-muted-foreground min-[400px]:mx-0 min-[400px]:gap-1.5">
          {HEAD.map((h) => (
            <span key={h}>{h}</span>
          ))}
        </div>
        <ol className="-mx-1 grid grid-cols-7 gap-0.5 min-[400px]:mx-0 min-[400px]:gap-1.5">
          {monthGrid(month)
            .flat()
            .map((d, i) => {
              if (!d) return <li key={`x${i}`} aria-hidden />;
              const live = byDate.get(d)?.sessions.filter((s) => s.status !== "cancelled") ?? [];
              const mine = myOpd.has(d) || live.some((s) => isOpdKind(s.kind) && s.assigned);
              const classes = live.filter((s) => !isOpdKind(s.kind)).length;
              return (
                <li key={d} className="min-w-0">
                  <button
                    type="button"
                    aria-pressed={d === day}
                    aria-current={d === today ? "date" : undefined}
                    aria-label={[dayLong(d), mine ? "your OPD day" : null, classes ? `${classes} ${classes === 1 ? "class" : "classes"}` : null].filter(Boolean).join(", ")}
                    onClick={() => setDay(d)}
                    data-kind={mine ? "opd" : classes ? "class" : undefined}
                    data-today={d === today ? "" : undefined}
                    className={cn("ds-day w-full cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring", d < today && "is-past", d === day && "underline decoration-2 underline-offset-4")}
                  >
                    {Number(d.slice(8))}
                    {mine && classes ? <span aria-hidden className="ds-day-dot" /> : null}
                  </button>
                </li>
              );
            })}
        </ol>
        <p className="mt-3 flex min-w-0 flex-wrap items-center gap-x-5 gap-y-1 type-small text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="size-3 rounded-[4px] bg-[var(--tile-blue)]" /> My OPD day
          </span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="size-3 rounded-[4px] bg-[var(--ds-class)]" /> Class
          </span>
        </p>
      </div>
      {/* The "Next class" tile comes here: the day under the month. */}
      <div id="clinic-day" aria-live="polite" className="min-w-0 scroll-mt-24">
        {opdLine ? (
          <p className="pb-2 type-body">
            <Link href="/opd" className="font-semibold text-link underline-offset-4 hover:underline">
              Your OPD day
            </Link>
            {nowOpd.start ? <span className="type-num">, {timeRange(nowOpd.start, nowOpd.end)}</span> : null}
          </p>
        ) : null}
        {now ? (
          <DayBlock day={now} today={today} />
        ) : err ? (
          <p className="flex flex-wrap items-center gap-3 type-small">
            {err}
            <button type="button" className={quietButton} onClick={() => setAgain((n) => n + 1)}>
              Try again
            </button>
          </p>
        ) : (
          <p className="type-small text-muted-foreground">{has ? "Nothing on this day." : "Loading this day"}</p>
        )}
      </div>
    </section>
  );
}
