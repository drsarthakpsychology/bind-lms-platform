import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { TodayDone, TodayKind } from "@/api/contract-today";
import { messageOf } from "@/api/errors";
import { matchesPerson } from "@/admin/find";
import { bringBack, takeBackDone, useTodayNow, type Card, type TodayData } from "@/next/api/today";
import { Confirm, Empty, FilterButton, Load, Options, Panel, Row, say, Screen, Search, Showing, Skeleton, Tabs, Quiet } from "@/next/kit";
import { timeWords } from "@/next/kit/date";
import { Grouped } from "./groups";
import { brief, cap, clockOf, dayOf, firstName, KIND, KINDS, kindTitle, near, plural } from "./words";

type Tab = "waiting" | "later" | "done";

/** All that waits, what he put off, and what he answered today, with a way back. */
export function AllWaiting() {
  const q = useTodayNow();
  const p = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = React.useState<Tab>(p.tab === "later" || p.tab === "done" ? p.tab : "waiting");
  const [text, setText] = React.useState("");
  const [kind, setKind] = React.useState<TodayKind | null>(null);
  const [pick, setPick] = React.useState(false);
  const [back, setBack] = React.useState<TodayDone | null>(null);
  const d = q.data;
  if (!d)
    return (
      <Screen title="All that waits" back="/admin/home">
        <Load q={q} what="the list" skeleton={<Skeleton kind="rows" n={6} />}>
          {() => null}
        </Load>
      </Screen>
    );
  const fits = (who: { name: string | null; roll: string | null } | null, words: string) => !text.trim() || matchesPerson({ name: who?.name, roll: who?.roll }, text) || words.toLowerCase().includes(text.trim().toLowerCase());
  const cards = (tab === "later" ? d.later : d.cards).filter((c) => (!kind || tab === "later" || c.kind === kind) && fits(c.who, brief(c, d).title));
  // Grouped by kind here; the order of the queue is on the queue itself.
  if (tab === "waiting") cards.sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind));
  const done = d.done.items.filter((x) => fits(x.who, kindTitle(x.kind)));
  const n = d.counts.waiting;
  const head = (
    <View style={{ gap: 12 }}>
      <Tabs
        items={[
          { id: "waiting", title: "Waiting", count: n },
          { id: "later", title: "Put off", count: d.later.length },
          { id: "done", title: "Done today", count: d.done.count },
        ]}
        on={tab}
        onChange={(t) => setTab(t as Tab)}
      />
      <Search value={text} onChange={setText} hint="Name or roll number" side={tab === "waiting" ? <FilterButton on={kind ? 1 : 0} onPress={() => setPick(true)} /> : undefined} />
      {kind && tab === "waiting" ? <Showing onClear={() => setKind(null)}>{`Only ${KIND[kind].many}`}</Showing> : null}
    </View>
  );
  const nothing = text.trim() ? (
    <Empty title={`Nothing for “${text.trim()}”`} pose="think">
      Try a part of the name or the roll number.
    </Empty>
  ) : tab === "later" ? (
    <Empty title="Nothing is put off">What you put off with Later stands here until it comes back.</Empty>
  ) : tab === "done" ? (
    <Empty title="Nothing answered yet today">Your answers stand here, and you can take one back.</Empty>
  ) : (
    <Empty title="Nothing waits for you">Papers, leaves and calls come here by themselves.</Empty>
  );
  return (
    <>
      <Screen
        testID="all-waiting"
        title={n === 1 ? "1 thing waits" : n ? `${n} things wait` : "Nothing waits"}
        back="/admin/home"
        onRefresh={() => q.refetch()}
      >
        {head}
        {tab === "done" ? (
          done.length ? <Grouped key="done" data={done} keyOf={(x) => `${x.key}${x.at}`} row={(x) => <DoneRow x={x} onBack={() => setBack(x)} />} /> : nothing
        ) : cards.length ? (
          <Grouped key={tab} data={cards} keyOf={(c) => c.key} row={(c) => <CardRow c={c} d={d} later={tab === "later"} />} group={(c) => (tab === "later" ? cap(near(dayOf(c.until ?? d.now), d.today)) : kindTitle(c.kind))} />
        ) : (
          nothing
        )}
      </Screen>
      <Panel open={pick} onClose={() => setPick(false)} title="Show only" testID="kind-panel">
        <Options
          items={KINDS.filter((k) => d.counts.byKind[k]).map((k) => ({
            icon: k === kind ? "check" : KIND[k].icon,
            title: kindTitle(k),
            sub: plural(d.counts.byKind[k]!, "waits", "wait"),
            onPress: () => {
              setKind(k);
              setPick(false);
            },
          }))}
        />
      </Panel>
      <Confirm
        open={!!back}
        onClose={() => setBack(null)}
        title="Take this back?"
        yes="Take it back"
        onYes={() =>
          back
            ? takeBackDone(back).then(
                () => say("Taken back. It waits for you again."),
                (e: unknown) => {
                  say(messageOf(e));
                  throw e;
                },
              )
            : undefined
        }
      >
        {back?.takeBack?.tells ? `${firstName(back.who?.name)} knows your answer already and is told that it changed.` : "Nobody is told. It waits for you again."}
      </Confirm>
    </>
  );
}


function CardRow({ c, d, later }: { c: Card; d: TodayData; later: boolean }) {
  const b = brief(c, d);
  return (
    <Row
      icon={b.icon}
      title={b.title}
      sub={later && c.until ? `${b.sub}. Back at ${timeWords(clockOf(c.until))}` : b.sub}
      to={later ? undefined : `/admin/queue?key=${encodeURIComponent(c.key)}`}
      end={
        later ? (
          <Quiet needsNet onPress={() => void bringBack(c).catch((e: unknown) => say(messageOf(e)))} label={`Bring back ${b.title} now`}>
            Now
          </Quiet>
        ) : undefined
      }
      testID={`wait-${c.key}`}
    />
  );
}

function DoneRow({ x, onBack }: { x: TodayDone; onBack: () => void }) {
  return (
    <Row
      icon={x.yes ? "check" : "undo"}
      tone={x.yes ? "good" : "soft"}
      title={x.who?.name ?? cap(KIND[x.kind].one)}
      sub={`${cap(KIND[x.kind].one)}, ${x.yes ? "yes" : "no"} at ${timeWords(clockOf(x.at))}`}
      end={
        x.takeBack ? (
          <Quiet needsNet onPress={onBack} label={`Take back: ${x.who?.name ?? KIND[x.kind].one}`}>
            Take back
          </Quiet>
        ) : undefined
      }
    />
  );
}
