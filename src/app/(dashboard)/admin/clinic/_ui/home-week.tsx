"use client";

import * as React from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Stethoscope } from "lucide-react";

import { dayLong, dayShort, timeRange } from "@/components/clinic/format";
import type { Res } from "@/components/clinic/result";
import { EmptyLine, Row, RowList } from "@/components/ds";
import type { HomeWeek, HomeWeekItem } from "@/lib/clinic/home-week";
import { addDays } from "@/lib/clinic/time";
import { cn } from "@/lib/utils";
import { btn } from "../../_v2/kit";

const LOST = { ok: false as const, error: "Could not reach the server. Try again." };
/** A day that is over or runs opens who came; a coming OPD opens the day, where a student can be added. */
const hrefOf = (x: HomeWeekItem, today: string) => (x.opd && x.date > today && !x.cancelled ? `/admin/clinic/opd-day?cohort=${x.cohortId}&date=${x.date}&batch=${x.opd}#opd-day-title` : `/admin/clinic/session/${x.id}?cohort=${x.cohortId}`);
const metaOf = (x: HomeWeekItem) => [timeRange(x.start, x.end), x.cancelled ? "Cancelled" : x.come === null ? null : x.come ? `${x.come} ${x.come === 1 ? "student" : "students"}` : "Nobody", x.cohort].filter(Boolean).join(". ");

/**
 * The week at the top of the admin home: a filled dot is an OPD day, an empty one has only sessions. The arrows go to
 * any older or later week, a day shows its short list, and a row opens it.
 */
export function HomeWeekStrip({ first, load }: { first: HomeWeek; load: (day: string) => Promise<Res<HomeWeek>> }) {
  const [week, setWeek] = React.useState(first);
  const [day, setDay] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const turn = async (monday: string) => {
    if (busy) return;
    setBusy(true);
    const r = await load(monday).catch(() => LOST);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setError(null);
    setDay(null);
    setWeek(r.data);
  };
  const on = (d: string) => week.items.filter((x) => x.date === d);
  const days = Array.from({ length: 7 }, (_, i) => addDays(week.monday, i)).filter((d, i) => i < 6 || on(d).length);
  const list = day ? on(day) : [];
  return (
    <section aria-labelledby="home-week" className="flex min-w-0 flex-col gap-2">
      <div className="flex min-w-0 items-center gap-1">
        <h2 id="home-week" aria-live="polite" className="mr-auto type-h3 type-num">
          {week.monday === first.monday ? "This week" : `Week of ${dayShort(week.monday)}`}
        </h2>
        {week.monday === first.monday ? null : (
          <button type="button" className={btn.ghost} disabled={busy} onClick={() => void turn(first.monday)}>
            This week
          </button>
        )}
        <button type="button" className={btn.ghost} disabled={busy} aria-label="Week before" onClick={() => void turn(addDays(week.monday, -7))}>
          <ChevronLeft aria-hidden />
        </button>
        <button type="button" className={btn.ghost} disabled={busy} aria-label="Week after" onClick={() => void turn(addDays(week.monday, 7))}>
          <ChevronRight aria-hidden />
        </button>
      </div>
      <div role="group" aria-label="Days" aria-busy={busy} className="grid min-w-0 auto-cols-fr grid-flow-col gap-0.5 sm:gap-1">
        {days.map((d) => {
          const here = on(d).filter((x) => !x.cancelled);
          const opd = here.some((x) => x.opd);
          const other = here.some((x) => !x.opd);
          const words = opd && other ? "OPD and sessions" : opd ? "OPD" : other ? "sessions" : on(d).length ? "cancelled" : "nothing planned";
          return (
            <button
              key={d}
              type="button"
              aria-pressed={d === day}
              aria-label={`${dayLong(d)}${d === week.today ? ", today" : ""}: ${words}`}
              onClick={() => setDay(d === day ? null : d)}
              className={cn("flex min-h-16 min-w-0 flex-col items-center justify-center gap-0.5 rounded-[var(--ds-radius)] border-[1.5px] outline-none transition-colors duration-[var(--ds-state)] hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring", d === week.today ? "border-foreground" : "border-transparent", d === day && "bg-[var(--ds-tint)]")}
            >
              <span className="type-caption text-muted-foreground">{dayShort(d).slice(0, 3)}</span>
              <span className={cn("type-body font-bold type-num", d === day && "underline underline-offset-4")}>{Number(d.slice(8))}</span>
              <span aria-hidden className={cn("size-2 rounded-full border-[1.5px]", opd ? "border-[var(--link)] bg-[var(--link)]" : other ? "border-[var(--link)]" : "border-transparent")} />
            </button>
          );
        })}
      </div>
      {error ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {error}
        </p>
      ) : null}
      {day ? (
        list.length ? (
          <RowList label={dayLong(day)}>
            {list.map((x) => (
              <Row key={x.id} href={hrefOf(x, week.today)} icon={x.opd ? <Stethoscope /> : <CalendarDays />} title={x.name} meta={metaOf(x)} />
            ))}
          </RowList>
        ) : (
          <EmptyLine title={`Nothing on ${dayLong(day)}`} />
        )
      ) : null}
    </section>
  );
}
