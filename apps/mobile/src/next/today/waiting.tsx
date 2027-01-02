import { useIsFocused } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { TodayKind } from "@/api/contract-today";
import { messageOf } from "@/api/errors";
import { matchesPerson } from "@/admin/find";
import { useDone } from "@/next/api/records";
import { useOtherTalks } from "@/next/messages/waits";
import { bringBack, useTodayNow, type Card, type TodayData } from "@/next/api/today";
import { Badge, Empty, FilterButton, Group, Load, Notice, open, Options, Panel, Picker, Quiet, Row, say, Screen, Search, Showing, Skeleton, SwipeRow, T, Tabs } from "@/next/kit";
import { timeWords } from "@/next/kit/date";
import { LaterRows, paperId } from "./decide";
import { Grouped } from "./groups";
import { placeStore } from "./place";
import { RecordRow } from "./record";
import { askedFirst, cap, clockOf, dayOf, firstName, groupOf, KIND, KINDS, kindTitle, lineOf, missingLine, near, plural } from "./words";

export type Tab = "waiting" | "later" | "done";
/** Shorter lists are read, not searched. */
const LONG = 6;
/** These have a word for "many at once" on their own page. */
const MANY: Partial<Record<TodayKind, { title: string; sub: string; to: string }>> = {
  task: { title: "Accept several tasks at once", sub: "Hold one there to pick it", to: "/admin/work" },
  written: { title: "All written answers", sub: "With what is marked already", to: "/admin/work" },
  opdDay: { title: "Remind several at once", sub: "Every missing paper", to: "/admin/opd/papers?show=missing" },
};

/**
 * The list of all that waits, most urgent first, with what he put off and, for 30 days, what was decided. A press opens exactly
 * that one; after the answer he is here again, at the same place. `kind` and `top` belong to the page (queue.tsx).
 */
export function WaitList({ kind, setKind, tab: first, top, batch: picked, asked }: { /** From a notice: this batch is picked. */ batch?: string; /** From a notice: what students asked for comes first. */ asked?: boolean; kind: TodayKind | null; setKind: (k: TodayKind | null) => void; tab: Tab; top: React.ReactNode }) {
  const q = useTodayNow();
  const [tab, setTab] = React.useState<Tab>(first);
  const [text, setText] = React.useState("");
  const [wish, setBatch] = React.useState<string | null>(picked ?? null);
  const [pick, setPick] = React.useState(false);
  const [more, setMore] = React.useState<Card | null>(null);
  const talks = useOtherTalks();
  const front = useIsFocused();
  // He chooses from the list now: no "4 left" over the other tabs.
  React.useEffect(() => {
    if (front) placeStore.set({ kind: null, key: null, inside: false });
  }, [front]);
  const past = useDone(tab === "done");
  const d = q.data;
  if (!d)
    return (
      <Screen title="All that waits" back="/admin/home">
        <Load q={q} what="the list" skeleton={<Skeleton kind="rows" n={6} />}>
          {() => null}
        </Load>
      </Screen>
    );
  // A notice can name a batch that is not on this list any more: then all stand here.
  const batch = wish && d.batches.some((b) => b.id === wish) ? wish : null;
  const find = text.trim().toLowerCase();
  const fits = (who: { name: string | null; roll: string | null } | null, words: string) => !find || matchesPerson({ name: who?.name, roll: who?.roll }, text) || words.toLowerCase().includes(find);
  const here = (tab === "later" ? d.later : asked ? askedFirst(d.cards) : d.cards).filter((c) => (!kind || c.kind === kind) && (!batch || c.batch?.id === batch));
  // In the order of the server: what is urgent stands first, as in One by one.
  const cards = here.filter((c) => {
    const l = lineOf(c, d);
    return fits(c.who, `${l.title} ${l.kind} ${l.words}`);
  });
  const answered = past.data ?? [];
  const done = answered.filter((x) => (!kind || x.kind === kind) && fits(x.who, `${x.title} ${x.what ?? ""} ${x.word} ${x.line ?? ""}`));
  const n = d.counts.waiting;
  const on = Number(!!kind) + Number(!!batch);
  const batchName = d.batches.find((b) => b.id === batch)?.name ?? "";
  const clear = () => (setKind(null), setBatch(null));
  const many = kind && tab === "waiting" && cards.length > 1 ? MANY[kind] : undefined;
  const all = tab === "done" ? answered.length : tab === "later" ? d.later.length : d.cards.length;
  const head = (
    <View style={{ gap: 12 }}>
      {tab === "waiting" && n > 1 ? top : null}
      <Tabs
        items={[
          { id: "waiting", title: "Waiting", count: n || undefined },
          { id: "later", title: "Put off", count: d.later.length || undefined },
          { id: "done", title: "Done" },
        ]}
        on={tab}
        onChange={(t) => setTab(t as Tab)}
        testID="wait-tabs"
      />
      {all > LONG || find ? <Search value={text} onChange={setText} hint="Name, roll number or words" side={<FilterButton on={on} onPress={() => setPick(true)} />} /> : null}
      {on ? <Showing onClear={clear}>{`Only ${[kind ? KIND[kind].many : "", batchName].filter(Boolean).join(", ")}`}</Showing> : null}
      {tab === "waiting" ? (
        <>
          {d.missing.map((m) => (
            <Notice key={`${m.part}${m.batch?.id ?? ""}`} tone="careful" word="Try again" onPress={() => void q.refetch()}>
              {missingLine(m)}
            </Notice>
          ))}
          {d.notRead.length ? <Notice>{`Not counted here: ${d.notRead.map((b) => b.name).join(", ")}. Choose that batch on Today.`}</Notice> : null}
          {many ? <Row icon="list" title={many.title} sub={many.sub} to={many.to} testID="many" /> : null}
        </>
      ) : null}
    </View>
  );
  const nothing = find ? (
    <Empty title={`Nothing for “${text.trim()}”`} pose="think" button="Show all" onPress={() => (setText(""), clear())}>
      Try a part of the name or the roll number.
    </Empty>
  ) : on ? (
    <Empty title={kind ? `No ${KIND[kind].many} here` : "Nothing here"} pose={null} button="Show all" onPress={clear} />
  ) : tab === "later" ? (
    <Empty title="Nothing is put off">What you put off with Later stands here until it comes back.</Empty>
  ) : tab === "done" ? (
    <Empty title="Nothing decided yet">What you decide stands here for 30 days.</Empty>
  ) : (
    <Empty title="Nothing waits for you">Papers, leaves and calls come here by themselves.</Empty>
  );
  const canLater = (c: Card) => d.laterReady && c.actions.length > 0 && c.later.length > 0;
  return (
    <>
      <Screen testID="all-waiting" title="All that waits" back="/admin/home" onRefresh={() => (tab === "done" ? past.refetch() : q.refetch())}>
        {head}
        {tab === "done" ? (
          past.data ? (
            done.length ? <Grouped key="done" data={done} keyOf={(x) => x.key} group={(x) => groupOf(x.at ?? x.askedAt, d.today)} row={(x) => <RecordRow r={x} by />} /> : nothing
          ) : (
            <Load q={past} what="what is done" skeleton={<Skeleton kind="rows" n={6} />}>
              {() => null}
            </Load>
          )
        ) : cards.length ? (
          <Grouped
            key={tab}
            data={cards}
            keyOf={(c) => c.key}
            group={tab === "later" ? (c) => cap(near(dayOf(c.until ?? d.now), d.today)) : undefined}
            row={(c) =>
              tab === "later" ? (
                <CardRow c={c} d={d} later />
              ) : (
                <SwipeRow more={canLater(c) || c.who ? { word: "Later", run: () => setMore(c) } : undefined} testID={`line-${c.key}`}>
                  <CardRow c={c} d={d} />
                </SwipeRow>
              )
            }
          />
        ) : (
          nothing
        )}
        {tab === "waiting" && d.cut && !on && !find ? <T tone="soft">{`${d.cut} more come here when these are answered.`}</T> : null}
        {tab === "waiting" && !on && !find && talks ? (
          <Group title="In Messages">
            <Row icon="message" title="Questions to answer" sub="Doubts, emails and team messages" to="/admin/messages?show=all" testID="to-messages" />
          </Group>
        ) : null}
      </Screen>
      <Panel open={pick} onClose={() => setPick(false)} title="Show only" testID="kind-panel">
        <Options
          items={KINDS.filter((k) => (tab === "waiting" ? d.counts.byKind[k] : (tab === "later" ? d.later : answered).some((c) => c.kind === k))).map((k) => ({
            icon: k === kind ? "check" : KIND[k].icon,
            title: kindTitle(k),
            sub: tab === "waiting" ? plural(d.counts.byKind[k]!, "waits", "wait") : undefined,
            onPress: () => {
              setKind(k === kind ? null : k);
              setPick(false);
            },
            testID: `kind-${k}`,
          }))}
        />
        {d.batches.length > 1 && !d.cohortId && tab !== "done" ? <Picker label="Batch" value={batch ?? "all"} options={[{ id: "all", title: "All batches" }, ...d.batches.map((b) => ({ id: b.id, title: b.name }))]} onChange={(id) => (setBatch(id === "all" ? null : id), setPick(false))} testID="wait-batch" /> : null}
      </Panel>
      <MoreOf c={more} d={d} canLater={more ? canLater(more) : false} onClose={() => setMore(null)} />
    </>
  );
}

/** Where a line leads: a paper and a private concern to the thing itself, the rest to its card. */
export function lineHref(c: Card): string {
  if (c.kind === "paper" && c.readFirst.length && !c.about.noCase) return `/admin/paper/${encodeURIComponent(paperId(c))}?one=1`;
  if (c.kind === "concern") return `/admin/conversation/${encodeURIComponent(c.about.doubtId)}?one=1`;
  return `/admin/queue?key=${encodeURIComponent(c.key)}&one=1`;
}

function CardRow({ c, d, later }: { c: Card; d: TodayData; later?: boolean }) {
  const l = lineOf(c, d);
  const batch = d.batches.length > 1 && !d.cohortId && c.batch ? c.batch.name : null;
  const words = [l.kind, l.words].filter(Boolean).join(l.kind.endsWith("?") ? " " : ". ");
  const until = later && c.until ? `Back at ${timeWords(clockOf(c.until))}` : null;
  // The three dots stand at the right of the first line: the name leaves them room.
  const room = later ? undefined : { paddingRight: 32 };
  return (
    <Row
      icon={l.icon}
      tone={c.kind === "concern" || c.kind === "doubtReport" ? "problem" : undefined}
      title={<T v="bold" style={room}>{l.title}</T>}
      sub={<T v="small">{words}</T>}
      more={
        <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 8, rowGap: 4, alignItems: "center" }}>
          {until ? <T v="small">{until}</T> : l.urgent ? <Badge tone="careful" icon="clock">{l.urgent}</Badge> : null}
          {/* With a last moment it does not matter how long it waited already. */}
          {[until || l.urgent ? null : l.waits, batch].some(Boolean) ? <T v="small">{[until || l.urgent ? null : l.waits, batch].filter(Boolean).join(", ")}</T> : null}
        </View>
      }
      label={[l.title, words, until ?? l.urgent, until ? null : l.waits, batch].filter(Boolean).join(". ")}
      to={later ? undefined : lineHref(c)}
      end={
        later ? (
          <Quiet needsNet onPress={() => void bringBack(c).catch((e: unknown) => say(messageOf(e)))} label={`Bring back ${l.title} now`}>
            Now
          </Quiet>
        ) : undefined
      }
      testID={`wait-${c.key}`}
    />
  );
}

/** The dots or a swipe: put it off, or go to the student. */
function MoreOf({ c, d, canLater, onClose }: { c: Card | null; d: TodayData; canLater: boolean; onClose: () => void }) {
  const [last, setLast] = React.useState<Card | null>(null);
  if (c && c !== last) setLast(c);
  const x = c ?? last;
  if (!x) return null;
  const who = x.who;
  return (
    <Panel open={!!c} onClose={onClose} title={canLater ? "Answer it later?" : (who?.name ?? "More")} testID="line-more">
      {canLater ? <LaterRows c={x} today={d.today} onDone={onClose} /> : null}
      {who ? <Row icon="me" title={`Open ${firstName(who.name)}’s page`} grow={false} onPress={() => (onClose(), open(`/admin/student/${encodeURIComponent(who.userId)}`))} testID="line-student" /> : null}
    </Panel>
  );
}
