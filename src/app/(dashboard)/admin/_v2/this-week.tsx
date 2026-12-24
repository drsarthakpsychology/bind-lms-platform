import Link from "next/link";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

import { dayShort } from "@/components/clinic/format";
import type { ThisWeek, ThisWeekLine } from "@/lib/app-api/contract-practise-admin";
import { cn } from "@/lib/utils";
import { Notice, btn, nameLink } from "./kit";

const href = (back: number) => `/admin/activity?view=week${back ? `&back=${back}` : ""}`;
/** Lines whose page is somewhere else open it; the others open their names here. */
const GOES: Partial<Record<ThisWeekLine["key"], string>> = { help: "/admin/pulse", waiting: "/admin" };

/** How the week went: six lines, each opens the names behind it. No charts, one week at a time. */
export function ThisWeekView({ data }: { data: ThisWeek }) {
  const word = data.back === 0 ? "This week" : data.back === 1 ? "Last week" : `${data.back} weeks ago`;
  return (
    <section aria-label="How the week went" className="flex min-w-0 max-w-3xl flex-col gap-4">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <h2 className="min-w-0">
          <span className="block type-h2">{word}</span>
          <span className="block type-small text-muted-foreground type-num">
            {dayShort(data.from)} to {dayShort(data.to)}
          </span>
        </h2>
        <span className="flex shrink-0 gap-2">
          <Link href={href(data.back + 1)} className={cn(btn.quiet, "w-11 px-0")} aria-label="The week before">
            <ChevronLeft aria-hidden />
          </Link>
          {data.back ? (
            <Link href={href(data.back - 1)} className={cn(btn.quiet, "w-11 px-0")} aria-label="The week after">
              <ChevronRight aria-hidden />
            </Link>
          ) : null}
        </span>
      </div>
      {data.failed.length ? <Notice tone="alert">Could not count just now: {data.failed.join(", ")}. Reload to try again.</Notice> : null}
      <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
        {data.lines.map((l) => (
          <li key={l.key} className="min-w-0">
            <Line l={l} />
          </li>
        ))}
      </ul>
    </section>
  );
}

const row = "flex min-h-16 min-w-0 items-center gap-3 py-3 outline-none focus-visible:ring-2 focus-visible:ring-ring";

function Words({ l }: { l: ThisWeekLine }) {
  return (
    <>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="type-body font-semibold">{l.label}</span>
        {l.was ? <span className="type-small text-muted-foreground type-num">{l.was}</span> : null}
      </span>
      <span className="shrink-0 type-h3 type-num">{l.value}</span>
    </>
  );
}

function Line({ l }: { l: ThisWeekLine }) {
  const to = GOES[l.key];
  if (to)
    return (
      <Link href={to} className={row}>
        <Words l={l} />
        <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
      </Link>
    );
  if (!l.people.length)
    return (
      <div className={row}>
        <Words l={l} />
        <span aria-hidden className="size-5 shrink-0" />
      </div>
    );
  return (
    <details className="group">
      <summary className={cn(row, "cursor-pointer list-none [&::-webkit-details-marker]:hidden")}>
        <Words l={l} />
        <ChevronDown aria-hidden className="size-5 shrink-0 text-muted-foreground transition-transform duration-[var(--ds-state)] group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <ul aria-label={l.label} className="flex min-w-0 flex-col pb-3">
        {l.people.map((p) => (
          <li key={p.userId} className="flex min-h-11 min-w-0 flex-wrap items-center justify-between gap-x-4">
            <Link href={`/admin/students/${p.userId}`} className={nameLink}>
              {p.name}
            </Link>
            <span className="type-small text-muted-foreground type-num">{p.note}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}
