import Link from "next/link";

import type { ClinicDay } from "@/lib/app-api/contract";
import { isOpdKind } from "@/lib/clinic/scannable";
import { cn } from "@/lib/utils";
import { dayLong, timeRange } from "./format";

/**
 * Two weeks at a glance, one block a day: blue is my OPD day, pale blue is a
 * class, and today has an ink edge. A day with something on it opens the
 * schedule at its week. Colour is never alone: the day says it in words to a
 * screen reader, and the key under the blocks names the two colours.
 */
export function TwoWeeks({ days, today }: { days: ClinicDay[]; today: string }) {
  if (!days.length) return null;
  const list = days.map((d) => {
    const live = d.sessions.filter((s) => s.status !== "cancelled");
    const opd = live.find((s) => isOpdKind(s.kind) && s.assigned);
    const cls = live.find((s) => !isOpdKind(s.kind));
    const words = [opd ? `OPD ${timeRange(opd.start, opd.end)}` : null, cls ? `${cls.title || "Class"} ${timeRange(cls.start, cls.end)}` : null].filter(Boolean).join(", ");
    return { date: d.date, opd: Boolean(opd), cls: Boolean(cls), words };
  });
  const any = list.some((d) => d.words);
  return (
    <section aria-labelledby="two-weeks" className="flex min-w-0 flex-col gap-3">
      <h2 id="two-weeks" className="type-h3">
        Two weeks
      </h2>
      <div className="max-w-xl">
        <div aria-hidden className="mb-1 grid grid-cols-7 gap-0.5 text-center min-[400px]:gap-1.5 type-caption text-muted-foreground">
          {["M", "T", "W", "T", "F", "S", "S"].map((l, i) => (
            <span key={i}>{l}</span>
          ))}
        </div>
        <ol className="ds-days grid grid-cols-7 gap-0.5 min-[400px]:gap-1.5">
          {list.map((d, i) => {
            const cls = cn("ds-day", d.date < today && "is-past");
            const n = Number(d.date.slice(8));
            const attrs = { "data-kind": d.opd ? "opd" : d.cls ? "class" : undefined, "data-today": d.date === today ? "" : undefined };
            return (
              <li key={d.date} className="min-w-0" style={{ ["--b" as string]: i }}>
                {d.words ? (
                  <Link href={`/schedule?start=${d.date}`} aria-label={`${dayLong(d.date)}, ${d.words}`} aria-current={d.date === today ? "date" : undefined} className={cls} {...attrs}>
                    {n}
                    {d.opd && d.cls ? <span aria-hidden className="ds-day-dot" /> : null}
                  </Link>
                ) : (
                  <span className={cls} {...attrs}>
                    {n}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        <p className="mt-3 flex min-w-0 flex-wrap items-center gap-x-5 gap-y-1 type-small text-muted-foreground">
          {any ? (
            <>
              <span className="inline-flex items-center gap-2">
                <span aria-hidden className="size-3 rounded-[4px] bg-[var(--tile-blue)]" /> My OPD day
              </span>
              <span className="inline-flex items-center gap-2">
                <span aria-hidden className="size-3 rounded-[4px] bg-[var(--ds-class)]" /> Class
              </span>
            </>
          ) : (
            "Nothing is planned in these two weeks."
          )}
        </p>
      </div>
    </section>
  );
}
