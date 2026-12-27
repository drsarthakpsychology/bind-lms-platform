import * as React from "react";
import { View } from "react-native";

import type { Progress, TopicScore } from "@/api/contract";
import { useMe, useProgress } from "@/api/queries";
import { hrefFor } from "@/nav/targets";
import { Card, Empty, Group, Load, open, Quiet, Row, Screen, T, useLook } from "@/next/kit";
import { nextHref } from "@/next/nav/links";
import { Bar } from "./parts";
import { many } from "./words";

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

/** The last two weeks as two rows of seven: a day with study is a full block. The days are named above. */
function TwoWeeks({ days }: { days: Progress["days"] }) {
  const { c } = useLook();
  const last = days.slice(-14);
  const did = last.filter((d) => d.xp > 0).length;
  const rows = [last.slice(0, 7), last.slice(7)];
  const name = (d: string) => DAYS[new Date(`${d}T00:00:00Z`).getUTCDay()] ?? "";
  return (
    <Card>
      <T v="h3">{did === 14 ? "Every day for two weeks" : `${many(did, "day")} of the last 14`}</T>
      <View aria-hidden importantForAccessibility="no-hide-descendants" style={{ gap: 5, marginTop: 4 }}>
        <View style={{ flexDirection: "row", gap: 5 }}>
          {rows[0]!.map((d) => (
            <View key={d.day} style={{ flex: 1 }}>
              <T v="small" center>
                {name(d.day)}
              </T>
            </View>
          ))}
        </View>
        {rows.map((r, k) => (
          <View key={k} style={{ flexDirection: "row", gap: 5 }}>
            {r.map((d, i) => (
              <View key={d.day} style={{ flex: 1, height: 30, borderRadius: 5, backgroundColor: d.xp > 0 ? c.blue : c.rest, borderWidth: k === rows.length - 1 && i === r.length - 1 ? 2.5 : 0, borderColor: d.xp > 0 ? c.ink : c.word }} />
            ))}
          </View>
        ))}
      </View>
    </Card>
  );
}

function Topic({ t, weak }: { t: TopicScore; weak?: boolean }) {
  const right = Math.round(t.p * 10);
  const to = hrefFor(weak ? (t.studyTarget ?? t.practiceTarget) : t.practiceTarget);
  return <Row icon={weak ? "book" : "check"} tone={weak ? undefined : "good"} title={t.title} sub={`About ${right} of 10 right`} to={to ? nextHref(to) : undefined} />;
}

/** What I learned: how far in the lectures and the reading, the days, and which topics need another look. */
export function ProgressPage() {
  const q = useProgress();
  const me = useMe().data;
  const lectures = !!me?.access?.lecturesOnly;
  const d = q.data;
  const done = d?.lectures.reduce((a, x) => a + x.completed, 0) ?? 0;
  const of = d?.lectures.reduce((a, x) => a + x.total, 0) ?? 0;
  return (
    <Screen title={d && of ? `${done} of ${of} watched` : "What I learned"} back={lectures ? "/lo/me" : "/journey"} onRefresh={() => q.refetch()} testID="progress">
      <Load q={q} skeleton="card" what="what you learned" isEmpty={(p) => !p.lectures.length && !p.study} empty={<Empty title="Nothing yet" button="See the lectures" onPress={() => open("/lectures")}>Watch your first lecture and it shows here.</Empty>}>
        {(p) => {
          const st = p.strengths?.hasData ? p.strengths : null;
          return (
            <>
              <Card gap={16}>
                {p.lectures.map((x) => (
                  <Bar key={x.courseId} title={x.title} sub={`${x.completed} of ${x.total}`} part={x.total ? x.completed / x.total : 0} tone={x.total && x.completed >= x.total ? "good" : undefined} />
                ))}
                {p.study ? <Bar title="Reading" sub={`${p.study.sectionsDone} of ${p.study.sectionsTotal} parts`} part={p.study.sectionsTotal ? p.study.sectionsDone / p.study.sectionsTotal : 0} /> : null}
              </Card>
              {p.days.length ? <TwoWeeks days={p.days} /> : null}
              {st?.weakest.length ? (
                <Group title="Look at these again">
                  {st.weakest.slice(0, 3).map((t) => (
                    <Topic key={t.id} t={t} weak />
                  ))}
                </Group>
              ) : null}
              {st?.strongest.length ? (
                <Group title="You know these well">
                  {st.strongest.slice(0, 3).map((t) => (
                    <Topic key={t.id} t={t} />
                  ))}
                </Group>
              ) : null}
              {p.study && !st ? (
                <Card>
                  <T v="h3">Your strong and weak topics</T>
                  <T tone="soft">Answer a few questions and they show here.</T>
                  <Quiet icon="game" onPress={() => open("/practise")}>
                    Practise now
                  </Quiet>
                </Card>
              ) : null}
              {st ? (
                <Quiet icon="map" onPress={() => open("/map")}>
                  See every topic
                </Quiet>
              ) : null}
            </>
          );
        }}
      </Load>
    </Screen>
  );
}
