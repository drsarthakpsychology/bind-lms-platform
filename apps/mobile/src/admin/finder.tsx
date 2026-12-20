/**
 * The shared finder for long admin lists: a search box, one row of chips with
 * their counts, and one count line ("32 of 150" with Clear once the list is
 * narrowed). The rules are in ./find.ts (the same as the website's finder).
 *
 * Put it in the screen's pinned place so it never scrolls away:
 *   const find = useListFind({ items, person, chips });
 *   <Pinned><ListFinder find={find} chips={CHIPS} placeholder="Find a student" /></Pinned>
 * and draw `find.rows`. Results never animate (people type here all day).
 */
import * as React from "react";
import { View } from "react-native";

import { T } from "@/ds";
import { Press } from "@/motion";
import { space } from "@/theme";
import { chipCounts, chipFrom, countLine, findIn, fold, type FindChip, type FindPerson } from "./find";
import { FilterChips, SearchBox } from "./kit";

export type ListFind<T> = {
  query: string;
  setQuery: (q: string) => void;
  chip: string;
  setChip: (id: string) => void;
  /** The rows to draw, in the order given. */
  rows: T[];
  /** How many rows each chip holds, over the whole list. */
  counts: Record<string, number>;
  total: number;
  /** Something is typed or a chip other than the first is picked. */
  narrowed: boolean;
  clear: () => void;
};

/**
 * The finder's state for one list. `person` and `chips` must not change
 * between draws (define them outside the component), or every draw filters
 * the whole list again.
 */
export function useListFind<T>({ items, person, chips, defaultChip, initial }: { items: readonly T[]; person: (item: T) => FindPerson; chips?: readonly FindChip<T>[]; defaultChip?: string; initial?: { query?: string | null; chip?: string | null } }): ListFind<T> {
  const first = defaultChip ?? chips?.[0]?.id ?? "all";
  const [query, setQuery] = React.useState(initial?.query ?? "");
  const [chip, setChip] = React.useState(() => (chips ? chipFrom(initial?.chip, chips, first) : first));
  // Typing stays quick on a slow phone: the box shows each letter at once, the list follows.
  const typed = React.useDeferredValue(query);
  const rows = React.useMemo(() => findIn(items, { query: typed, chip, chips, person }), [items, typed, chip, chips, person]);
  const counts = React.useMemo(() => (chips ? chipCounts(items, chips) : {}), [items, chips]);
  const clear = React.useCallback(() => {
    setQuery("");
    setChip(first);
  }, [first]);
  return { query, setQuery, chip, setChip, rows, counts, total: items.length, narrowed: !!fold(query) || chip !== first, clear };
}

export function ListFinder<T>({ find, chips, placeholder, label, noun, line, right, onSubmit, testID = "finder" }: {
  find: ListFind<T>;
  chips?: readonly FindChip<T>[];
  placeholder: string;
  /** For screen readers; the placeholder when left out. */
  label?: string;
  noun?: { one: string; many: string };
  /** The count line while nothing is narrowed ("98 of 150 came"); "150 students" when left out. */
  line?: string;
  /** One small thing at the end of the count line (a link). */
  right?: React.ReactNode;
  /** The keyboard's Search key. */
  onSubmit?: () => void;
  testID?: string;
}) {
  return (
    <View style={{ gap: space[2] }}>
      <View style={{ flexDirection: "row" }}>
        <SearchBox value={find.query} onChange={find.setQuery} placeholder={placeholder} label={label ?? placeholder} onSubmit={onSubmit} testID={`${testID}-search`} />
      </View>
      {chips?.length ? <FilterChips label="Show" value={find.chip} onChange={find.setChip} testID={`${testID}-chips`} options={chips.map((c) => ({ id: c.id, name: c.label, count: find.counts[c.id] }))} /> : null}
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[3], minHeight: 24 }}>
        <T v="caption" tone="muted" num accessibilityLiveRegion="polite" testID={`${testID}-count`} style={{ flex: 1 }}>
          {find.narrowed ? countLine(find.rows.length, find.total, noun) : (line ?? countLine(find.total, find.total, noun))}
        </T>
        {right}
        {find.narrowed ? (
          <Press testID={`${testID}-clear`} accessibilityRole="button" accessibilityLabel="Clear the search and filters" onPress={find.clear} hitSlop={12} style={{ minHeight: 24, justifyContent: "center" }}>
            <T v="small" tone="link">
              Clear
            </T>
          </Press>
        ) : null}
      </View>
    </View>
  );
}

/** A small link for the end of the finder's count line. */
export function FinderLink({ label, onPress, testID }: { label: string; onPress: () => void; testID?: string }) {
  return (
    <Press testID={testID} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={12} style={{ minHeight: 24, justifyContent: "center" }}>
      <T v="small" tone="link">
        {label}
      </T>
    </Press>
  );
}
