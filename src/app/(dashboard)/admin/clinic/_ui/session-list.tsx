import { CLINIC_KINDS } from "@/lib/clinic/types";
import type { ClinicSessionAttendanceList } from "@/lib/clinic/types";
import { KIND_LABEL, dayShort, timeRange } from "@/components/clinic/format";
import { cn } from "@/lib/utils";
import { Block, Empty, Field, RowLink, Rows, Status, btn, control } from "../../_v2/kit";
import { RangeDownload } from "./range-download";

/**
 * Attendance by session: every session by the title the owner gave it, found
 * by name, date and kind (a plain GET form, so the address keeps the search).
 */
/** The file of every session between the dates shown (Super Admin only; the page passes `canExport`). */
export function rangeCsvHref(data: Pick<ClinicSessionAttendanceList, "cohortId" | "from" | "to">): string {
  const p = new URLSearchParams({ ...(data.cohortId ? { cohort: data.cohortId } : {}), from: data.from, to: data.to });
  return `/api/admin/clinic/attendance-csv?${p.toString()}`;
}

export function SessionAttendanceList({ data, q, kind, hrefFor, canExport = false }: { data: ClinicSessionAttendanceList; q: string; kind: string; hrefFor: (id: string) => string; canExport?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      <form method="get" role="search" aria-label="Find a session" className="grid min-w-0 gap-3 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_auto] md:items-end">
        {data.cohortId ? <input type="hidden" name="cohort" value={data.cohortId} /> : null}
        <Field label="Session name">
          <input name="q" defaultValue={q} placeholder="Case formulation" maxLength={120} className={control} />
        </Field>
        <Field label="From">
          <input type="date" name="from" defaultValue={data.from} className={control} />
        </Field>
        <Field label="To">
          <input type="date" name="to" defaultValue={data.to} className={control} />
        </Field>
        <Field label="Kind">
          <select name="kind" defaultValue={kind} className={control}>
            <option value="">All</option>
            {CLINIC_KINDS.map((k) => (
              <option key={k} value={k}>
                {KIND_LABEL[k]}
              </option>
            ))}
          </select>
        </Field>
        <button type="submit" className={cn(btn.ink, "md:self-end")}>
          Find
        </button>
      </form>
      {canExport && data.cohortId ? (
        data.to < data.from ? null : (Date.parse(data.to) - Date.parse(data.from)) / 86_400_000 > 186 ? (
          <p className="type-small text-muted-foreground">To download every session as one file, pick six months or fewer.</p>
        ) : (
          <p className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 type-small text-muted-foreground">
            <RangeDownload href={rangeCsvHref(data)} label="Download every session in these dates" />
            <span>One spreadsheet, {dayShort(data.from)} to {dayShort(data.to)}.</span>
          </p>
        )
      ) : null}

      <Block title="Sessions" count={data.sessions.length}>
        {data.sessions.length ? (
          <Rows label="Sessions">
            {data.sessions.map((s) => {
              const off = s.status === "cancelled";
              const c = s.counts;
              return (
                <RowLink
                  key={s.id}
                  href={hrefFor(s.id)}
                  title={<span className={cn(off && "text-muted-foreground line-through")}>{s.title || KIND_LABEL[s.kind]}</span>}
                  meta={
                    <span className="type-num">
                      {dayShort(s.date)}, {timeRange(s.start, s.end)}, {KIND_LABEL[s.kind]}
                    </span>
                  }
                  end={
                    off ? (
                      <Status tone="quiet">Cancelled</Status>
                    ) : (
                      <>
                        <span className="type-num">
                          {c.in} of {c.expected} in{c.late ? `, ${c.late} late` : ""}
                        </span>
                        {s.tracking?.ready ? <span>{s.tracking.line}</span> : null}
                      </>
                    )
                  }
                />
              );
            })}
          </Rows>
        ) : (
          <Empty>No sessions match.</Empty>
        )}
      </Block>
    </div>
  );
}
