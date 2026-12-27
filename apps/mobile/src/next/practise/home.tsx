import * as React from "react";
import { View } from "react-native";

import { dueOf, doneToday, GAMES, halfWay, pickNext, useBoard, useHub, type GameId } from "@/next/api/practise";
import { BoardFace } from "@/next/me/character";
import { Badge, Beside, BlueCard, Button, Card, Empty, Group, Icon, Load, open, Row, Screen, Stack, T, useLook, useRoom } from "./kit";
import { GameArt } from "./game-art";

/** Practise: one button starts the best next thing; under it the other games, the board and one door to exam practice. */
export function PractiseHome() {
  const q = useHub();
  const board = useBoard();
  const places = q.data?.places ?? [];
  const next = pickNext(places);
  const due = dueOf(places);
  const title = !q.data ? "Practise" : !next ? "Practise" : next.id === "daily" ? "Today’s patient" : next.id === "revise" ? (`${due} ${due === 1 ? "is" : "are"} back`) : "What is next?";
  const has = (id: string) => places.some((p) => p.id === id);
  return (
    <Screen title={title} testID="practise" onRefresh={() => Promise.all([q.refetch(), board.refetch()])}>
      <Load q={q} what="your games" skeleton="blue" isEmpty={(d) => !d.places?.length} empty={<Empty title="Practise is not open yet">Games open with your course.</Empty>}>
        {() => (
          <Stack gap={12}>
            {next ? (
              <BlueCard icon={next.icon} kind={next.kind} lead={next.lead} big={next.big} testID="start-card">
                <Button icon="play" onPress={() => open(next.at)} testID="start">
                  {next.word}
                </Button>
              </BlueCard>
            ) : null}
            {due > 0 && next?.id !== "revise" ? <Row icon="refresh" title="Your wrong answers" sub={due === 1 ? "1 to try again today" : `${due} to try again today`} to="/game/revise" testID="revise" /> : null}
            <Games state={(id) => places.find((p) => p.id === id)?.state ?? null} has={has} />
            <BoardLine q={board} />
            {has("exam") ? <Row icon="paper" title="Exam practice" sub="Questions, written answers, mock tests" to="/prep" testID="exam" /> : null}
          </Stack>
        )}
      </Load>
    </Screen>
  );
}

function Games({ state, has }: { state: (id: string) => string | null; has: (id: string) => boolean }) {
  // The daily case has the blue card on top; it does not stand here a second time.
  const list = GAMES.filter((g) => has(g.id) && g.id !== "daily");
  if (!list.length) return null;
  const [first, ...rest] = list;
  const pairs: (typeof list)[] = [];
  for (let i = 0; i < rest.length; i += 2) pairs.push(rest.slice(i, i + 2));
  return (
    <Group title="All games">
      <GameTile {...first!} state={state(first!.id)} wide />
      {pairs.map((p) => (
        <Beside key={p[0]!.id} min={8.6}>
          {p.map((g) => (
            <GameTile key={g.id} {...g} state={state(g.id)} />
          ))}
        </Beside>
      ))}
    </Group>
  );
}
function GameTile({ id, title, line, at, state, wide }: { id: GameId; title: string; line: string; at: string; state: string | null; wide?: boolean }) {
  const l = useLook();
  const room = useRoom();
  const row = wide || room > 13 * l.rem;
  return (
    <Card to={at} label={`${title}. ${line}${state ? `. ${state}` : ""}`} testID={`game-${id}`} style={{ flexGrow: 1 }}>
      <View style={{ flexDirection: row ? "row" : "column", gap: row ? 14 : 10, alignItems: row ? "center" : "flex-start" }}>
        <GameArt id={id} />
        <View style={{ flex: row ? 1 : undefined, gap: 2 }}>
          <T v="bold">{title}</T>
          <T v="small">{line}</T>
          {doneToday(state) ? (
            <View style={{ marginTop: 5 }}>
              <Badge tone="good">Done today</Badge>
            </View>
          ) : halfWay(state) ? (
            <View style={{ marginTop: 5 }}>
              <Badge tone="word" icon="play">
                Half way
              </Badge>
            </View>
          ) : null}
        </View>
      </View>
    </Card>
  );
}

/** Three faces and my place: the whole board is one tap away. */
function BoardLine({ q }: { q: ReturnType<typeof useBoard> }) {
  const { fit } = useLook();
  const d = q.data;
  if (!d || !d.batch) return null;
  const place = d.me.place;
  return (
    <Card to="/game/leaderboard" testID="board-line" label={`Leaderboard. ${place ? `You are number ${place} this week` : `${d.me.week} points this week`}`}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <Icon name="trophy" tone="word" />
        <View style={{ flex: 1, gap: 1 }}>
          <T v="bold">{place ? `You are ${nth(place)} this week` : `${d.me.week} points this week`}</T>
          <T v="small">{d.me.line ?? "See the leaderboard"}</T>
        </View>
        {fit === "wide" ? (
          <View style={{ flexDirection: "row" }}>
            {d.top.map((p, i) => (
              <View key={p.name} style={{ marginLeft: i ? -9 : 0, zIndex: 3 - i }}>
                <BoardFace name={p.name} mine={p.me} size={34} />
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </Card>
  );
}
export function nth(n: number): string {
  const t = n % 100;
  return `${n}${t > 10 && t < 14 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[n % 10] ?? "th")}`;
}
