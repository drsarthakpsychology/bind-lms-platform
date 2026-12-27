import { useIsFocused, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import type { TodayKind } from "@/api/contract-today";
import { createStore } from "@/lib/store";
import { isGone, useTodayNow, wayOf, type Card, type TodayData } from "@/next/api/today";
import { Blocks, BlueCard, Burst, Button, Card as White, Empty, Facts, goBack, Load, Notice, openTab, Quiet, Round, Screen, Showing, Skeleton, Stack, Soch, SwipeRow, T, useLook } from "@/next/kit";
import { GLIDE } from "@/next/kit/tokens";
import { Acts, useDecide, type Way } from "./decide";
import { Extra, FrontCard } from "./face";
import { brief, clockOf, KIND, kindTitle, nameOf } from "./words";
import { timeWords } from "@/next/kit/date";

const HOME = "/admin/home";
/** Where he left the queue, for the strip "4 left" on the other tabs. Null: he is not in the middle of it. */
export const placeStore = createStore<{ kind: TodayKind | null; key: string | null; inside: boolean }>({ kind: null, key: null, inside: false });
/** More than this at the start: ask between the kinds, so that he never faces 200. */
const LONG = 20;

/** One thing: read, decide, the next one comes by itself. */
export function Queue() {
  const q = useTodayNow();
  const p = useLocalSearchParams<{ kind?: string; key?: string }>();
  return q.data ? (
    <Line d={q.data} kind={p.kind && p.kind in KIND ? (p.kind as TodayKind) : null} start={p.key ?? null} refetch={() => q.refetch()} />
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

function Line({ d, kind: asked, start, refetch }: { d: TodayData; kind: TodayKind | null; start: string | null; refetch: () => unknown }) {
  const [kind, setKind] = React.useState(asked);
  const cards = React.useMemo(() => (kind ? d.cards.filter((c) => c.kind === kind) : d.cards), [d.cards, kind]);
  const [total0] = React.useState(cards.length);
  const [done, setDone] = React.useState(0);
  // The card in front never moves by itself: what is new joins behind.
  const [front, setFront] = React.useState<Card | null>(() => cards.find((c) => c.key === start) ?? (start ? null : (cards[0] ?? null)));
  const [missed, setMissed] = React.useState(() => !!start && !front);
  const [stop, setStop] = React.useState<Card | null>(null);
  const [ghost, setGhost] = React.useState<Ghost | null>(null);
  const [end, setEnd] = React.useState(false);
  const [at, setAt] = React.useState(0);

  const live = front ? cards.find((c) => c.key === front.key) : undefined;
  // The newest copy of the card in front (a name less, a new day), without changing which one it is.
  const now = live ?? front;
  const taken = !!front && !live && !isGone(front.key);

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
  if (missed) {
    const was = d.done.items.find((x) => x.key === start);
    return (
      <Screen title="Already answered" back={HOME} still>
        <Empty title={was ? `Done at ${timeWords(clockOf(was.at))}` : "This one is not waiting any more"} pose="win" button={cards.length ? "See what waits" : "Back to Today"} onPress={() => (cards.length ? (setMissed(false), setFront(cards[0]!)) : goBack(HOME))}>
          {was ? "You answered it already. It is under Done today." : "Somebody answered it, or the student took it back."}
        </Empty>
      </Screen>
    );
  }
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

function One({ c, d, place, done, total, kind, onAll, taken, knock, refetch }: { c: Card; d: TodayData; place: string; done: number; total: number; kind: TodayKind | null; onAll: () => void; taken: boolean; knock: React.ReactNode; refetch: () => unknown }) {
  const x = useDecide(c, d, stay);
  const only = kind ? <Showing onClear={onAll}>{`Only ${KIND[kind].many}`}</Showing> : null;
  return (
    <>
      <Screen
        testID="queue"
        title={place}
        back={HOME}
        still
        onRefresh={refetch}
        dock={taken || !(x.main ?? x.second.length) ? undefined : <Acts x={x} />}
      >
        {/* Not beside the title: there stands Undo for ten seconds. */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: -4, marginBottom: -4 }}>
          <View style={{ flex: 1 }}>{total > 1 ? <Blocks kind="points" of={total} done={done} label={`${done} of ${total} done`} /> : only}</View>
          {x.canLater && !taken ? (
            <View style={{ minWidth: 86 }}>
              <Quiet onPress={x.later} testID="later-button">
                Later
              </Quiet>
            </View>
          ) : null}
          {x.more.length && !taken ? <Round icon="more" label="More" onPress={x.openMore} testID="more-button" /> : null}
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
  const back = () => openTab(HOME);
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
        <Empty title="All quiet" button="Back to Today" onPress={back}>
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
          Back to Today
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
