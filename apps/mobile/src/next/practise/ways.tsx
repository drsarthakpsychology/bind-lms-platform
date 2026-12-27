import * as React from "react";
import { View } from "react-native";

import { usePlaceOf } from "@/next/api/practise";
import { hrefFor, openTarget, pathFromLink } from "@/nav/targets";
import type { AppTarget, DoubtPlace } from "@/api/contract";
import { nextHref } from "@/next/nav/links";
import { AskHere } from "@/next/learn/ask-here";
import { Group, open, openTab, Panel, Row, Stack, type IconName } from "./kit";

export type Way = { id: string; title: string; sub?: string; icon?: IconName; onPress: () => void };
/** Change what a game asks, and the other ways to play it. Nothing has to be chosen before play. */
export function useWays({ game, at = "all", onTopic, extra }: { game: string; at?: string; onTopic?: (id: string) => void; extra?: Way[] }) {
  const place = usePlaceOf(game);
  const [shown, setShown] = React.useState(false);
  const topics = onTopic ? (place?.topics ?? []) : [];
  const more: Way[] = [...(extra ?? []), ...(place?.more?.choices ?? []).filter((c) => hasPage(c.target)).map((c) => ({ id: c.id, title: c.label, sub: c.line, icon: ICON[c.id], onPress: () => openWay(c.target) }))];
  const close = () => setShown(false);
  const now = topics.find((t) => t.id === at);
  const panel = (
    <Panel open={shown} onClose={close} title={topics.length ? "What should come?" : "Other ways to play"} testID="ways">
      <Stack gap={8}>
        {topics.map((t) => (
          <Row
            key={t.id}
            title={t.label}
            sub={t.line}
            picked={t.id === at}
            testID={`topic-${t.id}`}
            onPress={() => {
              close();
              onTopic?.(t.id);
            }}
          />
        ))}
        {more.length ? <WayRows title={topics.length ? "Other ways to play" : undefined} ways={more} before={close} /> : null}
      </Stack>
    </Panel>
  );
  const button = topics.length > 1 || more.length ? { icon: "filter" as const, label: topics.length ? `Change topic. Now: ${now?.label ?? "everything"}` : "Other ways to play", dot: at !== "all", onPress: () => setShown(true) } : undefined;
  return { panel, button, more, topic: at === "all" ? null : (now?.label ?? null) };
}
const ICON: Record<string, IconName> = { clock: "clock", duel: "people", week: "calendar", together: "door", write: "pen", file: "paper" };

function WayRows({ title, ways, before }: { title?: string; ways: Way[]; before?: () => void }) {
  const rows = ways.map((w) => (
    <Row
      key={w.id}
      icon={w.icon ?? "game"}
      title={w.title}
      sub={w.sub}
      testID={`way-${w.id}`}
      onPress={() => {
        before?.();
        w.onPress();
      }}
    />
  ));
  return title ? <Group title={title}>{rows}</Group> : <Stack gap={8}>{rows}</Stack>;
}
/** Under the first question only: the other ways to play are seen once, and never stand in the way. */
export const FirstWays = ({ ways, title }: { ways: Way[]; title: string }) => (ways.length ? <View style={{ marginTop: 12 }}><WayRows title={title} ways={ways} /></View> : null);

/** The website has a few ways to play that the app has no page for: they are not offered. */
const NO_PAGE = /^\/case\/(?!(daily|detective|wwyd|investigate)([/?]|$))/;
export const hasPage = (t: AppTarget): boolean => {
  const href = hrefFor(t);
  return !!href && !NO_PAGE.test(href);
};
/** A page of the app for what the server points at. */
export function openWay(t: AppTarget): void {
  const href = hrefFor(t);
  // Without a page here the website opens: a button never does nothing.
  if (href) open(nextHref(href));
  else openTarget(t);
}
/** A lesson about it, by its address on the website. `hrefFor` alone does not know the sections of a subject. */
export const lessonHref = (web: string): string => nextHref(pathFromLink(web));
export const openWeb = (web: string): void => open(lessonHref(web));
export const toPractise = () => openTab("/practise");

/** Ask a doubt about exactly this question; an answer to an earlier one shows here too. */
export function AskAbout({ place }: { place: DoubtPlace }) {
  return (
    <AskHere place={place} word="Ask about this" />
  );
}
