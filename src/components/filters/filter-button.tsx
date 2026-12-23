"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ListFilter } from "lucide-react";
import { Popover } from "radix-ui";

import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { clearedFilters, filterLine, filtersOn, realGroups, valueOf, type FilterGroup, type FilterValues } from "@/lib/filters/filters";
import { cn } from "@/lib/utils";

/**
 * The one way to filter a list: a small Filter button (with a number when
 * filters are on) that opens the choices, as a sheet on phones and a small
 * panel on computers. Nothing changes until Apply. Then the page is clean
 * again and one short line says what is on ("Evening, Batch 2"), with Clear.
 *
 *   <Filters groups={groups} values={values} onApply={setValues} />   button and line together
 *   <FilterButton .../> and <FilterLine .../>                         placed apart (beside a search box)
 *   <UrlFilters groups={groups} />                                    kept in the address, for server pages
 *
 * A choice of only two that is used every time stays a slim switch (TabRow).
 * Not for tabs, a Morning or Evening switch on one day, answers or forms.
 */

export type FilterProps = {
  groups: readonly FilterGroup[];
  values: FilterValues;
  onApply: (next: FilterValues) => void;
};

/** The plain rectangle button of the filter parts (44px on touch). */
const btn =
  "ds-press inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border-[1.5px] bg-transparent px-4 type-small font-semibold outline-none transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] focus-visible:ring-2 focus-visible:ring-ring";

const WIDE = "(min-width: 768px)";
const media = () => (typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(WIDE) : null);
function onMedia(l: () => void) {
  const m = media();
  m?.addEventListener?.("change", l);
  return () => m?.removeEventListener?.("change", l);
}
const isWide = () => media()?.matches ?? true;

export function FilterButton({
  groups: all,
  values,
  onApply,
  compact = false,
  className,
}: FilterProps & {
  /** Icon only on phones (another control sits in the same row). */
  compact?: boolean;
  className?: string;
}) {
  const wide = React.useSyncExternalStore(onMedia, isWide, () => true);
  const [open, setOpen] = React.useState(false);
  const groups = realGroups(all);
  if (!groups.length) return null;
  const on = filtersOn(groups, values);

  const button = (
    <button
      type="button"
      data-filter-button
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-label={on.length ? `Filter, ${on.length} on: ${filterLine(groups, values)}` : "Filter"}
      onClick={wide ? undefined : () => setOpen(true)}
      className={cn(btn, "border-[var(--ds-card-line)] px-3 hover:border-foreground/60 hover:bg-[var(--ds-tint)] lg:min-h-9", on.length > 0 && "border-foreground", className)}
    >
      <ListFilter aria-hidden className="size-4 shrink-0" />
      <span className={cn(compact && "max-sm:hidden")}>Filter</span>
      {on.length ? <span className="type-num grid h-5 min-w-5 place-items-center rounded-full bg-foreground px-1 text-xs text-background">{on.length}</span> : null}
    </button>
  );
  const panel = (
    <FilterPanel
      groups={groups}
      values={values}
      onApply={(next) => {
        setOpen(false);
        onApply(next);
      }}
    />
  );

  if (!wide) {
    return (
      <>
        {button}
        <MobileBottomSheet open={open} onOpenChange={setOpen} title="Filter">
          {panel}
        </MobileBottomSheet>
      </>
    );
  }
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>{button}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={6}
          collisionPadding={12}
          aria-label="Filter"
          className="z-50 max-h-(--radix-popover-content-available-height) w-80 max-w-[calc(100vw-1.5rem)] origin-(--radix-popover-content-transform-origin) overflow-y-auto rounded-[var(--ds-radius)] border-[1.5px] border-foreground bg-popover px-4 pt-4 text-popover-foreground outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
        >
          {panel}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** Past this many choices a group is a drop-down, so the panel stays short. */
const LONG = 10;
const field = "h-11 w-full min-w-0 rounded-md border border-[var(--ds-card-line)] bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-sm";

/** The open choices. It mounts afresh each time it opens, so a closed panel forgets what was not applied. */
function FilterPanel({ groups, values, onApply }: FilterProps) {
  const id = React.useId();
  const [draft, setDraft] = React.useState<FilterValues>(() => ({ ...values, ...Object.fromEntries(groups.map((g) => [g.id, valueOf(g, values)])) }));
  const pick = (g: FilterGroup, v: string) => setDraft((d) => ({ ...d, [g.id]: v }));
  const any = filtersOn(groups, draft).length > 0 || filtersOn(groups, values).length > 0;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        // The panel can sit inside a page's own form: this Apply is not that form's.
        e.stopPropagation();
        onApply(draft);
      }}
      className="flex min-w-0 flex-col gap-5"
    >
      {groups.map((g) =>
        g.kind === "day" ? (
          <label key={g.id} className="flex min-w-0 flex-col gap-2">
            <span className="type-small font-semibold">{g.label}</span>
            <input type="date" value={valueOf(g, draft)} onChange={(e) => pick(g, e.target.value)} className={field} />
          </label>
        ) : g.options.length > LONG ? (
          <label key={g.id} className="flex min-w-0 flex-col gap-2">
            <span className="type-small font-semibold">{g.label}</span>
            <select value={valueOf(g, draft)} onChange={(e) => pick(g, e.target.value)} className={field}>
              {g.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.count === undefined ? o.label : `${o.label} (${o.count})`}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <fieldset key={g.id} className="min-w-0">
            <legend className="mb-2 type-small font-semibold">{g.label}</legend>
            <div className="flex min-w-0 flex-wrap gap-2">
              {g.options.map((o) => (
                <label
                  key={o.value}
                  className="relative inline-flex min-h-11 min-w-0 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] border-[var(--ds-card-line)] px-3.5 type-small font-semibold transition-colors duration-[var(--ds-state)] hover:border-foreground has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 lg:min-h-9"
                >
                  <input type="radio" name={`${id}-${g.id}`} value={o.value} checked={valueOf(g, draft) === o.value} onChange={() => pick(g, o.value)} className="sr-only" />
                  {o.dot ? <span aria-hidden className="size-2.5 shrink-0 rounded-full ring-1 ring-current" style={{ background: o.dot }} /> : null}
                  <span className="min-w-0 [overflow-wrap:anywhere]">{o.label}</span>{" "}
                  {o.count !== undefined ? <span className="type-num font-medium opacity-75">{o.count}</span> : null}
                </label>
              ))}
            </div>
          </fieldset>
        ),
      )}
      <div className="sticky bottom-0 -mx-4 flex gap-2 border-t border-[var(--ds-hairline)] bg-popover px-4 py-3">
        <button type="submit" className={cn(btn, "flex-1 border-foreground bg-foreground text-background hover:opacity-90")}>
          Apply
        </button>
        <button type="button" disabled={!any} onClick={() => onApply(clearedFilters(groups, values))} className={cn(btn, "border-transparent hover:bg-[var(--ds-tint)] disabled:opacity-40")}>
          Clear
        </button>
      </div>
    </form>
  );
}

/** What is on, in a few words, with one tap to clear. Nothing at all when no filter is on. */
export function FilterLine({ groups, values, onApply, className }: FilterProps & { className?: string }) {
  const real = realGroups(groups);
  const words = filterLine(real, values);
  if (!words) return null;
  return (
    <p data-filter-line className={cn("flex min-w-0 items-center gap-1 type-small", className)}>
      <span className="min-w-0 font-semibold [overflow-wrap:anywhere]">{words}</span>
      {filtersOn(real, values).length ? <button
        type="button"
        aria-label="Clear the filter"
        onClick={() => onApply(clearedFilters(real, values))}
        className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded px-2 font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring lg:min-h-9"
      >
        Clear
      </button> : null}
    </p>
  );
}

/** The button with its line beside it. `end` sits at the far side (a count, another control). */
export function Filters({ className, end, ...props }: FilterProps & { className?: string; end?: React.ReactNode }) {
  if (!realGroups(props.groups).length && !end) return null;
  return (
    <div className={cn("flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1", className)}>
      <FilterButton {...props} />
      <FilterLine {...props} />
      {end ? <div className="ml-auto min-w-0">{end}</div> : null}
    </div>
  );
}

/** The next address: a group at its "not filtered" choice leaves no trace; `reset` params are dropped. */
export function filterQuery(current: string, groups: readonly FilterGroup[], next: FilterValues, reset: readonly string[] = []): string {
  const p = new URLSearchParams(current);
  for (const g of groups) p.delete(g.id);
  for (const g of filtersOn(groups, next)) p.set(g.id, valueOf(g, next));
  for (const k of reset) p.delete(k);
  return p.toString();
}

type UrlFilterProps = {
  /** Each group's id is its parameter in the address. */
  groups: readonly FilterGroup[];
  /** Parameters dropped when the filter changes (an opened row, a page number). */
  reset?: readonly string[];
  className?: string;
  end?: React.ReactNode;
};

/** Filters kept in the address, so Back, a reload and a shared link all keep them. Works from a server page. */
export function UrlFilters(props: UrlFilterProps) {
  return (
    <React.Suspense fallback={<div aria-hidden className={cn("h-11", props.className)} />}>
      <UrlFiltersInner {...props} />
    </React.Suspense>
  );
}

function UrlFiltersInner({ groups, reset = ["id", "page"], className, end }: UrlFilterProps) {
  const { values, apply } = useUrlFilters(groups, reset);
  return <Filters groups={groups} values={values} onApply={apply} className={className} end={end} />;
}

/** The values from the address and the way to change them. Needs a Suspense boundary on static pages. */
export function useUrlFilters(groups: readonly FilterGroup[], reset: readonly string[] = ["id", "page"]) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const values = Object.fromEntries(groups.map((g) => [g.id, valueOf(g, { [g.id]: sp.get(g.id) ?? noneText })]));
  function apply(next: FilterValues) {
    const q = filterQuery(window.location.search.slice(1), groups, next, reset);
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  }
  return { values, apply };
}
/** A value no option uses, so a missing parameter reads as "not filtered". */
const noneText = "\u0000";
