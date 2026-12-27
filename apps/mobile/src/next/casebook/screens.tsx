import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { FORMAT_HOW, itemCount } from "@/casebook/steps";
import { LEVEL_ORDER, type CaseFormat } from "@/casebook/types";
import { moduleName, useCasebook, type Case, type CasebookHome } from "@/lab/data";
import { Badge, BlueCard, Blocks, Button, Card, Empty, Facts, goBack, Group, Load, open, Quiet, Row, Rows, Screen, Stack, T, Tabs, type IconName } from "@/next/kit";
import { loadPlaces, setPlace, usePlaces, type Place } from "@/next/lab/data";
import { AskHere } from "@/next/learn/ask-here";
import { FORMAT_WORD, PlayCase } from "./play";

const ICON: Record<CaseFormat, IconName> = { spotter: "eye", differential: "brain", triage: "late", sort: "filter", matching: "link", skill: "message", branching: "map", timeline: "clock" };
const href = (c: Case) => `/casebook/${encodeURIComponent(c.id)}`;
const things = (c: Case) => {
  const n = itemCount(c);
  return c.format === "branching" ? `Up to ${n} decisions` : c.format === "timeline" ? `${n} events to put in order` : `${Math.min(8, n)} questions`;
};
const checkOf = (home: CasebookHome, id: string) => home.records[id]?.check ?? null;

function CaseRow({ c, home, open: at }: { c: Case; home: CasebookHome; open?: Place }) {
  const k = checkOf(home, c.id);
  return <Row icon={ICON[c.format]} title={c.title} sub={c.hook} more={at ? <Badge tone="word" icon="pause">{`You stopped at ${at.at} of ${at.of}`}</Badge> : k ? <Badge tone={k.right === k.total ? "good" : "plain"}>{`Last time ${k.right} of ${k.total}`}</Badge> : undefined} to={href(c)} testID={`case-${c.id}`} />;
}

/** Casebook: /casebook. The open case first, then all of them by kind. */
export function CasebookScreen() {
  const q = useCasebook();
  const places = usePlaces();
  const [kind, setKind] = React.useState<string>("all");
  React.useEffect(() => void loadPlaces(), []);
  const home = q.data;
  const sorted = React.useMemo(() => [...(home?.cases ?? [])].sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]), [home]);
  if (!home || !sorted.length)
    return (
      <Screen title="Casebook" back="/learn" onRefresh={() => q.refetch()} testID="casebook">
        <Load q={q} n={6} what="the cases" isEmpty={(d) => !d.cases.length} empty={<Empty title="Cases come here soon">Short cases to read and decide.</Empty>}>
          {() => null}
        </Load>
      </Screen>
    );
  const kinds = [...new Set(sorted.map((c) => c.format))];
  const tried = sorted.filter((c) => checkOf(home, c.id)).length;
  const openOnes = Object.entries(places.all).sort((a, b) => b[1].when - a[1].when);
  const going = openOnes.map(([id]) => sorted.find((c) => c.id === id)).find(Boolean);
  const next = going ?? sorted.find((c) => !checkOf(home, c.id));
  const at = going ? places.all[going.id] : undefined;
  const list = sorted.filter((c) => (kind === "all" ? c.id !== next?.id : c.format === kind));
  return (
    <Screen
      title={tried ? `${tried} of ${sorted.length} tried` : `${sorted.length} short cases`}
      over="Casebook"
      under="For practice. Not your OPD cases."
      back="/learn"
      onRefresh={() => q.refetch()}
      testID="casebook"
      list={
        <Rows
          data={list}
          keyOf={(c) => c.id}
          group={(c) => c.level}
          row={(c) => <CaseRow c={c} home={home} open={places.all[c.id]} />}
          head={
            <Stack gap={14}>
              {next && kind === "all" ? (
                <BlueCard icon={ICON[next.format]} kind={going ? "Go on" : tried ? "Next" : "Start here"} title={next.title} lead={next.hook} facts={[{ icon: going ? "pause" : "list", text: at ? `You stopped at ${at.at} of ${at.of}` : things(next) }]} testID="case-next">
                  <Button icon="play" onPress={() => open(`${href(next)}?go=1`)} testID="case-go">
                    {going ? "Go on" : "Start"}
                  </Button>
                </BlueCard>
              ) : null}
              <Tabs items={[{ id: "all", title: "All" }, ...kinds.map((k) => ({ id: k, title: FORMAT_WORD[k] }))]} on={kind} onChange={setKind} testID="kind" />
            </Stack>
          }
        />
      }
    />
  );
}

const fresh = (c: Case): Place => ({ seed: (Date.now() % 100_000) + 1, at: 0, of: itemCount(c), done: [], when: Date.now() });

/** One case: /casebook/[id]. ?go=1 starts at once, at the place it was left. */
export function CaseScreen() {
  const { id = "", go } = useLocalSearchParams<{ id: string; go?: string }>();
  const q = useCasebook();
  const places = usePlaces();
  const c = q.data?.cases.find((x) => x.id === String(id));
  React.useEffect(() => void loadPlaces(), []);
  const [play, setPlay] = React.useState<Place | null>(null);
  const [wanted, setWanted] = React.useState(go === "1");
  // The kept place is read from the phone first, so it never starts again by mistake.
  if (wanted && c && places.loaded) {
    setWanted(false);
    setPlay(places.all[c.id] ?? fresh(c));
  }
  if (!q.data || !c)
    return (
      <Screen title={q.data ? "Casebook" : "One moment"} back="/casebook">
        {q.data ? (
          <Empty title="That case is not here" button="All cases" onPress={() => goBack("/casebook")}>
            It may have been moved.
          </Empty>
        ) : (
          <Load q={q} skeleton="card" what="the case">
            {() => null}
          </Load>
        )}
      </Screen>
    );
  if (play)
    return (
      <PlayCase
        key={play.seed}
        c={c}
        from={play}
        onLeave={() => setPlay(null)}
        onAgain={() => {
          setPlace(c.id, null);
          setPlay({ ...fresh(c), seed: play.seed + 1 });
        }}
      />
    );
  const home = q.data;
  const at = places.all[c.id];
  const last = checkOf(home, c.id);
  const more = home.cases.filter((x) => x.id !== c.id && (x.module === c.module || x.format === c.format)).slice(0, 3);
  return (
    <Screen
      title={c.title}
      under={c.hook}
      back="/casebook"
      testID="case"
      gap={16}
      dock={
        <Button icon="play" onPress={() => setPlay(at ?? fresh(c))} testID="case-start">
          {at ? `Go on at ${Math.min(at.of, at.at + 1)} of ${at.of}` : last ? "Do it again" : "Start the case"}
        </Button>
      }
    >
      <Card gap={10}>
        <T v="label">You practise</T>
        <T v="read">{c.objective}</T>
        <Facts
          items={[
            { icon: ICON[c.format], text: FORMAT_HOW[c.format] },
            { icon: "list", text: `${things(c)}. ${c.level}` },
            { icon: "book", text: moduleName(home, c.module) },
          ]}
        />
      </Card>
      {last ? (
        <Card gap={10}>
          <T v="h3">{`Last time ${last.right} of ${last.total}`}</T>
          <Blocks kind="points" of={last.total} done={last.right} />
        </Card>
      ) : null}
      {at ? (
        <Quiet
          icon="refresh"
          onPress={() => {
            setPlace(c.id, null);
            setPlay(fresh(c));
          }}
          testID="case-over"
        >
          Start from the beginning
        </Quiet>
      ) : null}
      <AskHere word="Ask about this case" place={{ at: "case", page: c.title, path: `/games/lab/cases/${c.id}` }} />
      {more.length ? (
        <Group title="More like this">
          {more.map((x) => (
            <CaseRow key={x.id} c={x} home={home} open={places.all[x.id]} />
          ))}
        </Group>
      ) : null}
    </Screen>
  );
}
