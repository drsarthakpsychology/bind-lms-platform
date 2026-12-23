import * as React from "react";
import { View } from "react-native";

import { T } from "@/ds";
import { Enter } from "@/motion";
import { layout, space, useTheme } from "@/theme";

/**
 * How the whole batch did on today's case, shown after the student has
 * answered: one bar cut into shares, theirs marked. Shares only, never a number
 * of students. Same rule as the website (src/lib/games/daily/engine.ts batchShares).
 */
export type BatchToday = { played: number; solved: number; within3: number; scope: "batch" | "everyone"; mine?: "quick" | "solved" | "missed" | null };

/** Fewer finished than this and nothing is shown: a share of three people points at them. */
export const MIN_FOR_SHARES = 5;

export function batchShares(s: Pick<BatchToday, "played" | "solved" | "within3">): { quick: number; solved: number; missed: number } | null {
  if (!(s.played >= MIN_FOR_SHARES)) return null;
  const quick = Math.round((s.within3 / s.played) * 100);
  const missed = Math.round(((s.played - s.solved) / s.played) * 100);
  return { quick, missed, solved: Math.max(0, 100 - quick - missed) };
}

/** `stats` comes from the server as it is (an older one may leave parts out). */
export function BatchResult({ stats }: { stats: unknown }) {
  const c = useTheme();
  const b = stats as BatchToday | null | undefined;
  if (!b || typeof b !== "object" || typeof b.played !== "number") return null;
  const s = batchShares(b);
  if (!s)
    return (
      <T v="small" tone="muted" testID="batch-result-wait">
        Your batch&apos;s result shows here once more of them have finished today&apos;s case.
      </T>
    );
  const parts = [
    { id: "quick" as const, label: "Solved early", bg: c.brand },
    { id: "solved" as const, label: "Solved", bg: c.areas.practise.wash, line: c.accent },
    { id: "missed" as const, label: "Not solved", bg: c.hairline },
  ];
  return (
    <View testID="batch-result" style={{ gap: space[3] }}>
      <T v="bodyStrong">{b.scope === "batch" ? "Your batch today" : "Everyone today"}</T>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: "row", gap: 3, height: 36, borderRadius: layout.radius, overflow: "hidden" }}>
        {parts.map((p, i) =>
          s[p.id] > 0 ? (
            <Enter key={p.id} i={i + 2} style={{ flexGrow: s[p.id], flexBasis: 0, minWidth: 6 }}>
              <View style={{ height: 36, borderRadius: 4, backgroundColor: p.bg, borderWidth: p.line ? 1.5 : 0, borderColor: p.line }} />
            </Enter>
          ) : null,
        )}
      </View>
      <View style={{ flexDirection: "row", gap: space[3] }}>
        {parts.map((p) => (
          <View key={p.id} accessible accessibilityLabel={`${p.label}: ${s[p.id]} percent${b.mine === p.id ? ". You are here" : ""}`} style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: p.bg, borderWidth: p.line ? 1.5 : 0, borderColor: p.line }} />
              <T v="h3" num>
                {`${s[p.id]}%`}
              </T>
            </View>
            <T v="small">{p.label}</T>
            {b.mine === p.id ? (
              <T v="small" tone="link">
                You are here
              </T>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}
