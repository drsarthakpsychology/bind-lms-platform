import Link from "next/link";
import { Plus } from "lucide-react";

import { BATCH_LABEL, dayShort } from "@/components/clinic/format";
import type { ClinicBatch } from "@/lib/app-api/contract";
import { opensSession, weekDates } from "@/lib/clinic/place";
import { addDays } from "@/lib/clinic/time";
import { cn } from "@/lib/utils";
import { btn, nameLink } from "../../_v2/kit";
import { StandWord, type StandDay } from "./opd-stand";

const BATCHES: ClinicBatch[] = ["morning", "evening"];
const focus = "rounded outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * The OPD week on a computer (1280px and up; phones and tablets have
 * OpdWeek): six days across, Morning and Evening as two rows. A name opens the
 * student, a free place opens Add student, and a session that is over or
 * running opens its own page.
 */
export function OpdWeekWide({ days, today, start, sessionHref, addHref, weekHref, freeAt, canWrite }: {
  days: readonly StandDay[];
  today: string;
  /** Any day of the week to show; left out, this week (on a Sunday, the next). */
  start?: string | null;
  sessionHref: (date: string, batch: ClinicBatch) => string | null;
  /** Opens the day with Add student open. */
  addHref: (date: string, batch: ClinicBatch) => string;
  /** Another week, by its Monday. Null: this week. */
  weekHref: (monday: string | null) => string;
  /** Free places of a coming session. */
  freeAt: (date: string, batch: ClinicBatch) => number;
  canWrite: boolean;
}) {
  const current = weekDates(today);
  const week = start ? weekDates(start) : current;
  const isCurrent = week[0] === current[0];
  const at = (d: string, b: ClinicBatch) => days.find((s) => s.date === d && s.batch === b) ?? null;
  return (
    <section aria-labelledby="opd-week-wide" className="hidden min-w-0 flex-col gap-3 xl:flex">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <h2 id="opd-week-wide" className="type-h3">
          {isCurrent ? (week[0]! > today ? "Next week" : "This week") : `Week of ${dayShort(week[0]!)}`}
        </h2>
        <nav aria-label="Week" className="flex flex-wrap gap-2">
          {isCurrent ? null : (
            <Link href={weekHref(null)} className={btn.ghost}>
              This week
            </Link>
          )}
          <Link href={weekHref(addDays(week[0]!, -7))} className={btn.quiet}>
            Week before
          </Link>
          <Link href={weekHref(addDays(week[0]!, 7))} className={btn.quiet}>
            Week after
          </Link>
        </nav>
      </div>
      <table aria-labelledby="opd-week-wide" className="w-full table-fixed border-separate border-spacing-0 type-small">
        <thead>
          <tr>
            <th scope="col" className="w-20 border-b border-[var(--ds-card-line)]">
              <span className="sr-only">Time of day</span>
            </th>
            {week.map((d) => (
              <th key={d} scope="col" aria-current={d === today ? "date" : undefined} className={cn("border-b border-[var(--ds-card-line)] px-2 py-2 text-left font-bold 2xl:px-3", d === today && "bg-[var(--ds-tint)]")}>
                {dayShort(d)}
                {d === today ? <span className="ml-1.5 font-semibold text-link">Today</span> : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {BATCHES.map((b) => (
            <tr key={b}>
              <th scope="row" className="border-b border-[var(--ds-hairline)] py-3 pr-2 text-left align-top font-semibold">
                {BATCH_LABEL[b]}
              </th>
              {week.map((d) => (
                <td key={d} className={cn("border-b border-l border-[var(--ds-hairline)] px-2 py-3 align-top 2xl:px-3", d === today && "bg-[var(--ds-tint)]")}>
                  <Cell s={at(d, b)} today={today} label={`${BATCH_LABEL[b]}, ${dayShort(d)}`} page={sessionHref(d, b)} add={canWrite && freeAt(d, b) > 0 ? addHref(d, b) : null} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Cell({ s, today, label, page, add }: { s: StandDay | null; today: string; label: string; page: string | null; add: string | null }) {
  if (!s) return <span className="text-muted-foreground">No OPD</span>;
  const session = (opensSession(s, today) || s.cancelled) && s.people.length ? page : null;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {s.people.length ? (
        <ul aria-label={label} className="flex min-w-0 flex-col gap-1.5">
          {s.people.map((p) => (
            <li key={p.userId} className="min-w-0">
              <Link href={`/admin/students/${p.userId}`} className={cn(nameLink, focus, "[overflow-wrap:anywhere]")}>
                {p.name ?? "A student"}
              </Link>
              {p.stand ? <StandWord stand={p.stand} /> : null}
            </li>
          ))}
        </ul>
      ) : add ? null : s.cancelled ? (
        <span className="font-semibold">Cancelled</span>
      ) : (
        <span className="text-muted-foreground">{s.date < today ? "Nobody" : "Nobody yet"}</span>
      )}
      {session ? (
        <Link href={session} aria-label={`Who came, ${label}`} className={cn("inline-flex min-h-6 items-center self-start font-semibold text-link underline-offset-4 hover:underline", focus)}>
          Who came
        </Link>
      ) : null}
      {add ? (
        <Link href={add} aria-label={`Add student, ${label}`} className={cn("inline-flex min-h-6 items-center gap-1 self-start font-semibold text-link underline-offset-4 hover:underline", focus)}>
          <Plus aria-hidden className="size-4 shrink-0" />
          Add student
        </Link>
      ) : null}
    </div>
  );
}
