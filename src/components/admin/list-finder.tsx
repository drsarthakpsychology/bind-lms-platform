"use client";

import * as React from "react";
import { Search, X } from "lucide-react";

import { chipCounts, chipFrom, countLine, findIn, findUrl, type FindChip, type FindPerson } from "@/lib/admin/find";
import { FilterButton, type FilterProps } from "@/components/filters/filter-button";
import { clearedFilters, filterLine, filtersOn, type FilterGroup, type FilterValues } from "@/lib/filters/filters";
import { cn } from "@/lib/utils";
import { controlV2 } from "./filter-bar";

/**
 * The shared finder for long admin lists: type two letters to find one person,
 * open Filter to narrow by state, and always see how many are shown. It filters
 * in the browser (no reload), stays pinned while the list scrolls, and keeps
 * its state in the address so Back and a reload do not lose it.
 *
 * Keys: "/" jumps to the box from anywhere on the page, Enter runs the list's
 * main action when one row is left, Esc clears the text (and leaves the box
 * when it is already empty).
 *
 * Use with `useListFind`:
 *   const find = useListFind({ items, person, chips, defaultChip: "all" });
 *   <ListFinder {...find.bar} label="Find a student" sticky />
 *   {find.rows.map(...)}
 *
 * A pinned finder writes its height to `--finder-h` on its parent, so a sticky
 * table header below it can sit at `calc(var(--top-h) + var(--finder-h, 0px))`.
 */

export type FinderChip = { id: string; label: string; count?: number };

export type ListFinderProps = {
  /** The box's name and placeholder ("Find a student"). */
  label: string;
  query: string;
  onQuery: (q: string) => void;
  chips?: FinderChip[];
  chip?: string;
  onChip?: (id: string) => void;
  /** The chip that means "no filter" (the first one when left out). */
  noChip?: string;
  /** The name above the choices in the Filter panel. */
  chipsLabel?: string;
  /** Rows on screen and rows in all, for the count line. */
  shown: number;
  total: number;
  /** More groups in the same Filter panel that the caller keeps (an order, a status in the address). */
  more?: FilterProps;
  noun?: { one: string; many: string };
  /** Is anything narrowing the list? Shows Clear. */
  narrowed: boolean;
  onClear: () => void;
  /** Enter in the box (the caller acts when one row is left). */
  onEnter?: () => void;
  /** Pinned under the top bar while the list scrolls. */
  sticky?: boolean;
  /** A quiet line at the end of the count line ("98 of 150 in"). */
  note?: React.ReactNode;
  /** One control beside the box (a "More" menu). */
  end?: React.ReactNode;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  className?: string;
};

export function ListFinder({ label, query, onQuery, chips, chip, onChip, noChip, chipsLabel = "Show", more, shown, total, noun, narrowed, onClear, onEnter, sticky = false, note, end, inputRef, className }: ListFinderProps) {
  const id = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const fallback = React.useRef<HTMLInputElement>(null);
  const own = inputRef ?? fallback;
  const groups: FilterGroup[] = chips?.length ? [{ id: "show", label: chipsLabel, options: chips.map((c) => ({ value: c.id, label: c.label, count: c.count })), none: noChip }] : [];
  if (more) groups.push(...more.groups);
  const values: FilterValues = chips?.length ? { ...more?.values, show: chip ?? "" } : (more?.values ?? {});
  const apply = (next: FilterValues) => {
    if (chips?.length && next.show !== undefined && next.show !== chip) onChip?.(next.show);
    if (more?.groups.some((g) => next[g.id] !== more.values[g.id])) more.onApply(next);
  };
  const words = filterLine(groups, values);

  // "/" jumps to the box, unless the admin is typing somewhere or a sheet is open.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (document.querySelector('[role="dialog"][data-state="open"]')) return;
      const el = own.current;
      if (!el || el.disabled) return;
      e.preventDefault();
      el.focus();
      el.select();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [own]);

  // Tell the list below how tall the pinned bar is (0 when it is not pinned).
  React.useEffect(() => {
    const el = root.current;
    const host = el?.parentElement;
    if (!el || !host || !sticky) return;
    const write = () => host.style.setProperty("--finder-h", `${getComputedStyle(el).position === "sticky" ? Math.round(el.getBoundingClientRect().height) : 0}px`);
    write();
    if (typeof ResizeObserver === "undefined") return () => host.style.removeProperty("--finder-h");
    const ro = new ResizeObserver(write);
    ro.observe(el);
    window.addEventListener("resize", write);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", write);
      host.style.removeProperty("--finder-h");
    };
  }, [sticky]);

  return (
    <div
      ref={root}
      role="search"
      aria-label={label}
      data-list-finder
      className={cn(
        "flex min-w-0 flex-col gap-2 bg-background pt-2 pb-2",
        // Phones: the top bar scrolls away, so the bar pins at 0; from 768px it sits under the top bar. Not pinned on very short screens.
        sticky && "z-20 border-b border-[var(--ds-hairline)] [@media(min-height:480px)]:sticky [@media(min-height:480px)]:top-0 md:[@media(min-height:480px)]:top-[var(--top-h)]",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <div className="relative min-w-0 flex-1 md:max-w-md">
          <label htmlFor={`${id}-q`} className="sr-only">
            {label}
          </label>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={own}
            id={`${id}-q`}
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={query}
            placeholder={label}
            aria-keyshortcuts="/"
            aria-describedby={`${id}-n`}
            onChange={(e) => onQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onEnter?.();
              } else if (e.key === "Escape") {
                if (query) {
                  e.preventDefault();
                  e.stopPropagation();
                  onQuery("");
                } else e.currentTarget.blur();
              }
            }}
            // 16px on phones so iOS does not zoom the page on focus.
            className={cn(controlV2, "pr-11 pl-9 text-base md:text-sm lg:pr-9")}
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear the search"
              onClick={() => {
                onQuery("");
                own.current?.focus();
              }}
              className="absolute top-0 right-0 grid size-11 place-items-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring lg:pointer-fine:size-9"
            >
              <X aria-hidden className="size-4" />
            </button>
          ) : (
            <kbd aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-[var(--ds-card-line)] px-1.5 type-caption text-muted-foreground lg:inline pointer-coarse:hidden">
              /
            </kbd>
          )}
        </div>
        <FilterButton groups={groups} values={values} onApply={apply} compact={Boolean(end)} />
        {end ? <div className="flex shrink-0 items-center gap-2">{end}</div> : null}
      </div>

      <div className="flex min-h-6 min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-0.5 type-small text-muted-foreground">
        <span className="flex min-w-0 items-center gap-2">
          <span id={`${id}-n`} role="status" className="type-num font-semibold text-foreground">
            {countLine(shown, total, noun)}
          </span>
          {words ? <span className="min-w-0 [overflow-wrap:anywhere]">{words}</span> : null}
          {narrowed || filtersOn(groups, values).length ? (
            <button
              type="button"
              onClick={() => {
                onClear();
                if (more && filtersOn(more.groups, more.values).length) more.onApply(clearedFilters(more.groups, more.values));
              }}
              className="-my-3 inline-flex h-11 min-w-11 items-center rounded px-1 font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring lg:pointer-fine:-my-1 lg:pointer-fine:h-8">
              Clear
            </button>
          ) : null}
        </span>
        {note ? <span className="min-w-0 type-num [overflow-wrap:anywhere]">{note}</span> : null}
      </div>
    </div>
  );
}

/**
 * The state behind a ListFinder: the query, the chip, the rows left, and the
 * numbers on each chip. `chips` should be a constant (defined outside the
 * component) so the rows are not worked out again on every render.
 */
export function useListFind<T>({
  items,
  person,
  chips,
  defaultChip,
  initial,
  url = true,
  keys,
  keep,
}: {
  items: readonly T[];
  person: (item: T) => FindPerson;
  chips?: readonly FindChip<T>[];
  /** The chip that means "no filter" (the first one when left out). */
  defaultChip?: string;
  /** What the address bar held when the page was built (pass the page's searchParams). */
  initial?: { query?: string | null; chip?: string | null };
  /** Mirror the state to the address (replace, so Back leaves the page). */
  url?: boolean;
  keys?: { query: string; chip: string };
  /** Rows that stay on screen whatever the filters say. */
  keep?: (item: T) => boolean;
}) {
  const none = defaultChip ?? chips?.[0]?.id ?? "";
  const [query, setQuery] = React.useState(() => (initial?.query ?? "").slice(0, 80));
  const [chip, setChip] = React.useState(() => chipFrom(initial?.chip, chips ?? [], none));
  const inputRef = React.useRef<HTMLInputElement>(null);
  // Typing stays instant; the long list catches up a beat later.
  const slowQuery = React.useDeferredValue(query);

  const rows = React.useMemo(() => findIn(items, { query: slowQuery, chip, chips, person, keep }), [items, slowQuery, chip, chips, person, keep]);
  const counts = React.useMemo(() => (chips ? chipCounts(items, chips) : {}), [items, chips]);

  const qKey = keys?.query ?? "q";
  const cKey = keys?.chip ?? "show";
  const first = React.useRef(true);
  React.useEffect(() => {
    if (!url) return;
    if (first.current) {
      first.current = false;
      return;
    }
    const t = window.setTimeout(() => {
      const next = findUrl(window.location.pathname, window.location.search.slice(1), { query, chip, defaultChip: none }, { query: qKey, chip: cKey });
      if (next !== window.location.pathname + window.location.search) window.history.replaceState(null, "", next);
    }, 250);
    return () => window.clearTimeout(t);
  }, [url, query, chip, none, qKey, cKey]);

  const clear = React.useCallback(() => {
    setQuery("");
    setChip(none);
  }, [none]);
  const focus = React.useCallback(() => inputRef.current?.focus(), []);
  const narrowed = query.trim() !== "" || chip !== none;

  return {
    query,
    setQuery,
    chip,
    setChip,
    rows,
    counts,
    total: items.length,
    narrowed,
    clear,
    focus,
    /** Spread onto <ListFinder>. */
    bar: {
      query,
      onQuery: setQuery,
      chips: chips?.map((c) => ({ id: c.id, label: c.label, count: counts[c.id] })),
      chip,
      onChip: setChip,
      noChip: none,
      shown: rows.length,
      total: items.length,
      narrowed,
      onClear: clear,
      inputRef,
    } satisfies Partial<ListFinderProps>,
  };
}
