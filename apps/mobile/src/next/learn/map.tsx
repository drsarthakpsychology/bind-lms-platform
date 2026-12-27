import * as React from "react";
import { View } from "react-native";

import type { MapStateKey, MapTopic, StudyMap } from "@/api/contract";
import { useStudyMap } from "@/api/map-wall";
import { openTarget } from "@/next/nav/target";
import { Badge, BlueCard, Button, Card, Empty, Group, Icon, Load, open, Panel, Quiet, Row, Screen, Stack, T, useLook, type BadgeTone, type IconName } from "@/next/kit";
import { topicState } from "@/study/map-rules";
import { enc } from "./words";

/** What I know, topic by topic. Every state has its own sign and word, never only a colour. */
const SIGN: Record<MapStateKey, { icon: IconName; tone: BadgeTone }> = { mastered: { icon: "check", tone: "good" }, learning: { icon: "book", tone: "word" }, decaying: { icon: "refresh", tone: "careful" }, shaky: { icon: "warn", tone: "careful" }, new: { icon: "minus", tone: "plain" } };
const ORDER: MapStateKey[] = ["mastered", "learning", "decaying", "shaky", "new"];

const practise = (topic?: string | null) => open(topic ? `/map/practice?topic=${enc(topic)}` : "/map/practice");

/** The whole map in one bar, with the words under it. */
function Bar({ m }: { m: StudyMap }) {
  const { c } = useLook();
  const cells = m.topics.flatMap((t) => t.cells.filter((x) => x.hasItems));
  const parts = ORDER.map((k) => ({ k, n: cells.filter((x) => x.state === k).length, word: m.states.find((s) => s.key === k)?.label ?? k })).filter((p) => p.n);
  if (!parts.length) return null;
  const colour: Record<MapStateKey, string> = { mastered: c.leaf, learning: c.word, decaying: c.amber, shaky: c.brick, new: c.rest };
  return (
    <Card gap={14}>
      <View style={{ flexDirection: "row", gap: 3, height: 22 }} accessible accessibilityLabel={parts.map((p) => `${p.word} ${p.n}`).join(", ")}>
        {parts.map((p) => (
          <View key={p.k} style={{ flex: p.n, borderRadius: 4, backgroundColor: colour[p.k] }} />
        ))}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 18, rowGap: 8 }}>
        {parts.map((p) => (
          <View key={p.k} style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
            <View style={{ width: 13, height: 13, borderRadius: 3, backgroundColor: colour[p.k] }} />
            <T v="small">{`${p.word}, ${p.n}`}</T>
          </View>
        ))}
      </View>
    </Card>
  );
}

export function CourseMap() {
  const q = useStudyMap();
  const [topic, setTopic] = React.useState<MapTopic | null>(null);
  const [last, setLast] = React.useState<MapTopic | null>(null);
  if (topic && topic !== last) setLast(topic);
  const word = (m: StudyMap, s: MapStateKey) => m.states.find((x) => x.key === s)?.label ?? s;
  const t = topic ?? last;
  return (
    <Screen title="Your map" back="/subjects" testID="map" onRefresh={q.refetch}>
      <Load q={q} skeleton="card" what="your map" isEmpty={(m) => !m.topics.length} empty={<Empty title="Your map starts with your first answers" button="Practise" onPress={() => practise()}>Every answer shows here what you know and what you mix up.</Empty>}>
        {(m) => (
          <Stack gap={16}>
            {m.learner ? null : <T tone="soft">This is how a student sees it. Your own account has no map.</T>}
            <BlueCard icon="map" kind="Mixed practice" lead={m.due ? (m.due === 1 ? "One question is due again" : `${m.due} questions are due again`) : "A short round from everything you learned"}>
              <Button icon="play" onPress={() => practise()} testID="map-start">
                Start
              </Button>
            </BlueCard>
            <Bar m={m} />
            {m.weak.length ? (
              <Group title="Make these stronger">
                {m.weak.map((w) => (
                  <Row key={w.skill} icon={SIGN[w.state].icon} tone={SIGN[w.state].tone === "careful" ? "careful" : undefined} title={w.label} sub={word(m, w.state)} onPress={() => practise(w.topic)} />
                ))}
              </Group>
            ) : null}
            {m.mixUps.length ? (
              <Group title="You mix these up">
                {m.mixUps.map((x) => (
                  <Row key={`${x.a}|${x.b}`} icon="eye" title={`${x.a} and ${x.b}`} sub={x.topicTitle ?? undefined} onPress={x.topic ? () => practise(x.topic) : undefined} />
                ))}
              </Group>
            ) : null}
            <Group title="Every topic">
              {m.topics.map((x) => {
                const s = topicState(x);
                return <Row key={x.id} icon={SIGN[s].icon} title={x.title} sub={word(m, s)} onPress={() => setTopic(x)} testID={`map-${x.id}`} />;
              })}
            </Group>
            <Panel
              open={!!topic}
              onClose={() => setTopic(null)}
              title={t?.title ?? ""}
              testID="map-topic"
              foot={
                <Button icon="play" onPress={() => { const id = t?.id; setTopic(null); practise(id); }}>
                  Practise this
                </Button>
              }
            >
              {(t?.cells ?? [])
                .filter((x) => x.hasItems)
                .map((x) => (
                  <View key={x.skill} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 }}>
                    <Icon name={SIGN[x.state].icon} tone={SIGN[x.state].tone === "good" ? "good" : SIGN[x.state].tone === "careful" ? "careful" : "word"} />
                    <T v="bold" flex>
                      {x.label}
                    </T>
                    <Badge tone={SIGN[x.state].tone} icon={SIGN[x.state].icon}>
                      {x.p !== null ? `${word(m, x.state)}, ${Math.round(x.p * 100)}%` : word(m, x.state)}
                    </Badge>
                  </View>
                ))}
              {t?.studyTarget ? (
                <Quiet icon="book" onPress={() => { const to = t.studyTarget; setTopic(null); openTarget(to); }}>
                  Read about it
                </Quiet>
              ) : null}
            </Panel>
          </Stack>
        )}
      </Load>
    </Screen>
  );
}
