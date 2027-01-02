import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { dayShort } from "@/components/clinic/format";
import type { CrmWeek } from "@/lib/app-api/contract-crm";
import { cn } from "@/lib/utils";
import { btn, Notice, rowList } from "../../_v2/kit";

const href = (back: number) => `/admin/people/week${back ? `?back=${back}` : ""}`;

/** The numbers of one week, one under the other. */
export function CrmWeekView({ data }: { data: CrmWeek }) {
  return (
    <section aria-label="Numbers of the week" className="flex min-w-0 flex-col gap-4">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <p className="min-w-0 type-small text-muted-foreground type-num">{data.back ? `${data.back === 1 ? "Last week" : `${data.back} weeks ago`}, ` : ""}{dayShort(data.from)} to {dayShort(data.to)}</p>
        <span className="flex shrink-0 gap-2">
          <Link href={href(data.back + 1)} className={cn(btn.quiet, "w-11 px-0")} aria-label="The week before"><ChevronLeft aria-hidden /></Link>
          {data.back ? <Link href={href(data.back - 1)} className={cn(btn.quiet, "w-11 px-0")} aria-label="The week after"><ChevronRight aria-hidden /></Link> : null}
        </span>
      </div>
      {data.failed.length ? <Notice tone="alert">Could not count just now: {data.failed.join(", ")}. Reload to try again.</Notice> : null}
      <dl className={rowList}>
        {data.lines.map((l) => (
          <div key={l.key} className="flex min-h-[4.25rem] min-w-0 items-center justify-between gap-4 py-2.5">
            <dt className="flex min-w-0 flex-col">
              <span className="type-body font-semibold">{l.label}</span>
              {l.sub ? <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">{l.sub}</span> : null}
            </dt>
            <dd className="shrink-0 text-right type-h3 type-num">{l.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
