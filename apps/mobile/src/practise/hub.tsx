import { Trophy } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { canGuess, prefetchRoute, pushOnce } from "@/api/prefetch";
import { useMe } from "@/api/queries";
import { Block, BlockGrid, BlockLink, QuietEmpty, Screen, Skeleton, StillTrying } from "@/ds";
import { hrefFor, openTarget } from "@/nav/targets";
import { TabTop } from "@/nav/top";
import { SHOWN } from "@/lib/shown";
import { layout, space } from "@/theme";
import { useRead } from "./api";
import { PLACES } from "./catalog";
import type { PractiseHubData, PractisePlace, PrepHome } from "./contract";
import { loadLine } from "./frame";
import { ICONS } from "./icons";

const ICON = Object.fromEntries(PLACES.map((p) => [p.id, ICONS[p.icon]]));

/** The places from a server that does not send them yet: the ones its older rows show are open. */
export function placesOf(s: PractiseHubData): PractisePlace[] {
  if (s.places) return s.places;
  const has = new Set([...s.cases, ...s.games, ...s.prep].filter((r) => !r.locked).map((r) => r.id));
  const need: Record<string, string> = { daily: "daily", clues: "detective", decisions: "wwyd", mse: "mse-lab", exam: "prep" };
  const web: Record<string, string> = { daily: "/practice/daily", clues: "/practice/detective", decisions: "/practice/scenarios", mse: "/games/mse", exam: "/prep" };
  return PLACES.filter((p) => need[p.id] && has.has(need[p.id]!)).map((p) => ({ id: p.id, title: p.title, line: p.line, state: null, target: { screen: "practice", tool: null, web: web[p.id]! } }));
}

function HubSkeleton({ failed }: { failed: boolean }) {
  return (
    <View style={{ gap: space[3] }} testID="practise-loading" accessibilityRole="progressbar" accessibilityLabel="Loading Practise">
      <Skeleton h={148} r={12} />
      {[0, 1, 2].map((k) => (
        <View key={k} style={{ flexDirection: "row", gap: space[3] }}>
          <Skeleton h={132} r={12} style={{ flex: 1 }} />
          <Skeleton h={132} r={12} style={{ flex: 1 }} />
        </View>
      ))}
      <StillTrying failed={failed} />
    </View>
  );
}

/**
 * Practise: five games, each named for what it trains, then Revise today and
 * Exam practice, the same as the website. A tile opens straight on its first
 * question. Today's patient is the blue tile; Revise turns lime while
 * something is due.
 */
export function PractiseHub() {
  const q = useRead<PractiseHubData>("/practise");
  const prep = useRead<PrepHome>("/prep");
  const me = useMe();
  const s = q.data;
  const places = s ? placesOf(s) : [];
  const resume = prep.data?.resume ? hrefFor(prep.data.resume.target) : null;
  // The exam set they would carry on with starts loading, so it opens on its first question.
  React.useEffect(() => {
    if (resume && canGuess()) prefetchRoute(resume);
  }, [resume]);
  const board = !!me.data && !me.data.access.blocks?.includes("rankings");
  return (
    <Screen tab area="practise" top={<TabTop />} title="Practise" testID="practise" gap={space[5]} onRefresh={() => void Promise.all([q.refetch(), prep.refetch()])} refreshing={q.isRefetching}>
      {q.isError && !s ? (
        <QuietEmpty testID="load-error" title="Practise didn't load" body={loadLine(q.error)} action={{ label: "Try again", onPress: () => void q.refetch() }} />
      ) : !s ? (
        <HubSkeleton failed={q.failureCount > 0} />
      ) : !places.length ? (
        <QuietEmpty sketch="tray" title="Nothing to practise yet" body="Your games open here when your course starts." />
      ) : (
        <BlockGrid testID="practise-tiles">
          {places.map((p) => {
            const due = p.id === "revise" && !!p.state && /^\d/.test(p.state);
            return (
              <Block
                key={p.id}
                testID={`practise-${p.id}`}
                wide={p.id === "daily" || p.id === "exam"}
                tone={p.id === "daily" ? "blue" : due ? "lime" : "soft"}
                icon={ICON[p.id]}
                label={p.title}
                side={p.state ?? undefined}
                title={p.line}
                grow={() => openTarget(p.target)}
              />
            );
          })}
          {board ? <BlockLink label="Leaderboard" meta="This week in your batch" icon={Trophy} onPress={() => pushOnce("/game/leaderboard")} testID="practise-board" /> : null}
          {SHOWN.fullCasePlayer ? <BlockLink label="Full case player" meta="A sample case in the new format" onPress={() => pushOnce("/case/full")} testID="hub-full-case" /> : null}
        </BlockGrid>
      )}
      <View style={{ height: layout.gutter - space[4] }} />
    </Screen>
  );
}
