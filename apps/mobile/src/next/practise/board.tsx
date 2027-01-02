import * as React from "react";
import { View } from "react-native";

import { useQueryClient } from "@tanstack/react-query";
import { messageOf } from "@/api/errors";
import { boardKey, hideMyName, useBoard, type Board, type BoardPerson } from "@/next/api/practise";
import { BoardFace } from "@/next/me/character";
import { Blocks, BlueCard, Button, Card, Dots, Empty, font, Group, lifted, Load, openTab, Panel, radius, Room, Row, say, Screen, Stack, T, Tabs, useLook, useRoom } from "./kit";
import { nth } from "./home";

type Tab = "week" | "improved" | "all";
/** The leaderboard: my place first, then the top three, my neighbours, who moved most. Never a last place, never how many. */
export function BoardScreen() {
  const q = useBoard();
  const qc = useQueryClient();
  const [tab, setTab] = React.useState<Tab>("week");
  const [how, setHow] = React.useState(false);
  const d = q.data;
  const tabs = [{ id: "week", title: "This week" }, { id: "improved", title: "Most improved" }, ...(d?.all ? [{ id: "all", title: "All time" }] : [])];
  const hide = async (on: boolean) => {
    const was = qc.getQueryData<Board>(boardKey);
    if (was) qc.setQueryData<Board>(boardKey, { ...was, me: { ...was.me, hidden: on } });
    try {
      await hideMyName(on);
    } catch (e) {
      if (was) qc.setQueryData<Board>(boardKey, was);
      say(messageOf(e));
    }
  };
  return (
    <Screen title="Leaderboard" under={d ? [d.me.place ? `You are ${nth(d.me.place)}` : null, d.batch, d.weekLine].filter(Boolean).join(". ") : undefined} back="/practise" testID="leaderboard" onRefresh={q.refetch} side={<Dots testID="board-more" items={[d ? { icon: "info", title: "How points work", onPress: () => setHow(true), testID: "how-points" } : null, d?.batch && d.me.canHide ? { icon: "eye", title: d.me.hidden ? "Show my name again" : "Hide my name", sub: d.me.hidden ? undefined : "Others see: a classmate", onPress: () => void hide(!d.me.hidden), testID: "hide-name" } : null]} />}>
      <Load q={q} what="the leaderboard" skeleton="blue">
        {(b) => (
          <Stack gap={12}>
            <Mine b={b} />
            {b.batch ? (
              <>
                <Tabs items={tabs} on={tab} onChange={(t) => setTab(t as Tab)} testID="board-tabs" />
                {tab === "week" ? <Week b={b} /> : tab === "improved" ? <Improved b={b} /> : b.all ? <Placed top={b.all.top} near={b.all.near} line={b.all.line} /> : null}
              </>
            ) : (
              <Empty title="Your own numbers for now">The board opens when your batch is running.</Empty>
            )}
            <Panel open={how} onClose={() => setHow(false)} title="How points work">
              <How b={b} />
            </Panel>
          </Stack>
        )}
      </Load>
    </Screen>
  );
}

function Mine({ b }: { b: Board }) {
  return (
    <BlueCard icon="trophy" kind="My week" lead={b.me.line ?? "Every right answer moves you up"} big={String(b.me.week)} testID="my-week">
      <View style={{ gap: 10 }}>
        <Blocks kind="points" of={20} done={Math.round((b.me.week / Math.max(1, b.me.max)) * 20)} label={`${b.me.week} of ${b.me.max} points`} />
        <T v="lead">{`of ${b.me.max} points. ${b.me.allTime} since you started.`}</T>
      </View>
      <Button icon="game" onPress={() => openTab("/practise")} testID="earn">
        Get more points
      </Button>
    </BlueCard>
  );
}

function Week({ b }: { b: Board }) {
  if (!b.top.length) return <Empty title="Nobody is up here yet">{b.empty}</Empty>;
  return (
    <>
      <Placed top={b.top} near={b.near} />
      {b.last.length ? <Row icon="star" title="First last week" sub={b.last.join(", ")} /> : null}
    </>
  );
}

function Placed({ top, near, line }: { top: BoardPerson[]; near: BoardPerson[]; line?: string | null }) {
  return (
    <Stack gap={12}>
      {line ? <T tone="soft">{line}</T> : null}
      <Podium list={top} />
      {near.length ? (
        <Group title="Around you">
          <Stack gap={6}>
            {near.map((p, i) => (
              <Person key={i} p={p} />
            ))}
          </Stack>
        </Group>
      ) : null}
    </Stack>
  );
}

/** Second, first, third, on blocks of their height. With large words a plain list. */
function Podium({ list }: { list: BoardPerson[] }) {
  const l = useLook();
  const { c, fit } = l;
  const room = useRoom();
  if (fit !== "wide" || list.length < 3)
    return (
      <Stack gap={6}>
        {list.map((p, i) => (
          <Person key={i} p={p} />
        ))}
      </Stack>
    );
  const step = [list[1]!, list[0]!, list[2]!];
  const high = [96, 132, 74];
  const w = (room - 16) / 3;
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8, marginTop: 6 }} testID="podium">
      {step.map((p, i) => {
        const first = i === 1;
        return (
          <View key={i} accessible accessibilityLabel={`Number ${p.place}, ${p.name}${p.me ? ", you" : ""}, ${p.points} points`} style={{ flex: 1, alignItems: "center", gap: 7 }}>
            <BoardFace name={p.name} mine={p.me} size={first ? 64 : 50} />
            <Room width={w}>
              <T v="bold" center style={{ paddingHorizontal: 2 }}>
                {p.me ? "You" : firstName(p.name)}
              </T>
            </Room>
            <View style={[{ alignSelf: "stretch", height: high[i], borderRadius: radius, backgroundColor: first ? c.blue : c.card, alignItems: "center", paddingTop: 10, gap: 2 }, lifted(l, first)]}>
              <T style={{ fontFamily: font.number, fontSize: first ? 46 : 36, lineHeight: first ? 50 : 40, color: first ? "#ffffff" : c.word }}>{String(p.place)}</T>
              <T v="small" style={first ? { color: "#ffffff" } : null}>{`${p.points}`}</T>
            </View>
          </View>
        );
      })}
    </View>
  );
}
/** One word of a name fits under a face; the rows show the whole. */
const firstName = (n: string) => n.split(" ")[0] ?? n;

function Person({ p }: { p: BoardPerson }) {
  const { c } = useLook();
  return (
    <Row
      picked={undefined}
      lead={
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <T v="num" tone={p.me ? "word" : "soft"} style={{ minWidth: 30, fontSize: 24, lineHeight: 28 }}>
            {p.place === null ? "" : String(p.place)}
          </T>
          <BoardFace name={p.name} mine={p.me} size={38} />
        </View>
      }
      title={p.me ? `${p.name}, you` : p.name}
      sub={p.note}
      end={<T v="bold" style={{ paddingRight: 8, color: p.me ? c.word : c.ink }}>{`${p.points}`}</T>}
      testID={p.me ? "me-row" : undefined}
      label={`${p.place === null ? "" : `Number ${p.place}, `}${p.name}${p.me ? ", you" : ""}, ${p.points} points`}
    />
  );
}

function Improved({ b }: { b: Board }) {
  const { rows, line, empty } = b.improved;
  if (!rows.length) return <Empty title="It is early in the week">{[empty, line].filter(Boolean).join(" ")}</Empty>;
  return (
    <Stack gap={6}>
      {line ? <T tone="soft">{line}</T> : null}
      {rows.map((p, i) => (
        <Person key={i} p={p} />
      ))}
    </Stack>
  );
}

function How({ b }: { b: Board }) {
  return (
    <Stack gap={12}>
      {b.me.parts.map((p) => (
        <Card key={p.key} testID={`part-${p.key}`}>
          <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 10 }}>
            <T v="h3" flex>
              {p.title}
            </T>
            <T v="bold">{`${p.points} of ${p.max}`}</T>
          </View>
          <Blocks kind="points" of={10} done={p.points ? Math.max(1, Math.round((p.points / Math.max(1, p.max)) * 10)) : 0} label={`${p.points} of ${p.max}`} />
          <T tone="soft">{p.line}</T>
        </Card>
      ))}
      {b.notes.map((n) => (
        <T key={n} tone="soft">
          {n}
        </T>
      ))}
    </Stack>
  );
}
