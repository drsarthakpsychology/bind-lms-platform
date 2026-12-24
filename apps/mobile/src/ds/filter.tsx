/**
 * The one way to filter a list (the website's src/components/filters): a small
 * Filter button, with a number when filters are on, that opens the choices in
 * a sheet. Nothing changes until Apply; then the screen is clean again and one
 * short line says what is on ("Evening, Batch 2") with one tap to clear.
 *
 *   <Filters testID="lab" groups={[filterGroup({ label: "Batch", value, onChange, options })]} />
 *   <FilterRow groups={groups}><SearchField ... /></FilterRow>   beside a search box, the line under both
 *
 * A choice of only two that is used every time stays a slim switch (TabRow).
 * Not for tabs, a Morning or Evening switch on one day, answers or forms.
 */
import { ListFilter } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { Press } from "@/motion";
import { layout, space, useTheme } from "@/theme";
import { Button } from "./button";
import { Chips } from "./parts";
import { Sheet } from "./sheet";
import { T } from "./text";

type Option = { id: string; name: string; count?: number; mark?: React.ReactNode };
export type FilterGroup = {
  /** Plain name above the choices: "Batch", "Order". */
  label: string;
  value: string;
  /** Called on Apply or Clear, only when the choice changed. */
  onChange: (v: string) => void;
  options: Option[];
  /** The choice that means "not filtered" (the first when left out). */
  none?: string;
  /** Name the choice in the line even when it is the normal one, because it already narrows the list ("Waiting"). */
  say?: boolean;
  testID?: string;
};

/** One group, checked against its own choices' type ("" | "live" | "off"). */
export function filterGroup<V extends string>(g: { label: string; value: V; onChange: (v: V) => void; options: { id: V; name: string; count?: number; mark?: React.ReactNode }[]; none?: V; say?: boolean; testID?: string }): FilterGroup {
  return g as unknown as FilterGroup;
}

const noneOf = (g: FilterGroup) => g.none ?? g.options[0]?.id ?? "";
const valueOf = (g: FilterGroup) => (g.options.some((o) => o.id === g.value) ? g.value : noneOf(g));
/** A group with one choice is no choice. */
const real = (groups: FilterGroup[]) => groups.filter((g) => g.options.length > 1);
const on = (groups: FilterGroup[]) => real(groups).filter((g) => valueOf(g) !== noneOf(g));

/** How many filters are on. */
export const filtersOn = (groups: FilterGroup[]): number => on(groups).length;

/** "Evening, Batch 2", or nothing when no filter is on. */
export function filterLine(groups: FilterGroup[]): string {
  return real(groups)
    .filter((g) => g.say || valueOf(g) !== noneOf(g))
    .map((g) => g.options.find((o) => o.id === valueOf(g))?.name ?? "")
    .filter(Boolean)
    .join(", ");
}

export function clearFilters(groups: FilterGroup[]): void {
  for (const g of on(groups)) g.onChange(noneOf(g));
}

export function FilterButton({ groups, testID = "filter" }: { groups: FilterGroup[]; testID?: string }) {
  const c = useTheme();
  const [open, setOpen] = React.useState(false);
  // A fresh panel each time it opens: what was not applied is forgotten.
  const [turn, setTurn] = React.useState(0);
  const shown = real(groups);
  if (!shown.length) return null;
  const n = on(shown).length;
  return (
    <>
      <Press
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={n ? `Filter, ${n} on: ${filterLine(shown)}` : "Filter"}
        accessibilityHint="Opens the choices"
        onPress={() => {
          setTurn((t) => t + 1);
          setOpen(true);
        }}
        style={{ minHeight: layout.target, paddingHorizontal: space[3], borderRadius: layout.radius, borderWidth: 1.5, borderColor: n ? c.ink : c.cardLine, backgroundColor: c.card, flexDirection: "row", alignItems: "center", gap: space[2] }}
      >
        <ListFilter size={18} color={c.ink} />
        <T v="small">Filter</T>
        {n ? (
          <View style={{ minWidth: 20, minHeight: 20, paddingHorizontal: space[1], borderRadius: 999, alignItems: "center", justifyContent: "center", backgroundColor: c.ink }}>
            <T v="caption" num style={{ color: c.bg }}>
              {n}
            </T>
          </View>
        ) : null}
      </Press>
      <Sheet open={open} onClose={() => setOpen(false)} title="Filter" testID={`${testID}-sheet`}>
        <Panel key={turn} groups={shown} onDone={() => setOpen(false)} testID={testID} />
      </Sheet>
    </>
  );
}

function Panel({ groups, onDone, testID }: { groups: FilterGroup[]; onDone: () => void; testID: string }) {
  const [draft, setDraft] = React.useState(() => groups.map(valueOf));
  const any = groups.some((g, i) => draft[i] !== noneOf(g) || valueOf(g) !== noneOf(g));
  return (
    <View style={{ gap: space[5] }}>
      {groups.map((g, i) => (
        <View key={g.label} style={{ gap: space[1] }}>
          <T v="small" tone="muted">
            {g.label}
          </T>
          <Chips label={g.label} value={draft[i] ?? ""} onChange={(v) => setDraft((d) => d.map((x, j) => (j === i ? v : x)))} options={g.options} testID={g.testID ?? `${testID}-${i}`} />
        </View>
      ))}
      <View style={{ gap: space[2] }}>
        <Button
          full
          label="Apply"
          testID={`${testID}-apply`}
          onPress={() => {
            onDone();
            groups.forEach((g, i) => {
              const v = draft[i];
              if (v !== undefined && v !== valueOf(g)) g.onChange(v);
            });
          }}
        />
        {any ? (
          <Button
            kind="text"
            full
            label="Clear"
            testID={`${testID}-reset`}
            onPress={() => {
              onDone();
              clearFilters(groups);
            }}
          />
        ) : null}
      </View>
    </View>
  );
}

/** What is on, in a few words, with one tap to clear. Nothing when no filter is on. */
export function FilterLine({ groups, testID = "filter" }: { groups: FilterGroup[]; testID?: string }) {
  const words = filterLine(groups);
  if (!words) return null;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space[2], flexShrink: 1, minWidth: 0 }}>
      <T v="small" testID={`${testID}-line`} style={{ flexShrink: 1 }}>
        {words}
      </T>
      {filtersOn(groups) ? <Press testID={`${testID}-clear`} accessibilityRole="button" accessibilityLabel="Clear the filter" onPress={() => clearFilters(groups)} style={{ minHeight: layout.target, minWidth: layout.target, alignItems: "center", justifyContent: "center" }}>
        <T v="small" tone="link">
          Clear
        </T>
      </Press> : null}
    </View>
  );
}

/** The button with its line beside it. */
export function Filters({ groups, testID = "filter" }: { groups: FilterGroup[]; testID?: string }) {
  if (!real(groups).length) return null;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
      <FilterButton groups={groups} testID={testID} />
      <FilterLine groups={groups} testID={testID} />
    </View>
  );
}

/** A search box with the button beside it, and the line under both. */
export function FilterRow({ groups, testID = "filter", children }: { groups: FilterGroup[]; testID?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: space[1] }}>
      <View style={{ flexDirection: "row", alignItems: "flex-end", gap: space[2] }}>
        <View style={{ flex: 1, minWidth: 0 }}>{children}</View>
        <FilterButton groups={groups} testID={testID} />
      </View>
      <FilterLine groups={groups} testID={testID} />
    </View>
  );
}
