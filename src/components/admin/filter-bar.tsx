"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FilterButton } from "@/components/filters/filter-button";
import { filterLine, type FilterGroup, type FilterValues } from "@/lib/filters/filters";
import { cn } from "@/lib/utils";

export type FilterOption = { value: string; label: string };
export type FilterSelect = {
  /** URL parameter, e.g. "cohort". */
  param: string;
  /** Visible label ("Cohort"). */
  label: string;
  options: FilterOption[];
  /** The "no filter" option text, e.g. "All cohorts". */
  allLabel: string;
};

/** Build the next query string: set/clear values, drop `reset` params (e.g. an open item, a page number). */
export function nextQuery(current: string, changes: Record<string, string | null>, reset: string[] = []): string {
  const p = new URLSearchParams(current);
  for (const [k, v] of Object.entries(changes)) {
    if (v === null || v === "") p.delete(k);
    else p.set(k, v);
  }
  for (const k of reset) p.delete(k);
  return p.toString();
}

/** How many filters are switched on (search counts as one). */
export function activeCount(current: string, params: string[]): number {
  const p = new URLSearchParams(current);
  return params.filter((k) => (p.get(k) ?? "").trim() !== "").length;
}

/** The admin v2 field look (44px on touch, 36px with a mouse). Shared with ListFinder so the two bars match. */
export const controlV2 =
  "h-11 w-full min-w-0 rounded-md border border-[var(--ds-card-line)] bg-background px-3 text-sm font-medium outline-none transition-colors hover:border-foreground/50 focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring lg:pointer-fine:h-9";
const controlV1 =
  "h-10 w-full min-w-0 rounded-md border-2 border-foreground bg-card px-3 text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 pointer-coarse:h-11";

/**
 * The shared FilterBar (DI §C-9): a search box, up to three dropdowns and
 * Clear, all kept in the URL so a filtered list can be shared, bookmarked
 * and survives Back. Other URL parameters (folder, view, tab) are kept.
 * Phones: search stays visible, the dropdowns move into the small Filter button.
 */
type FilterBarProps = {
  search?: { param?: string; label: string; placeholder?: string };
  selects?: FilterSelect[];
  /** Params dropped whenever a filter changes. */
  reset?: string[];
  /** Extra params dropped only when the search text changes (e.g. the opened student). */
  searchReset?: string[];
  className?: string;
  /** Admin v2 look: hairline fields, 44px on touch and 36px with a mouse. */
  v2?: boolean;
};

export function FilterBar(props: FilterBarProps) {
  // useSearchParams needs a Suspense boundary on statically rendered pages.
  return (
    <React.Suspense fallback={<div className={cn("h-10", props.className)} aria-hidden />}>
      <FilterBarInner {...props} />
    </React.Suspense>
  );
}

function FilterBarInner({ search, selects = [], reset = ["id", "page"], searchReset = [], className, v2 = false }: FilterBarProps) {
  const control = v2 ? controlV2 : controlV1;
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const current = sp.toString();
  const qParam = search?.param ?? "q";
  const [q, setQ] = React.useState(sp.get(qParam) ?? "");
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const shown = selects.slice(0, 3);
  const all = [...(search ? [qParam] : []), ...shown.map((s) => s.param)];
  const active = activeCount(current, all);
  const id = React.useId();

  function go(changes: Record<string, string | null>, extraReset: string[] = []) {
    const next = nextQuery(window.location.search.slice(1), changes, [...reset, ...extraReset]);
    router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
  }

  const groups: FilterGroup[] = shown.map((s) => ({ id: s.param, label: s.label, options: [{ value: "", label: s.allLabel }, ...s.options] }));
  const values = Object.fromEntries(shown.map((s) => [s.param, sp.get(s.param) ?? ""]));
  const apply = (next: FilterValues) => go(Object.fromEntries(shown.map((s) => [s.param, next[s.param] || null])));
  const words = filterLine(groups, values);

  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function onSearch(v: string) {
    setQ(v);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => go({ [qParam]: v.trim() || null }, searchReset), 300);
  }

  function clear() {
    if (timer.current) clearTimeout(timer.current);
    setQ("");
    go(Object.fromEntries(all.map((k) => [k, null])), searchReset);
  }

  return (
    <div role="search" aria-label="Filter the list" className={cn("flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center", className)}>
      <div className={cn("flex min-w-0 items-center gap-2 md:flex-1", !search && "md:hidden")}>
      {search ? (
        <div className="relative min-w-0 flex-1 md:min-w-56">
          <label htmlFor={`${id}-q`} className="sr-only">
            {search.label}
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            id={`${id}-q`}
            type="search"
            value={q}
            onChange={(e) => onSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (timer.current) clearTimeout(timer.current);
                go({ [qParam]: q.trim() || null }, searchReset);
              }
            }}
            placeholder={search.placeholder ?? search.label}
            className={cn(control, "pl-9 text-base sm:text-sm")}
          />
        </div>
      ) : null}
      {/* Phones: the small Filter button beside the search. Wider screens have room for the drop-downs. */}
      <FilterButton groups={groups} values={values} onApply={apply} className="md:hidden" />
      </div>

      <div className={cn("hidden gap-2 md:flex md:flex-wrap md:items-center")}>
        {shown.map((s) => {
          const value = sp.get(s.param) ?? "";
          return (
            <div key={s.param} className="min-w-0">
              <label htmlFor={`${id}-${s.param}`} className="sr-only">
                {s.label}
              </label>
              <select
                id={`${id}-${s.param}`}
                value={value}
                onChange={(e) => go({ [s.param]: e.target.value || null })}
                className={cn(control, "w-auto max-w-60", value && (v2 ? "border-foreground" : "bg-secondary"))}
              >
                <option value="">{s.allLabel}</option>
                {s.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
      </div>

      {active ? (
        <div className="flex min-w-0 items-center gap-1">
        {words ? <span className="min-w-0 type-small font-semibold [overflow-wrap:anywhere] md:hidden">{words}</span> : null}
        <Button type="button" variant="ghost" size="sm" className={cn("self-start", v2 ? "h-11 lg:pointer-fine:h-9" : "h-10 pointer-coarse:h-11")} onClick={clear}>
          <X aria-hidden /> Clear{active > 1 ? ` (${active})` : ""}
        </Button>
        </div>
      ) : null}
    </div>
  );
}
