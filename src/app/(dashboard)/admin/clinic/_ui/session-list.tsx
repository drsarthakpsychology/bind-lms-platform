import { CLINIC_KINDS } from "@/lib/clinic/types";
import type { ClinicSessionAttendanceList } from "@/lib/clinic/types";
import { KIND_LABEL, dayShort, timeRange } from "@/components/clinic/format";
import { FilterBar } from "@/components/admin/filter-bar";
import { UrlFilters } from "@/components/filters/filter-button";
import { cn } from "@/lib/utils";
import { Block, Empty, RowLink, Rows, Status } from "../../_v2/kit";
import { RangeDownload } from "./range-download";

/**
 * Attendance by session: every session by the title the owner gave it, found
 * by name, date and kind (all kept in the address).
 */
/** The file of every session between the dates shown (Super Admin only; the page passes `canExport`). */
export function rangeCsvHref(data: Pick<ClinicSessionAttendanceList, "cohortId" | "from" | "to">): string {
  const p = new URLSearchParams({ ...(data.cohortId ? { cohort: data.cohortId } : {}), from: data.from, to: data.to });
  return `/api/admin/clinic/attendance-csv?${p.toString()}`;
}

export function SessionAttendanceList({ data, hrefFor, canExport = false }: { data: ClinicSessionAttendanceList; hrefFor: (id: string) => string; canExport?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
        <FilterBar v2 search={{ label: "Session name" }} className="min-w-0 flex-1 basis-40 sm:max-w-sm" />
        <UrlFilters
          groups={[
            { id: "kind", label: "Kind", options: [{ value: "", label: "All" }, ...CLINIC_KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }))] },
            { id: "from", label: "From", kind: "day", options: [] },
            { id: "to", label: "To", kind: "day", options: [] },
          ]}
        />
      </div>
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
