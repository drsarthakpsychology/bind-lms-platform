import * as React from "react";
import { ScrollView, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { lifted } from "./card";
import { useCovered, useKeyboardHeight } from "./host";
import { Icon, type IconName } from "./icon";
import { Fade } from "./layout";
import { useLook, useRoom } from "./look";
import { T } from "./text";
import { barEdge, barHeight, font, GLIDE, gutter, radius, radiusBar } from "./tokens";
import { Press } from "./touch";

/** The mark that slides under what is chosen. It is measured, so it fits any word and any text size. */
function useSlide(on: string) {
  const { calm } = useLook();
  const [places, setPlaces] = React.useState<Record<string, { x: number; w: number }>>({});
  const x = useSharedValue(0);
  const w = useSharedValue(0);
  const known = React.useRef(false);
  const here = places[on];
  React.useEffect(() => {
    if (!here) return;
    const d = known.current && !calm ? 240 : 0;
    known.current = true;
    x.set(d ? withTiming(here.x, { duration: d, easing: GLIDE }) : here.x);
    w.set(d ? withTiming(here.w, { duration: d, easing: GLIDE }) : here.w);
  }, [here, calm, x, w]);
  const style = useAnimatedStyle(() => ({ width: w.value, transform: [{ translateX: x.value }] }));
  const measure = (id: string) => (e: { nativeEvent: { layout: { x: number; width: number } } }) => {
    const { x: px, width } = e.nativeEvent.layout;
    setPlaces((p) => (p[id] && Math.abs(p[id].x - px) < 0.5 && Math.abs(p[id].w - width) < 0.5 ? p : { ...p, [id]: { x: px, w: width } }));
  };
  return { style, measure, here };
}

export type TabItem = { id: string; title: string; count?: number; tone?: "problem" };
/** Parts of one page. The page changes at once, the mark slides. */
export function Tabs({ items, on, onChange, testID }: { items: TabItem[]; on: string; onChange: (id: string) => void; testID?: string }) {
  const { c, calm } = useLook();
  const { style, measure, here } = useSlide(on);
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  React.useEffect(() => {
    if (here) scroll.current?.scrollTo({ x: Math.max(0, here.x - 40), animated: !calm });
  }, [here, calm]);
  const problem = items.find((i) => i.id === on)?.tone === "problem";
  return (
    <ScrollView ref={scroll} horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -gutter, flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: gutter, paddingVertical: 2 }} testID={testID} keyboardShouldPersistTaps="handled">
      <View style={{ flexDirection: "row", gap: 2 }} accessibilityRole="tablist">
        <Animated.View style={[{ position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: radius, backgroundColor: problem ? c.brickbg : c.tint }, style]} />
        {items.map((i) => (
          <View key={i.id} onLayout={measure(i.id)}>
            <Press onPress={() => onChange(i.id)} role="tab" label={i.count ? `${i.title}, ${i.count}` : i.title} state={{ selected: i.id === on }} testID={testID ? `${testID}-${i.id}` : `tab-${i.id}`} style={{ flexDirection: "row", gap: 6, paddingHorizontal: 12, alignItems: "center", justifyContent: "center" }}>
              <T v="bold" tone={i.tone === "problem" ? "problem" : i.id === on ? "word" : "soft"}>
                {i.title}
              </T>
              {i.count ? (
                <T v="bold" tone={i.id === on ? "word" : "soft"} style={{ fontFamily: font.text }}>
                  {String(i.count)}
                </T>
              ) : null}
            </Press>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

/** One of two or three ways to see the same thing. */
export function Segmented({ items, on, onChange, label, testID }: { items: string[]; on: number; onChange: (i: number) => void; label: string; testID?: string }) {
  const l = useLook();
  const { c, dark } = l;
  const room = useRoom();
  // One below another when a word would not fit its half.
  const need = items.map((i) => i.length * l.rem * 0.56 + 16);
  const even = Math.max(...need) <= (room - 6) / items.length;
  // One long word beside two short ones gets more room, before all of them go below each other.
  const under = !even && need.reduce((a, b) => a + b + 14, 0) > room - 6;
  return (
    <View testID={testID} accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: under ? "column" : "row", backgroundColor: c.rest, borderRadius: radius, padding: 3 }}>
      {items.map((w, i) => (
        <View key={w} style={under ? null : { flex: even ? 1 : need[i] }}>
          <Press onPress={() => onChange(i)} role="radio" label={w} state={{ checked: i === on }} testID={testID ? `${testID}-${i}` : undefined} style={{ alignItems: "center", justifyContent: "center", padding: 4, borderRadius: 6, ...(i === on ? { backgroundColor: c.lifted, boxShadow: "0px 1px 4px rgba(16,19,31,0.18)" } : null) }}>
            <T v="bold" center style={{ color: i === on ? (dark ? "#ffffff" : c.ink) : dark ? "#c2c7d8" : c.soft }}>
              {w}
            </T>
          </Press>
        </View>
      ))}
    </View>
  );
}

export type BarItem = { name: string; title: string; icon: IconName; count?: number };
/** The floating bar with its five even places, as wide as the cards. Its words never grow. */
export function TabBar({ items, on, onChange, admin }: { items: BarItem[]; on: string; onChange: (name: string) => void; admin?: boolean }) {
  const l = useLook();
  const { c, tablet } = l;
  const insets = useSafeAreaInsets();
  const covered = useCovered();
  const kb = useKeyboardHeight();
  const { style, measure } = useSlide(on);
  // While typing the bar goes: it would stand on the keyboard and take the place of the words.
  const away = useAnimatedStyle(() => ({ opacity: kb.value > 80 ? 0 : 1, transform: [{ translateY: kb.value > 80 ? 200 : 0 }] }));
  const bottom = barEdge + Math.max(0, insets.bottom - 4);
  return (
    <Animated.View pointerEvents="box-none" accessibilityElementsHidden={covered} importantForAccessibility={covered ? "no-hide-descendants" : "auto"} style={[{ position: "absolute", left: 0, right: 0, bottom: 0, zIndex: 20 }, away]}>
      <Fade height={14} colour={c.page} />
      <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 14, bottom: 0, backgroundColor: c.page }} />
      <View style={{ flexDirection: "row", paddingHorizontal: gutter, paddingBottom: bottom, width: "100%", maxWidth: tablet ? 560 : 504, alignSelf: "center" }}>
        <View style={[{ flex: 1, borderRadius: radiusBar, backgroundColor: c.card, padding: 4, height: barHeight }, lifted(l)]}>
          <View style={{ flex: 1, flexDirection: "row" }} accessibilityRole="tablist">
            <Animated.View style={[{ position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: 7, backgroundColor: c.tint }, style]} />
            {items.map((i) => {
              const mine = i.name === on;
              return (
                <View key={i.name} style={{ flex: 1 }} onLayout={measure(i.name)}>
                  <Press onPress={() => onChange(i.name)} role="tab" label={i.count ? `${i.title}, ${i.count} waiting` : i.title} state={{ selected: mine }} testID={`tab-${i.title.toLowerCase()}`} style={{ flexGrow: 1, minWidth: 0, minHeight: 56, alignItems: "center", justifyContent: "center", gap: 1 }}>
                    <Icon name={i.icon} size="bar" tone={mine ? "word" : "soft"} />
                    <T style={{ fontFamily: mine ? font.narrowBold : font.narrow, fontSize: 13, lineHeight: 17, color: mine ? c.word : c.soft, letterSpacing: admin ? -0.15 : 0 }}>{i.title}</T>
                    {i.count ? <View style={{ position: "absolute", top: 6, right: "22%", width: 10, height: 10, borderRadius: 3, backgroundColor: c.word, borderWidth: 1.5, borderColor: c.card }} /> : null}
                  </Press>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </Animated.View>
  );
}
