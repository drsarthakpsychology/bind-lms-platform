import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";

import { BATCH_LABEL, dayLong, dayShort } from "@/components/clinic/format";
import type { ClinicBatch } from "@/lib/app-api/contract";
import { opensSession, weekDates } from "@/lib/clinic/place";
import { addDays } from "@/lib/clinic/time";
import { cn } from "@/lib/utils";
import { btn } from "../../_v2/kit";
import { StandWord, type StandDay } from "./opd-stand";

/**
 * A week on the OPD page (owner, 23 Dec 2026), with the arrows to the weeks
 * before and after: each day with the names, and
 * "Nobody yet, add someone" where a coming session is empty. A past or running
 * session opens its own page (who came, case PDFs); a coming one opens the day
 * under the calendar. From 1280px the week is OpdWeekWide.
 */
export function OpdWeek({ days, today, start, weekHref, sessionHref, dayHref, canWrite }: { days: readonly StandDay[]; today: string; /** Any day of the week to show; left out, this week. */ start?: string | null; /** Another week, by its Monday. Null: this week. */ weekHref: (monday: string | null) => string; sessionHref: (date: string, batch: ClinicBatch) => string | null; dayHref: (date: string, batch: ClinicBatch) => string; canWrite: boolean }) {
  const current = weekDates(today);
  const week = start ? weekDates(start) : current;
  const isCurrent = week[0] === current[0];
  return (
    <section aria-labelledby="opd-week" className="flex min-w-0 flex-col gap-2 xl:hidden">
      <div className="flex min-w-0 flex-wrap items-center gap-1">
        <h2 id="opd-week" className="mr-auto type-h3">
          {isCurrent ? (week[0]! > today ? "Next week" : "This week") : `Week of ${dayShort(week[0]!)}`}
        </h2>
        {isCurrent ? null : (
          <Link href={weekHref(null)} scroll={false} className={btn.ghost}>
            This week
          </Link>
        )}
        <Link href={weekHref(addDays(week[0]!, -7))} scroll={false} aria-label="Week before" className={btn.ghost}>
          <ChevronLeft aria-hidden />
        </Link>
        <Link href={weekHref(addDays(week[0]!, 7))} scroll={false} aria-label="Week after" className={btn.ghost}>
          <ChevronRight aria-hidden />
        </Link>
      </div>
      <ol className="grid min-w-0 gap-2 sm:grid-cols-2">
        {week.map((d) => {
          const here = days.filter((s) => s.date === d);
          return (
            <li key={d} className={cn("min-w-0 rounded-[var(--ds-radius)] border-[1.5px] p-3", d === today ? "border-foreground" : "border-[var(--ds-card-line)]")}>
              <h3 className="type-small font-bold">{d === today ? `Today, ${dayLong(d)}` : dayLong(d)}</h3>
              {here.length ? (
                <ul className="flex min-w-0 flex-col">
                  {here.map((s) => (
                    <li key={s.batch} className="min-w-0">
                      <Session s={s} today={today} href={opensSession(s, today) || s.cancelled ? sessionHref(s.date, s.batch) : dayHref(s.date, s.batch)} canWrite={canWrite} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-2 type-small text-muted-foreground">No OPD</p>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Session({ s, today, href, canWrite }: { s: StandDay; today: string; href: string | null; canWrite: boolean }) {
  const over = s.date < today;
  const names = s.people.map((p) => p.name ?? "A student").join(", ");
  const inner = (
    <>
      <span className="w-16 shrink-0 type-small text-muted-foreground">{BATCH_LABEL[s.batch]}</span>
      {s.people.some((p) => p.stand) ? (
        <span className="grid min-w-0 flex-1 gap-1">
          {s.people.map((p) => (
            <span key={p.userId} className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3">
              <span className="min-w-0 type-small font-semibold [overflow-wrap:anywhere]">{p.name ?? "A student"}</span>{" "}
              {p.stand ? <StandWord stand={p.stand} short /> : null}
            </span>
          ))}
        </span>
      ) : s.cancelled ? (
        <span className="type-small font-semibold">Cancelled</span>
      ) : names ? (
        <span className="min-w-0 type-small font-semibold [overflow-wrap:anywhere]">{names}</span>
      ) : over || !canWrite ? (
        <span className="type-small text-muted-foreground">{over ? "Nobody" : "Nobody yet"}</span>
      ) : (
        <span className="inline-flex min-w-0 items-center gap-1 type-small font-semibold text-link">
          <Plus aria-hidden className="size-4 shrink-0" />
          Nobody yet, add someone
        </span>
      )}
    </>
  );
  const row = "flex min-h-11 min-w-0 items-center gap-2 py-1.5";
  return href && (names || !over) ? (
    <Link href={href} className={cn(row, "-mx-1 rounded-md px-1 outline-none transition-colors duration-[var(--ds-state)] hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring")}>
      {inner}
    </Link>
  ) : (
    <span className={row}>{inner}</span>
  );
}
