import * as React from "react";
import { View } from "react-native";

import type { Journey, JourneyStat } from "@/api/contract";
import { useJourney } from "@/api/learn";
import { Block, BlockGrid, RowsSkeleton, Screen, T } from "@/ds";
import { Enter } from "@/motion";
import { space } from "@/theme";
import { Load, StatStone } from "./parts";

/**
 * Your numbers (the website's /journey): points this week and all time as
 * tiles, then the rest as small stones in a shelf. This is a part of Progress;
 * /journey opens Progress.
 */

/** Subs that only repeat the label ("Time on VIBHA, all your time here"). */
const SAYS_NOTHING = new Set(["all your time here", "days in a row"]);

function statValue(s: JourneyStat): string {
  const raw = s.value.replace(/\s*🔥$/, "");
  return s.key === "streak" && (raw === "None yet" || raw === "0") ? "Start today" : raw;
}

/** The two numbers of the leaderboard and the days in a row, as tiles. Each opens the leaderboard. */
export function PointsTiles({ j, onPress }: { j: Journey; onPress?: () => void }) {
  return (
    <BlockGrid testID="journey-points">
      <Block tone="blue" label="Points this week" big={typeof j.week === "number" ? String(j.week) : undefined} title={typeof j.week === "number" ? undefined : "Open the leaderboard"} onPress={onPress} testID="journey-week" />
      <Block label="All time" big={j.points !== null ? String(j.points) : undefined} title={j.points !== null ? undefined : "Not counted yet"} note={j.points !== null ? "points" : undefined} onPress={onPress} testID="journey-all" />
    </BlockGrid>
  );
}

/** The six numbers as a shelf of small stones. */
export function JourneyStats({ stats }: { stats: JourneyStat[] }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[3] }}>
      {stats.map((s) => {
        const sub = s.sub && !SAYS_NOTHING.has(s.sub.trim().toLowerCase()) ? s.sub : null;
        return <StatStone key={s.key} testID={`journey-${s.key}`} value={statValue(s)} label={s.label} sub={sub} />;
      })}
    </View>
  );
}

export function JourneyBody({ j, onPoints }: { j: Journey; onPoints?: () => void }) {
  return (
    <View style={{ gap: space[3] }}>
      <Enter i={0}>
        <PointsTiles j={j} onPress={onPoints} />
      </Enter>
      <Enter i={1}>
        <JourneyStats stats={j.stats} />
      </Enter>
      <T v="caption" tone="muted" style={{ paddingHorizontal: space[1] }}>
        Your numbers are private to you and your faculty.
      </T>
    </View>
  );
}

export function JourneyScreen() {
  const q = useJourney();
  return (
    <Screen testID="journey" title="My journey" onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <Load q={q} what="your journey" skeleton={<RowsSkeleton rows={4} />}>
        {(j) => <JourneyBody j={j} />}
      </Load>
    </Screen>
  );
}
