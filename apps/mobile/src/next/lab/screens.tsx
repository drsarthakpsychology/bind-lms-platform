import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { useLabHome } from "@/lab/data";
import { ROUGH } from "@/lab/rough";
import type { LabExperiment, LabHome, LabRecord, LabResult } from "@/lab/types";
import { Badge, BlueCard, Button, Card, Empty, Facts, goBack, KeyValue, Lines, Load, open, Quiet, Row, Rows, Screen, Stack, T, Tabs, type IconName } from "@/next/kit";
import { About, Bars, CheckYourself, HowTo, Reflect } from "./bits";
import { loadShown, resultOf, runDone, useShown } from "./data";
import { Practical } from "./practical";
import { RUNNERS } from "./runners";

const ICON: Record<LabExperiment["area"], IconName> = { Memory: "brain", Attention: "eye", Perception: "photo", Learning: "bell", Thinking: "help", Methods: "list", Development: "me", Social: "people" };
const href = (e: LabExperiment) => `/lab/${encodeURIComponent(e.id)}`;
/** Done: a run is there and, for a practical, its report too. */
const isDone = (home: LabHome, e: LabExperiment) => {
  const r = home.records[e.id];
  return !!r && (home.practicals?.includes(e.id) ? (r.stage ?? 0) >= 6 : r.runs > 0);
};
const begun = (home: LabHome, e: LabExperiment) => !!home.records[e.id] && !isDone(home, e);

function LabRow({ e, home }: { e: LabExperiment; home: LabHome }) {
  const r = home.records[e.id];
  const badge = isDone(home, e) ? <Badge tone="good">Done</Badge> : begun(home, e) ? <Badge tone="word" icon="pause">{`Step ${Math.min(6, (r?.stage ?? 1) + 1)} of 6`}</Badge> : undefined;
  return <Row icon={ICON[e.area] ?? "brain"} title={e.title} sub={`${e.hook} ${e.minutes} minutes.`} more={badge} to={href(e)} testID={`lab-${e.id}`} />;
}

/** Psychology Lab: /lab. Do it on yourself first, read about it second. */
export function LabScreen() {
  const q = useLabHome();
  const home = q.data;
  const [area, setArea] = React.useState("all");
  if (!home || !home.experiments.length)
    return (
      <Screen title="Psychology Lab" back="/learn" onRefresh={() => q.refetch()} testID="lab">
        <Load q={q} n={6} what="the Lab" isEmpty={(d) => !d.experiments.length} empty={<Empty title="Experiments come here soon">You do them on yourself first and read about them second.</Empty>}>
          {() => null}
        </Load>
      </Screen>
    );
  const all = home.experiments;
  const n = all.filter((e) => isDone(home, e)).length;
  const next = all.find((e) => begun(home, e)) ?? all.find((e) => !isDone(home, e));
  const areas = [...new Set(all.map((e) => e.area))];
  const list = all.filter((e) => (area === "all" ? e.id !== next?.id : e.area === area));
  return (
    <Screen
      title={n ? `${n} of ${all.length} experiments done` : `${all.length} experiments on yourself`}
      over="Psychology Lab"
      under="Do it first. Read about it second."
      back="/learn"
      onRefresh={() => q.refetch()}
      testID="lab"
      list={
        <Rows
          data={list}
          keyOf={(e) => e.id}
          row={(e) => <LabRow e={e} home={home} />}
          head={
            <Stack gap={14}>
              {next && area === "all" ? (
                <BlueCard
                  icon={ICON[next.area] ?? "brain"}
                  kind={begun(home, next) ? "Go on" : n ? "Next" : "Start here"}
                  title={next.title}
                  lead={next.question}
                  facts={[begun(home, next) ? { icon: "pause", text: `Step ${Math.min(6, (home.records[next.id]?.stage ?? 1) + 1)} of 6` } : { icon: "clock", text: `${next.minutes} minutes` }]}
                  testID="lab-next"
                >
                  <Button icon="play" onPress={() => open(href(next))} testID="lab-open">
                    {begun(home, next) ? "Go on" : "Open it"}
                  </Button>
                </BlueCard>
              ) : null}
              <Tabs items={[{ id: "all", title: "All" }, ...areas.map((a) => ({ id: a, title: a }))]} on={area} onChange={setArea} testID="area" />
            </Stack>
          }
        />
      }
    />
  );
}

/** One experiment: /lab/[id]. */
export function ExperimentScreen() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const q = useLabHome();
  const e = q.data?.experiments.find((x) => x.id === String(id));
  if (!q.data || !e)
    return (
      <Screen title="Psychology Lab" back="/lab">
        {q.data ? (
          <Empty title="That experiment is not here" button="All experiments" onPress={() => goBack("/lab")} />
        ) : (
          <Load q={q} skeleton="card" what="the experiment">
            {() => null}
          </Load>
        )}
      </Screen>
    );
  return q.data.practicals?.includes(e.id) ? <Practical exp={e} /> : <Experiment e={e} record={q.data.records[e.id] ?? null} />;
}

function Experiment({ e, record }: { e: LabExperiment; record: LabRecord | null }) {
  const [now, setNow] = React.useState<"page" | "run" | "check">("page");
  const own = useShown(e.id);
  React.useEffect(loadShown, []);
  const [fresh, setFresh] = React.useState<LabResult | null>(null);
  const Runner = RUNNERS[e.id];
  const mine = fresh ?? (record && record.runs > 0 ? (own ?? resultOf(record)) : null);
  // Only this phone knows the sentence; the server keeps the numbers.
  const said = mine ? (fresh ?? own) : null;
  if (now === "run" && Runner)
    return (
      <Runner
        title={e.title}
        onClose={() => setNow("page")}
        onDone={(r) => {
          runDone(e.id, r);
          setFresh(r);
          setNow("page");
        }}
      />
    );
  if (now === "check") return <CheckYourself e={e} onLeave={() => setNow("page")} />;
  return (
    <Screen
      key={mine ? "result" : "start"}
      title={said ? said.headline : e.title}
      over={said ? e.title : undefined}
      under={said ? undefined : mine ? mine.headline : e.hook}
      back="/lab"
      testID="experiment"
      gap={16}
      dock={
        mine ? undefined : (
          <Button icon="play" off={!Runner && "Not in the app yet"} onPress={() => setNow("run")} testID="lab-start">
            Start
          </Button>
        )
      }
    >
      {mine ? (
        <Stack gap={16}>
          <ResultCard r={mine} />
          <About e={e} />
          <Stack gap={8} style={{ paddingTop: 24 }}>
            {e.checks.length ? (
              <Button icon="check" onPress={() => setNow("check")} testID="lab-check">
                {record?.check ? "Check yourself again" : "Check yourself"}
              </Button>
            ) : null}
            {record?.check ? <T v="small">{`Last time ${record.check.right} of ${record.check.total}.`}</T> : null}
            <Quiet icon="refresh" onPress={() => setNow("run")} testID="lab-again">
              Do it again
            </Quiet>
          </Stack>
          <Reflect e={e} done={!!record?.reflected} />
        </Stack>
      ) : (
        <Stack gap={24}>
          <Card gap={10}>
            <T v="label">The question</T>
            <T v="read">{e.question}</T>
            <Facts items={[{ icon: "clock", text: `${e.minutes} minutes` }, { icon: ICON[e.area] ?? "brain", text: `${e.area}. ${e.level}` }]} />
          </Card>
          <HowTo steps={e.steps} />
          <T v="small">You see your own result first. The explanation comes after.</T>
        </Stack>
      )}
    </Screen>
  );
}

function ResultCard({ r }: { r: LabResult }) {
  return (
    <Card gap={14} testID="lab-result">
      <Bars label={r.barsLabel} items={(r.bars ?? []).map((b) => ({ label: b.label, part: b.pct / 100 }))} />
      <KeyValue items={r.lines.map((l): [string, string] => [l.label, l.value])} />
      {r.notes?.length ? (
        <Stack gap={4}>
          <T v="bold">Next time</T>
          <Lines items={r.notes} />
        </Stack>
      ) : null}
      <T v="small">{ROUGH}</T>
    </Card>
  );
}
