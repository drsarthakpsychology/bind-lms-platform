import Link from "next/link";

import { dayShort } from "@/components/clinic/format";
import { addDays } from "@/lib/clinic/time";
import { cn } from "@/lib/utils";
import { Status, btn } from "../../_v2/kit";
import { BATCH_WORD, seatsText, type OpdWeek, type OpdWeekSession } from "./board-logic";

/**
 * One calm week of OPD: Monday to Saturday, morning and evening, seats used
 * of seats, and who comes. A full or over session says so in words. Previous
 * and next week are links (each week has its own address).
 */
export function BoardWeek({ week, hrefFor }: { week: OpdWeek; hrefFor: (monday: string) => string }) {
  const thisWeek = week.today >= week.start && week.today <= addDays(week.start, 6);
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <nav aria-label="Week" className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <p className="type-h3">Week of {dayShort(week.start)}</p>
        <span className="flex flex-wrap gap-2">
          <Link href={hrefFor(addDays(week.start, -7))} className={btn.quiet}>
            Previous week
          </Link>
          {thisWeek ? null : (
            <Link href={hrefFor("")} className={btn.ghost}>
              This week
            </Link>
          )}
          <Link href={hrefFor(addDays(week.start, 7))} className={btn.quiet}>
            Next week
          </Link>
        </span>
      </nav>
      <ol className="grid min-w-0 gap-x-6 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
        {week.days.map((d) => (
          <li key={d.date} className="min-w-0">
            <h3 className={cn("border-b border-[var(--ds-hairline)] pb-1 type-small font-semibold", d.date === week.today && "text-link")}>
              {dayShort(d.date)}
              {d.date === week.today ? <span className="ml-2 type-caption">Today</span> : null}
            </h3>
            {d.sessions.length ? (
              <ul className="flex min-w-0 flex-col gap-3 pt-2">
                {d.sessions.map((s) => (
                  <SessionPart key={s.batch} s={s} />
                ))}
              </ul>
            ) : (
              <p className="pt-2 type-small text-muted-foreground">No OPD</p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function SessionPart({ s }: { s: OpdWeekSession }) {
  const over = s.seats !== null && s.people.length > s.seats;
  const full = s.seats !== null && s.people.length === s.seats && s.seats > 0;
  return (
    <li className="min-w-0">
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3">
        <span className="type-small font-semibold capitalize">{BATCH_WORD[s.batch]}</span>
        <Status tone={over ? "alert" : s.closed ? "quiet" : full ? "warn" : "quiet"} className="type-num">
          {seatsText(s)}
          {full && !over ? ", full" : ""}
        </Status>
      </div>
      {s.people.length ? (
        <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">
          {s.people.map((p, i) => (
            <span key={p.userId}>
              {i ? ", " : ""}
              {p.name ?? "Student"}
              {p.pinned ? " (fixed)" : ""}
            </span>
          ))}
        </p>
      ) : null}
    </li>
  );
}
