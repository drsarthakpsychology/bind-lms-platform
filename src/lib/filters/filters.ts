/**
 * The plain rules behind the small Filter button (src/components/filters and
 * apps/mobile/src/ds/filter.tsx). No React and no browser here; the app keeps
 * a copy with the same names (apps/mobile/src/ds/filter-rules.ts).
 */

export type FilterChoice = { value: string; label: string; count?: number; /** A small dot in this colour before the name (a medicine family). */ dot?: string };

export type FilterGroup = {
  /** The key of this group in the picked values (and in the address, for UrlFilters). */
  id: string;
  /** Plain name above the choices: "Batch", "Time of day", "Order". */
  label: string;
  /** Empty for a day group. */
  options: readonly FilterChoice[];
  /** "day": a date box instead of choices (the value is YYYY-MM-DD, or empty). */
  kind?: "day";
  /** The choice that means "not filtered". The first option when left out. */
  none?: string;
  /** Name the choice in the line even when it is the normal one, because it already narrows the list ("Waiting"). */
  say?: boolean;
};

export type FilterValues = Record<string, string>;

const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** "3 Dec 2026", the same on the server and in the browser. */
const dayText = (v: string) => new Date(`${v}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const noneOf = (g: FilterGroup): string => g.none ?? g.options[0]?.value ?? "";

/** The picked value of a group, or its "not filtered" choice when the value is missing or unknown. */
export function valueOf(g: FilterGroup, values: FilterValues): string {
  const v = values[g.id];
  if (g.kind === "day") return v && DAY.test(v) ? v : "";
  return v !== undefined && g.options.some((o) => o.value === v) ? v : noneOf(g);
}

/** The groups that are narrowing (or reordering) the list right now. */
export function filtersOn(groups: readonly FilterGroup[], values: FilterValues): FilterGroup[] {
  return groups.filter((g) => valueOf(g, values) !== noneOf(g));
}

/** "Evening, Batch 2", or nothing when no filter is on. */
export function filterLine(groups: readonly FilterGroup[], values: FilterValues): string {
  return groups
    .filter((g) => g.say || valueOf(g, values) !== noneOf(g))
    .map((g) => (g.kind === "day" ? `${g.label} ${dayText(valueOf(g, values))}` : g.options.find((o) => o.value === valueOf(g, values))?.label ?? ""))
    .filter(Boolean)
    .join(", ");
}

/** Every group back to "not filtered". Other keys are left alone. */
export function clearedFilters(groups: readonly FilterGroup[], values: FilterValues = {}): FilterValues {
  return { ...values, ...Object.fromEntries(groups.map((g) => [g.id, noneOf(g)])) };
}

/** A group with one choice is no choice: it is not shown. */
export function realGroups(groups: readonly FilterGroup[]): FilterGroup[] {
  return groups.filter((g) => g.kind === "day" || g.options.length > 1);
}
