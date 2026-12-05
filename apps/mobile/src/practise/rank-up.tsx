import { ArrowUp } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";

import { T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { prefs } from "@/lib/storage";
import { Burst, presets, RollingNumber } from "@/motion";
import { space, useTheme } from "@/theme";

/** Where the student stood the last time they looked at a board, on this phone. */
export type RankSeen = { period: string; rank: number };

/**
 * Places gained since the last look, or 0. Only inside the same period (a new
 * week starts everyone again, so last week's place says nothing), and only
 * for a move up: a drop is never announced.
 */
export function rankGain(prev: RankSeen | null, period: string, rank: number | null | undefined): number {
  if (!prev || !rank || rank < 1 || prev.period !== period) return 0;
  return prev.rank > rank ? prev.rank - rank : 0;
}

/**
 * Remembers the student's place on a board and returns how many places they
 * have climbed since they last opened it (0 while loading, the first time, in
 * a new period, or when they have not moved up). Pass `rank` null until the
 * board has loaded.
 */
export function useRankUp(board: string, period: string | null | undefined, rank: number | null | undefined): number {
  const [gain, setGain] = React.useState<{ key: string; places: number } | null>(null);
  const key = `${board}|${period ?? ""}|${rank ?? ""}`;
  React.useEffect(() => {
    if (!period || !rank || rank < 1) return;
    let live = true;
    const store = `vibha.rank.${board}`;
    void (async () => {
      const raw = await prefs.get(store).catch(() => null);
      let prev: RankSeen | null = null;
      try {
        const v: unknown = raw ? JSON.parse(raw) : null;
        if (v && typeof v === "object" && typeof (v as RankSeen).period === "string" && typeof (v as RankSeen).rank === "number") prev = v as RankSeen;
      } catch {
        prev = null;
      }
      if (!prev || prev.period !== period || prev.rank !== rank) await prefs.set(store, JSON.stringify({ period, rank })).catch(() => undefined);
      const places = rankGain(prev, period, rank);
      if (live && places > 0) setGain({ key, places });
    })();
    return () => {
      live = false;
    };
  }, [board, period, rank, key]);
  return gain && gain.key === key ? gain.places : 0;
}

/**
 * "Up 2 places since you last looked", on the blue field under the student's
 * place: a lime square with an arrow lands with a small burst of square
 * sparks and one success haptic, and the number rolls up. Shown once per
 * climb. Takes no touches. Reduce Motion: simply there, the haptic still plays.
 */
export function RankUp({ places, testID = "rank-up" }: { places: number; testID?: string }) {
  const c = useTheme();
  const reduce = useReducedMotion();
  React.useEffect(() => {
    if (places > 0) haptic.success();
  }, [places]);
  if (places <= 0) return null;
  const words = `${places === 1 ? "place" : "places"} since you last looked`;
  return (
    <Animated.View testID={testID} pointerEvents="none" entering={reduce ? undefined : presets.reveal()} accessible accessibilityRole="text" accessibilityLiveRegion="polite" accessibilityLabel={`Up ${places} ${words}`} style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
      <View style={{ width: 28, height: 28, alignItems: "center", justifyContent: "center" }}>
        <Animated.View entering={reduce ? undefined : presets.drop(120)} style={{ width: 24, height: 24, backgroundColor: c.lime, borderWidth: 2, borderColor: c.onLime, alignItems: "center", justifyContent: "center" }}>
          <ArrowUp size={14} color={c.onLime} strokeWidth={3} />
        </Animated.View>
        <Burst fire={1} count={6} reach={22} size={4} />
      </View>
      <View style={{ flexDirection: "row", alignItems: "baseline", gap: space[1], flex: 1, flexWrap: "wrap" }}>
        <T v="small" tone="onField">
          Up
        </T>
        <RollingNumber value={places} v="small" tone="onField" />
        <T v="small" tone="onField">
          {words}
        </T>
      </View>
    </Animated.View>
  );
}
