import * as React from "react";
import { ScrollView, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { haptic } from "@/lib/haptics";
import { DotsRoom } from "./card";
import { useEdgeBack } from "./edge";
import { Icon, type IconName } from "./icon";
import { Room, useLook, useRoom } from "./look";
import { T } from "./text";
import { GLIDE, gutter, radius } from "./tokens";
import { Press } from "./touch";

export type SwipeDeckProps<I> = {
  items: readonly I[];
  keyOf: (item: I) => string;
  row: (item: I, front: boolean, i: number) => React.ReactNode;
  /** The small line above: "1 of 2 today". */
  say?: (i: number) => string;
  start?: number;
  onAt?: (i: number) => void;
  /** Wide blocks for what belongs to today, small ones for later days. */
  wide?: (item: I) => boolean;
  /** The name on the edge of a card that only looks in ("Session tomorrow"). Without it the card itself looks in. */
  edge?: (item: I, i: number) => string;
  testID?: string;
};
/** Cards side by side. The next one looks in from the side; the small blocks above can be pressed. */
export function SwipeDeck<I>({ items, keyOf, row, say, start = 0, onAt, wide, edge, testID }: SwipeDeckProps<I>) {
  const l = useLook();
  const { c, calm } = l;
  const room = useRoom();
  const ref = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [at, setAt] = React.useState(start);
  const now = React.useRef(start);
  const one = items.length === 1;
  const x = useSharedValue(0);
  const gap = 10;
  const w = one ? room : room - 30;
  // As wide as a finger, as long as all of them leave half of the line for its words.
  const dot = Math.max(30, Math.min(44, Math.floor((room * 0.55) / items.length)));
  const go = (i: number, soft = true) => {
    const k = Math.max(0, Math.min(items.length - 1, i));
    ref.current?.scrollTo({ x: k * (w + gap), animated: soft && !calm });
    set(k);
  };
  const set = (k: number) => {
    if (k === now.current) return;
    now.current = k;
    setAt(k);
    onAt?.(k);
  };
  // A card that is finished slides behind: the list changed, so the one in front is shown again.
  const order = items.map(keyOf).join("|");
  const first = React.useRef(true);
  React.useEffect(() => {
    const soft = !first.current && !calm;
    first.current = false;
    now.current = start;
    const t = setTimeout(() => {
      setAt(start);
      ref.current?.scrollTo({ x: start * (w + gap), animated: soft });
    }, 0);
    return () => clearTimeout(t);
    // Only when the cards themselves change, never while a finger moves them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order, start, w]);
  if (!items.length) return null;
  return (
    <View testID={testID} accessibilityRole="adjustable" accessibilityLabel={say?.(at)} accessibilityActions={[{ name: "increment" }, { name: "decrement" }]} onAccessibilityAction={(e) => go(at + (e.nativeEvent.actionName === "increment" ? 1 : -1))}>
      {say || !one ? (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 40, marginTop: -6, gap: 8, zIndex: 1 }}>
          <T v="lead" tone="soft" flex accessibilityLiveRegion="polite">
            {say?.(at) ?? ""}
          </T>
          {one ? null : (
            <View style={{ flexDirection: "row", marginRight: -8 }}>
              {items.map((it, i) => (
                <Press key={keyOf(it)} onPress={() => go(i)} label={`Card ${i + 1} of ${items.length}`} state={{ selected: i === at }} testID={testID ? `${testID}-${i}` : undefined} style={{ width: wide?.(it) ? 44 : dot, minHeight: 44, paddingHorizontal: 4, alignItems: "center", justifyContent: "center" }}>
                  <View style={{ width: wide?.(it) ? 36 : 12, height: 12, borderRadius: 3, backgroundColor: i === at ? c.blue : c.edge }} />
                </Press>
              ))}
            </View>
          )}
        </View>
      ) : null}
      <ScrollView
        ref={ref}
        horizontal
        scrollEnabled={!one}
        decelerationRate="fast"
        snapToInterval={w + gap}
        snapToAlignment="start"
        disableIntervalMomentum
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={edge ? 16 : 48}
        onScroll={(e) => {
          x.set(e.nativeEvent.contentOffset.x / (w + gap));
          set(Math.max(0, Math.min(items.length - 1, Math.round(e.nativeEvent.contentOffset.x / (w + gap)))));
        }}
        // Room for the soft shadow: a list cuts what hangs out of it, and a cut shadow is a hard line.
        style={{ marginHorizontal: -gutter, marginTop: -14, marginBottom: -34 }}
        contentContainerStyle={{ paddingHorizontal: gutter, paddingTop: 16, paddingBottom: 40, gap, alignItems: "stretch" }}
      >
        {items.map((it, i) => (
          <View key={keyOf(it)} style={{ width: w }}>
            <Room width={w}>{row(it, i === start, i)}</Room>
            {edge && !one ? <Edge i={i} at={at} x={x} name={edge(it, i)} onPress={() => go(i)} /> : null}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

/** How much of the next card looks in. */
const PEEK = gutter + 20;
/** A card at the side shows a plain edge with its name, not half of its words. It clears as the card comes in. */
function Edge({ i, at, x, name, onPress }: { i: number; at: number; x: SharedValue<number>; name: string; onPress: () => void }) {
  const l = useLook();
  const off = i !== at;
  const s = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, (Math.abs(x.value - i) - 0.45) / 0.4)) }));
  return (
    <Animated.View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden pointerEvents={off ? "auto" : "none"} style={[{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, borderRadius: radius, overflow: "hidden", backgroundColor: l.c.card }, s]}>
      <Press onPress={onPress} label={name} style={{ flex: 1, justifyContent: "center", alignItems: i < at ? "flex-end" : "flex-start" }}>
        <View style={{ width: PEEK, alignItems: "center", justifyContent: "center" }}>
          {l.fit === "wide" ? (
            <View style={{ width: 280, flexShrink: 0, transform: [{ rotate: "-90deg" }] }}>
              <T v="bold" tone="word" center>
                {name}
              </T>
            </View>
          ) : (
            <Icon name="back" turn={i < at ? 0 : 180} tone="word" />
          )}
        </View>
      </Press>
    </Animated.View>
  );
}

export type SwipeRowProps = {
  children: React.ReactNode;
  /** Swiped right: the yes. Leave it out where something must be read first. */
  yes?: { word: string; icon?: IconName; run: () => void };
  /** Swiped left, or the three dots: opens a panel with more. */
  more?: { word?: string; run: () => void };
  /** The dots are drawn by the row itself. */
  noDots?: boolean;
  testID?: string;
};
const FAR = 96;
/** Right says yes, left opens more. Only on Kavya's side, and always with a button that does the same. */
export function SwipeRow({ children, yes, more, noDots, testID }: SwipeRowProps) {
  const l = useLook();
  const { c, calm, width } = l;
  useEdgeBack();
  const x = useSharedValue(0);
  const armed = useSharedValue(0);
  const canYes = !!yes;
  const canMore = !!more;
  const run = (what: "yes" | "more") => (what === "yes" ? yes : more)?.run();
  const tick = () => haptic.select();
  const pan = Gesture.Pan()
        // Only a clearly sideways finger: scrolling the list always wins.
        .activeOffsetX([-18, 18])
        .failOffsetY([-12, 12])
        .onUpdate((e) => {
          const t = e.translationX;
          const free = (t > 0 && canYes) || (t < 0 && canMore);
          x.set(free ? t : t / 8);
          const now = free && Math.abs(t) > FAR ? 1 : 0;
          if (now !== armed.get()) {
            armed.set(now);
            if (now) scheduleOnRN(tick);
          }
        })
        .onEnd((e) => {
          const t = e.translationX;
          const far = Math.abs(t) > FAR || (Math.abs(e.velocityX) > 900 && Math.abs(t) > 40);
          armed.set(0);
          if (far && t > 0 && canYes) {
            x.set(withTiming(calm ? 0 : width, { duration: calm ? 0 : 200, easing: GLIDE }));
            scheduleOnRN(run, "yes");
            return;
          }
          if (far && t < 0 && canMore) scheduleOnRN(run, "more");
          x.set(withSpring(0, { velocity: e.velocityX, damping: 26, stiffness: 260, overshootClamping: true }));
        });
  // The row that flew off comes back when it was not taken out of the list (it failed, or was undone).
  React.useEffect(() => {
    const t = setTimeout(() => {
      if (x.get() >= width - 1) x.set(withTiming(0, { duration: 200, easing: GLIDE }));
    }, 900);
    return () => clearTimeout(t);
  });
  const face = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const left = useAnimatedStyle(() => ({ opacity: x.value > 4 ? 1 : 0, transform: [{ scale: armed.value && x.value > 0 ? 1.08 : 1 }] }));
  const right = useAnimatedStyle(() => ({ opacity: x.value < -4 ? 1 : 0 }));
  return (
    <View testID={testID}>
      {yes ? (
        <Animated.View aria-hidden style={[{ position: "absolute", top: 0, bottom: 0, left: 0, width: "60%", borderRadius: radius, backgroundColor: c.leafbg, flexDirection: "row", alignItems: "center", gap: 8, paddingLeft: 16, transformOrigin: "left" }, left]}>
          <Icon name={yes.icon ?? "check"} tone="good" />
          <T v="bold" tone="good">
            {yes.word}
          </T>
        </Animated.View>
      ) : null}
      {more ? (
        <Animated.View aria-hidden style={[{ position: "absolute", top: 0, bottom: 0, right: 0, width: "60%", borderRadius: radius, backgroundColor: c.tint, flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 8, paddingRight: 16 }, right]}>
          <T v="bold" tone="word">
            {more.word ?? "More"}
          </T>
          <Icon name="more" tone="word" />
        </Animated.View>
      ) : null}
      <GestureDetector gesture={pan}>
        <Animated.View style={face} accessibilityActions={[...(yes ? [{ name: "yes", label: yes.word }] : []), ...(more ? [{ name: "more", label: more.word ?? "More" }] : [])]} onAccessibilityAction={(e) => run(e.nativeEvent.actionName as "yes" | "more")}>
          <DotsRoom.Provider value={more && !noDots ? 46 : 0}>{children}</DotsRoom.Provider>
          {more && !noDots ? (
            <View style={{ position: "absolute", right: 2, top: 0, bottom: 0, justifyContent: "center" }}>
              <Press onPress={() => more.run()} label={more.word ?? "More"} testID={testID ? `${testID}-more` : undefined} style={{ width: 48, alignItems: "center", justifyContent: "center" }}>
                <Icon name="more" tone="soft" size="small" />
              </Press>
            </View>
          ) : null}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
