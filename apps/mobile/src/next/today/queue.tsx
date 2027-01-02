import { useQuery } from "@tanstack/react-query";
import { useIsFocused, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import type { TodayKind } from "@/api/contract-today";
import { cohortStore } from "@/clinic/api";
import { chooseBatch } from "@/next/api/focus";
import { isGone, todayQuery, useTodayNow, wayOf, type Card, type TodayData } from "@/next/api/today";
import { Blocks, BlueCard, Burst, Button, Card as White, Empty, Facts, goBack, Load, Notice, open, Quiet, Round, Screen, Showing, Skeleton, Soch, Stack, SwipeRow, T, useLook } from "@/next/kit";
import { GLIDE } from "@/next/kit/tokens";
import { Acts, useDecide, type Way } from "./decide";
import { Extra, FrontCard } from "./face";
import { RecordScreen } from "./record";
import { chooseWay, wayOfPage, WaySwitch, type Way as Shown } from "./view";
import { WaitList, type Tab } from "./waiting";
import { placeStore } from "./place";
import { askedFirst, brief, cap, isAsked, KIND, kindTitle, nameOf } from "./words";
import { timeWords } from "@/next/kit/date";

const HOME = "/admin/home";
const LIST = "/admin/waiting";
/** More than this at the start: ask between the kinds, so that he never faces 200. */
const LONG = 20;

/**
 * Everything that waits: one by one (read, decide, the next one comes by itself), or as a list to choose from.
 * Both addresses are this page: `/admin/queue` as he likes it, `/admin/waiting` always as the list. With a `key` it is
 * that one thing; with `one=1` too it came from the list, and after the answer the list is there again.
 */
export function Queue({ list }: { list?: boolean }) {
  const q = useTodayNow();
  const p = useLocalSearchParams<{ kind?: string; key?: string; one?: string; tab?: string; batch?: string; first?: string }>();
  const asked = p.first === "requests";
  const liked = wayOfPage.use((s) => s.queue);
  const [here, setHere] = React.useState<Shown | null>(list ? "list" : p.key ? "one" : null);
  const [kind, setKind] = React.useState<TodayKind | null>(p.kind && p.kind in KIND ? (p.kind as TodayKind) : null);
  // After a change of the view it begins at the first one again.
  const [start, setStart] = React.useState(p.key ?? null);
  const pick = (w: Shown) => {
    setHere(w);
    setStart(null);
    chooseWay("queue", w);
  };
  // From a notice of another batch than the one he picked: that one is picked now. Once, so he can still change it.
  const known = !!p.batch && !!q.data?.batches.some((b) => b.id === p.batch);
  const focused = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (!p.batch || !known || focused.current === p.batch) return;
    focused.current = p.batch;
    const now = cohortStore.get().id;
    if (now && now !== p.batch) chooseBatch(p.batch);
  }, [p.batch, known]);
  if ((here ?? liked) === "list") return <WaitList kind={kind} setKind={setKind} batch={p.batch} asked={asked} tab={p.tab === "later" || p.tab === "done" ? (p.tab as Tab) : "waiting"} top={<WaySwitch way="list" onChange={pick} />} />;
  if (q.data && p.key && p.one === "1") return <Alone d={q.data} at={p.key} refetch={() => q.refetch()} />;
  return q.data ? (
    <Line key={q.data.cohortId ?? "all"} d={q.data} batch={p.batch} asked={asked} kind={kind} setKind={setKind} start={start} refetch={() => q.refetch()} top={<WaySwitch way="one" onChange={pick} />} />
  ) : (
    <Screen title="One thing" back={HOME} still>
      <Load q={q} what="the newest list" skeleton={<Skeleton kind="blue" />}>
        {() => null}
      </Load>
    </Screen>
  );
}

/** The queue sees by itself that a card was answered. */
const stay = () => undefined;
type Ghost = { c: Card; way: Way; id: number };

/** One thing out of the list: answered or put off, and the list is there again without it. */
function Alone({ d, at, refetch }: { d: TodayData; at: string; refetch: () => unknown }) {
  const here = d.cards.find((c) => c.key === at) ?? d.later.find((c) => c.key === at);
  const out = !here && isGone(at);
  // One batch is picked on Today, and this is of another one.
  const all = useQuery({ ...todayQuery(null), enabled: !here && !out && d.cohortId !== null });
  const found = here ?? (isGone(at) ? undefined : all.data?.cards.find((c) => c.key === at));
  const [kept, setKept] = React.useState(found ?? null);
  if (found && found !== kept) setKept(found);
  const front = useIsFocused();
  const left = React.useRef(false);
  React.useEffect(() => {
    if (!out || !front || left.current) return;
    left.current = true;
    goBack(LIST);
  }, [out, front]);
  const c = found ?? kept;
  if (c && (found || out)) return <One c={c} d={d} place={cap(KIND[c.kind].one)} done={0} total={1} kind={null} onAll={() => undefined} taken={false} knock={null} refetch={refetch} back={LIST} />;
  // Answered before: who asked, what, and what was decided.
  return <RecordScreen of={{ key: at }} back={LIST} />;
}

function Line({ d, batch, asked, kind, setKind, start, refetch, top }: { d: TodayData; /** From a notice: the things of this batch come first. */ batch?: string; /** From a notice: what students asked for comes first. */ asked?: boolean; kind: TodayKind | null; setKind: (k: TodayKind | null) => void; start: string | null; refetch: () => unknown; top: React.ReactNode }) {
  const cards = React.useMemo(() => {
    const list = kind ? d.cards.filter((c) => c.kind === kind) : d.cards;
    const near = batch ? [...list.filter((c) => c.batch?.id === batch), ...list.filter((c) => c.batch?.id !== batch)] : list;
    return asked ? askedFirst(near) : near;
  }, [d.cards, kind, batch, asked]);
  const [total0] = React.useState(cards.length);
  const [done, setDone] = React.useState(0);
  // The card in front never moves by itself: what is new joins behind.
  const [front, setFront] = React.useState<Card | null>(() => cards.find((c) => c.key === start) ?? (start ? null : (cards[0] ?? null)));
  const [missed] = React.useState(() => !!start && !front);
  const [stop, setStop] = React.useState<Card | null>(null);
  const [ghost, setGhost] = React.useState<Ghost | null>(null);
  const [end, setEnd] = React.useState(false);
  const [at, setAt] = React.useState(0);

  const live = front ? cards.find((c) => c.key === front.key) : undefined;
  // The newest copy of the card in front (a name less, a new day), without changing which one it is.
  const now = live ?? front;
  const taken = !!front && !live && !isGone(front.key);

  // The notice came before its list: when the first newer list brings the request, it takes the front. Only once.
  const [old, setOld] = React.useState(asked ? d.now : null);
  if (old && old !== d.now) {
    setOld(null);
    if (!done && front && !isAsked(front) && cards[0] && isAsked(cards[0])) setFront(cards[0]);
  }

  const next = React.useCallback(
    (after: Card | null, left: Card[]) => {
      const c = left[0] ?? null;
      if (!c) {
        setFront(null);
        if (after) setEnd(true);
        return;
      }
      if (after && total0 >= LONG && c.kind !== after.kind && left.length >= 5) return void (setStop(c), setFront(null));
      setFront(c);
    },
    [total0],
  );
  // He answered the card in front, here or in the reader: it flies off, and the next one after it comes.
  const place0 = live ? cards.indexOf(live) : at;
  if (place0 !== at) setAt(place0);
  if (front && !live && isGone(front.key)) {
    setGhost({ c: front, way: wayOf(front.key), id: (ghost?.id ?? 0) + 1 });
    setDone((n) => n + 1);
    next(front, [...cards.slice(at), ...cards.slice(0, at)]);
  }

  // Undo from the bar: the card he took back stands in front again.
  const returned = ghost ? cards.find((c) => c.key === ghost.c.key) : undefined;
  if (returned) {
    setGhost(null);
    setEnd(false);
    setStop(null);
    setDone((n) => Math.max(0, n - 1));
    setFront(returned);
  }
  // Somebody else answered it, or the student took it back: say so, and go on after two seconds.
  React.useEffect(() => {
    if (!taken) return;
    const t = setTimeout(() => next(null, cards), 2200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taken]);
  // The queue was empty and something came.
  if (!returned && !front && !stop && !end && !missed && cards[0]) setFront(cards[0]);

  // Only these two may knock while he is reading something else.
  const [seen, setSeen] = React.useState(() => d.cards.map((c) => c.key));
  const knock = d.cards.find((c) => !seen.includes(c.key) && (c.kind === "concern" || c.kind === "sessionStart") && c.key !== front?.key);

  const focused = useIsFocused();
  const frontKey = front?.key ?? null;
  React.useEffect(() => {
    if (focused) placeStore.set({ kind, key: frontKey, inside: !!frontKey });
  }, [focused, kind, frontKey]);

  const left = cards.length;
  const place = done + left > 1 ? `${done + 1} of ${done + left}` : "One thing";
  if (end || (!front && !stop && !missed && !cards.length)) return <TheEnd d={d} kind={kind} done={done} left={d.counts.waiting} onMore={() => (setKind(null), setEnd(false), setFront(d.cards[0] ?? null))} />;
  // Answered before, or of another batch: that one thing, by itself.
  if (start && !front && !stop && !end && missed) return <Alone d={d} at={start} refetch={refetch} />;
  if (stop) {
    const n = d.counts.byKind[stop.kind] ?? cards.length;
    return (
      <Screen
        title={`${n} ${n === 1 ? KIND[stop.kind].one : KIND[stop.kind].many} left`}
        back={HOME}
        still
        dock={
          <Stack gap={8}>
            <Button icon="next" onPress={() => (setFront(stop), setStop(null))} testID="go-on">
              Go on
            </Button>
            <Quiet onPress={() => goBack(HOME)} testID="stop-here">
              Stop here
            </Quiet>
          </Stack>
        }
      >
        <Empty title={`${done} done`} pose="win">
          Everything before these is answered. They wait for you if you stop now.
        </Empty>
      </Screen>
    );
  }
  if (!now) return null;
  return (
    <>
      <One
        key={now.key}
        c={now}
        d={d}
        place={place}
        done={done}
        total={done + left}
        kind={kind}
        onAll={() => setKind(null)}
        taken={taken}
        refetch={refetch}
        top={done + left > 1 ? top : null}
        knock={
          knock ? (
            <Notice tone="problem" icon={KIND[knock.kind].icon} word="Open" onPress={() => (setSeen((x) => [...x, knock.key]), setKind(null), setFront(knock))} testID="knock">
              {knock.kind === "concern" ? "A private concern came in." : `${knock.kind === "sessionStart" ? knock.about.title : "A session"} should have started.`}
            </Notice>
          ) : null
        }
      />
      {ghost ? <Leaving key={ghost.id} g={ghost} d={d} onEnd={() => undefined} /> : null}
    </>
  );
}

function One({ c, d, place, done, total, kind, onAll, taken, knock, refetch, top, back = HOME }: { c: Card; d: TodayData; place: string; done: number; total: number; kind: TodayKind | null; onAll: () => void; taken: boolean; knock: React.ReactNode; refetch: () => unknown; /** The switch between one by one and the list. */ top?: React.ReactNode; back?: string }) {
  const x = useDecide(c, d, stay);
  const only = kind ? <Showing onClear={onAll}>{`Only ${KIND[kind].many}`}</Showing> : null;
  return (
    <>
      <Screen
        testID="queue"
        title={place}
        back={back}
        still
        onRefresh={refetch}
        dock={taken || !(x.main ?? x.second.length) ? undefined : <Acts x={x} />}
      >
        {top}
        {/* How far he is, and the three dots of this card. */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: -4, marginBottom: -4 }}>
          <View style={{ flex: 1 }}>{total > 1 ? <Blocks kind="points" of={total} done={done} label={`${done} of ${total} done`} /> : only}</View>
          {(x.more.length || x.canLater) && !taken ? <Round icon="more" label="More" onPress={x.openMore} testID="more-button" /> : null}
        </View>
        {total > 1 ? only : null}
        {knock}
        {taken ? (
          <White>
            <T v="h2">{c.who ? `${nameOf(c)}: nothing to do any more` : "Nothing to do any more"}</T>
            <T tone="soft">It was taken back, or somebody answered it. The next one comes.</T>
          </White>
        ) : (
          <SwipeRow yes={x.swipeYes ? { word: x.swipeWord, run: x.swipeYes } : undefined} more={x.more.length ? { run: x.openMore } : undefined} noDots testID="front">
            <FrontCard c={c} d={d} />
          </SwipeRow>
        )}
        {taken ? null : <Extra c={c} x={x} d={d} />}
        {d.canWrite ? null : <T tone="soft">You can read this. Only Kavya decides.</T>}
      </Screen>
      {x.panels}
    </>
  );
}

/** The card he answered flies off over the next one: right for a yes, down for later, left for a no. */
function Leaving({ g, d, onEnd }: { g: Ghost; d: TodayData; onEnd: () => void }) {
  const { calm, weak, width, height, c } = useLook();
  const [on, setOn] = React.useState(true);
  const v = useSharedValue(0);
  React.useEffect(() => {
    v.set(withTiming(1, { duration: calm ? 140 : 300, easing: GLIDE }));
    const t = setTimeout(() => (setOn(false), onEnd()), calm ? 150 : 310);
    return () => clearTimeout(t);
    // Played once for each card.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const far = calm ? { x: 0, y: 0 } : g.way === "later" ? { x: 0, y: height * 0.7 } : { x: g.way === "no" ? -width * 1.1 : width * 1.1, y: 0 };
  const s = useAnimatedStyle(() => ({ opacity: 1 - v.value * (calm ? 1 : 0.35), transform: [{ translateX: far.x * v.value }, { translateY: far.y * v.value }, { rotate: `${calm ? 0 : (far.x / width) * 7 * v.value}deg` }] }));
  if (!on || weak) return null;
  const b = brief(g.c, d);
  return (
    <Animated.View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants" style={[{ position: "absolute", left: 16, right: 16, top: height * 0.2, padding: 18, minHeight: height * 0.22, borderRadius: 8, backgroundColor: c.blue }, s]}>
      <T v="h1" tone="white">
        {b.title}
      </T>
      <T v="lead" tone="white">
        {b.sub}
      </T>
    </Animated.View>
  );
}

/** The closing line. With things of another kind still waiting it says so instead. */
function TheEnd({ d, kind, done, left, onMore }: { d: TodayData; kind: TodayKind | null; done: number; left: number; onMore: () => void }) {
  const away = d.counts.laterTomorrow;
  const back = () => goBack(HOME);
  React.useEffect(() => placeStore.set({ kind: null, key: null, inside: false }), []);
  if (kind && left > 0)
    return (
      <Screen
        title={`No ${KIND[kind].many} wait`}
        back={HOME}
        still
        dock={
          <Button icon="next" onPress={onMore} testID="go-on">
            {`Go on with ${left} more`}
          </Button>
        }
      >
        <Empty title={done ? `${kindTitle(kind)}: all done` : "Nothing here"} pose="win">
          Other things still wait for you.
        </Empty>
      </Screen>
    );
  if (!done)
    return (
      <Screen title="Nothing waits for you" back={HOME} still>
        <Empty title="All quiet" button="See what is done" onPress={() => open(`${LIST}?tab=done`)}>
          Papers, leaves and calls come here by themselves.
        </Empty>
      </Screen>
    );
  return <AllDone d={d} away={away} back={back} />;
}
/** Not a page over the others: the Undo of the last answer must stay in sight. */
function AllDone({ d, away, back }: { d: TodayData; away: number; back: () => void }) {
  const [fire, setFire] = React.useState(0);
  React.useEffect(() => {
    const t = setTimeout(() => setFire(1), 380);
    return () => clearTimeout(t);
  }, []);
  return (
    <Screen
      title="All done"
      back={HOME}
      still
      testID="all-done"
      dock={
        <Button onPress={back} testID="back-today">
          Done
        </Button>
      }
    >
      <BlueCard>
        <View style={{ gap: 14, paddingTop: 6 }}>
          <T v="display" style={{ letterSpacing: -1 }}>{`${d.done.count} done`}</T>
          <T v="h2">{away ? `${away} ${away === 1 ? "waits" : "wait"} for tomorrow.` : "Nothing waits any more."}</T>
          <View>
            <Soch pose="win" width={120} />
            <Burst fire={fire} />
          </View>
          {d.later.length ? <Facts items={d.later.slice(0, 4).map((c) => ({ icon: "clock", text: `${brief(c, d).title}, ${c.until ? dayWord(c.until, d) : "later"}` }))} /> : null}
        </View>
      </BlueCard>
    </Screen>
  );
}
const dayWord = (iso: string, d: TodayData) => {
  const t = new Date(Date.parse(iso) + 330 * 60_000).toISOString();
  return `${t.slice(0, 10) === d.today ? "today" : "tomorrow"} at ${timeWords(t.slice(11, 16))}`;
};
