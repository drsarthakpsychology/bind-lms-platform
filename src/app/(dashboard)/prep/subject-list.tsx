"use client";

import { useMemo } from "react";
import { Search } from "lucide-react";
import { EmptyLine, Row, RowList, fieldClass } from "@/components/ds";
import { useAddressWord } from "@/lib/filters/address";
import { cn } from "@/lib/utils";

/** One subject row as it reaches the client: display copy only, no server data. */
export type SubjectRow = { subject: string; title: string; meta?: string; side?: string };
/** A header and its subject rows, in display order. */
export type SubjectGroup = { title: string; rows: SubjectRow[] };

/**
 * The /prep subjects with an immediate search box and a few logical headers.
 * Typing filters the subject rows in place; the practice tools live in their
 * own section and stay visible. Group headers hide when nothing under them
 * matches, and the optional general paper keeps its own row at the end.
 */
export function SubjectList({ groups, optional = [] }: { groups: SubjectGroup[]; optional?: SubjectRow[] }) {
  const [q, setQ] = useAddressWord<string>("q", "");
  const query = q.trim().toLowerCase();

  const visible = useMemo(() => {
    const matches = (s: SubjectRow) => !query || s.title.toLowerCase().includes(query);
    const grouped = groups.map((g) => ({ title: g.title, rows: g.rows.filter(matches) })).filter((g) => g.rows.length > 0);
    const opt = optional.filter(matches);
    return { grouped, opt, total: grouped.reduce((n, g) => n + g.rows.length, 0) + opt.length };
  }, [groups, optional, query]);

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-3)]">
      <div role="search" aria-label="Search subjects" className="flex min-w-0">
        <label className="relative block min-w-0 flex-1">
          <span className="sr-only">Search subjects</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search subjects"
            className={cn(fieldClass, "pl-9")}
          />
        </label>
      </div>

      {visible.total ? (
        <>
          {visible.grouped.map((g) => (
            <div key={g.title} className="flex min-w-0 flex-col gap-2">
              <h3 className="type-small font-semibold text-muted-foreground">{g.title}</h3>
              <RowList>
                {g.rows.map((s) => (
                  <Row key={s.subject} href={`/prep/${s.subject}`} title={s.title} meta={s.meta} trailing={s.side} />
                ))}
              </RowList>
            </div>
          ))}
          {visible.opt.length ? (
            <RowList>
              {visible.opt.map((s) => (
                <Row key={s.subject} href={`/prep/${s.subject}`} title={s.title} meta={s.meta} trailing={s.side} />
              ))}
            </RowList>
          ) : null}
        </>
      ) : (
        <EmptyLine title="No subjects match" />
      )}
    </div>
  );
}
