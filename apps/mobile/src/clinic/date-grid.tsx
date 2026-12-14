import * as React from "react";
import { View } from "react-native";

import { T } from "@/ds";
import { Press } from "@/motion";
import { space, useTheme } from "@/theme";
import { addDays, dateLabel } from "./logic";

/**
 * A month grid over a round's dates (Monday first). Only the dates in `open`
 * can be tapped; the rest are greyed. Tapping toggles a date. When `limit` is
 * reached a new date is refused and `onLimit` is called, so the screen can
 * say so. No count is shown.
 */

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const HEAD = ["M", "T", "W", "T", "F", "S", "S"];

/** Monday-first weekday index (0 Monday to 6 Sunday). */
const mondayIndex = (date: string) => (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;

/** The months the range touches, each as weeks of 7 cells (null = blank). */
export function monthWeeks(from: string, to: string): { key: string; title: string; weeks: (string | null)[][] }[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || to < from) return [];
  const out: { key: string; title: string; weeks: (string | null)[][] }[] = [];
  let first = `${from.slice(0, 7)}-01`;
  // At most 13 months, so a bad answer can never draw forever.
  for (let n = 0; n < 13 && first <= to; n++) {
    const [y = 2000, m = 1] = first.split("-").map(Number);
    const cells: (string | null)[] = Array.from({ length: mondayIndex(first) }, () => null);
    for (let d = first; d.slice(0, 7) === first.slice(0, 7); d = addDays(d, 1)) cells.push(d);
    while (cells.length % 7) cells.push(null);
    const weeks: (string | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    out.push({ key: first.slice(0, 7), title: `${MONTHS[m - 1]} ${y}`, weeks });
    first = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
  }
  return out;
}

export function DateGrid({ from, to, open, picked, onChange, limit, onLimit, disabled, testID = "date-grid" }: { from: string; to: string; open: string[]; picked: string[]; onChange: (next: string[]) => void; limit?: number; onLimit?: () => void; disabled?: boolean; testID?: string }) {
  const c = useTheme();
  const can = React.useMemo(() => new Set(open), [open]);
  const months = React.useMemo(() => monthWeeks(from, to), [from, to]);
  const toggle = (d: string) => {
    if (picked.includes(d)) return onChange(picked.filter((x) => x !== d));
    if (limit !== undefined && picked.length >= limit) return onLimit?.();
    onChange([...picked, d].sort());
  };
  return (
    <View style={{ gap: space[4] }} testID={testID}>
      {months.map((mo) => (
        <View key={mo.key} style={{ gap: space[1] }}>
          <T v="small" tone="muted" accessibilityRole="header">
            {mo.title}
          </T>
          <View style={{ flexDirection: "row" }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            {HEAD.map((h, i) => (
              <T key={i} v="caption" tone="faint" center style={{ flex: 1 }}>
                {h}
              </T>
            ))}
          </View>
          {mo.weeks.map((w, wi) => (
            <View key={wi} style={{ flexDirection: "row" }}>
              {w.map((d, i) => {
                if (!d) return <View key={i} style={{ flex: 1, aspectRatio: 1 }} />;
                const tappable = can.has(d) && !disabled;
                const on = picked.includes(d);
                const day = Number(d.slice(8));
                if (!can.has(d))
                  return (
                    <View key={d} style={{ flex: 1, aspectRatio: 1, alignItems: "center", justifyContent: "center" }} importantForAccessibility="no" accessibilityElementsHidden>
                      <T v="small" tone="faint" num>
                        {day}
                      </T>
                    </View>
                  );
                return (
                  <Press
                    key={d}
                    testID={`${testID}-${d}`}
                    accessibilityRole="checkbox"
                    accessibilityLabel={`${dateLabel(d, true)}, ${on ? "away" : "can come"}`}
                    accessibilityState={{ checked: on, disabled: !tappable }}
                    disabled={!tappable}
                    feel="select"
                    scale={0.9}
                    onPress={() => toggle(d)}
                    hitSlop={2}
                    style={{ flex: 1, aspectRatio: 1, padding: 2 }}
                    innerStyle={{ flex: 1, borderRadius: 999, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: on ? c.ink : c.cardLine, backgroundColor: on ? c.ink : "transparent" }}
                  >
                    <T v="small" num style={{ color: on ? c.bg : c.ink }}>
                      {day}
                    </T>
                  </Press>
                );
              })}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

/** The away dates in a few words, for a summary line. */
export const awayWords = (ds: string[]) => ds.map((d) => dateLabel(d)).join(", ");
