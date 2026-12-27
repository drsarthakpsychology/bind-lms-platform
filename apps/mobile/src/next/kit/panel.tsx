import * as React from "react";
import { BackHandler, Platform, ScrollView, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { Button, Quiet } from "./button";
import { Card, Row, type RowProps } from "./card";
import { Above, useKeyboardHeight } from "./host";
import { Beside } from "./layout";
import { OnGround, Room, useLook } from "./look";
import { useShown } from "./motion";
import { CLOSE_KEYS, RevealContext, Round, type Reveal } from "./page";
import { T } from "./text";
import { GLIDE, gutter } from "./tokens";
import { Press } from "./touch";

/** Closes the panel in front with the phone's Back, before the page hears of it. */
export function useBack(on: boolean, close: () => void): void {
  const fn = React.useRef(close);
  React.useEffect(() => {
    fn.current = close;
  });
  React.useEffect(() => {
    if (!on) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      fn.current();
      return true;
    });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") fn.current();
    };
    if (Platform.OS === "web") window.addEventListener("keydown", key);
    return () => {
      sub.remove();
      if (Platform.OS === "web") window.removeEventListener("keydown", key);
    };
  }, [on]);
}

export type PanelProps = { open: boolean; onClose: () => void; title: string; children?: React.ReactNode; foot?: React.ReactNode; testID?: string; gap?: number };
/** Slides up from below for a quick choice, a filter or a yes. Bigger work gets a page. */
export function Panel(p: PanelProps) {
  const { shown, v } = useShown(p.open);
  useBack(p.open, p.onClose);
  if (!shown) return null;
  return (
    <Above>
      <Sheet {...p} v={v} />
    </Above>
  );
}

function Sheet({ open, onClose, title, children, foot, testID, gap = 8, v }: PanelProps & { v: ReturnType<typeof useShown>["v"] }) {
  const l = useLook();
  const { c, calm, width, height } = l;
  const insets = useSafeAreaInsets();
  const kb = useKeyboardHeight();
  const drag = useSharedValue(0);
  const tall = useSharedValue(400);
  const pan = React.useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetY(8)
        .onUpdate((e) => {
          // Up it hardly gives: there is nothing more above.
          drag.set(e.translationY > 0 ? e.translationY : e.translationY / 8);
        })
        .onEnd((e) => {
          if (e.translationY > 110 || e.velocityY > 700) {
            drag.set(withTiming(tall.get(), { duration: 200, easing: GLIDE }));
            scheduleOnRN(onClose);
          } else drag.set(withTiming(0, { duration: 220, easing: GLIDE }));
        }),
    [drag, tall, onClose],
  );
  const list = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const y = React.useRef(0);
  // A field low in a long panel comes into view: the page under the panel cannot do that for it.
  const reveal = React.useCallback<Reveal>((node) => {
    const box = list.current as unknown as Parameters<Reveal>[0];
    if (!node || !box) return;
    box.measureInWindow((_x, top, _w, h) =>
      node.measureInWindow((_a, fieldTop, _b, fieldHigh) => {
        const over = Math.min(fieldTop + fieldHigh + 12 - (top + h), fieldTop - top - 30);
        if (over > 0) list.current?.scrollTo({ y: y.current + over, animated: true });
      }),
    );
  }, []);
  const most = height * 0.92 - insets.top / 2;
  // While typing the panel stands on the keyboard and gets lower, so its title never leaves at the top.
  const sheet = useAnimatedStyle(() => ({ opacity: calm ? v.value : 1, maxHeight: most - kb.value, transform: [{ translateY: (calm ? 0 : (1 - v.value) * tall.value) + drag.value - Math.max(0, kb.value - (kb.value > 0 ? insets.bottom : 0)) }] }));
  const scrim = useAnimatedStyle(() => ({ opacity: v.value }));
  const wide = Math.min(560, width);
  return (
    <View style={{ flex: 1, justifyContent: "flex-end", alignItems: "center" }} accessibilityViewIsModal pointerEvents={open ? "auto" : "none"} testID={testID}>
      <Animated.View style={[{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: c.scrim }, scrim]}>
        <Press onPress={onClose} label="Close" squeeze={1} testID="panel-scrim" style={{ flex: 1 }} />
      </Animated.View>
      <Animated.View onLayout={(e) => tall.set(e.nativeEvent.layout.height)} style={[{ width: wide, backgroundColor: c.page, borderTopLeftRadius: 12, borderTopRightRadius: 12 }, sheet]}>
        <OnGround value="page">
          <Room width={wide - 2 * gutter}>
            <GestureDetector gesture={pan}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingTop: 14, paddingHorizontal: gutter, paddingBottom: 8 }}>
                <T v="h2" flex style={{ fontSize: Math.min(l.grow(12, 0.85), width * 0.074), lineHeight: Math.min(l.grow(12, 0.85), width * 0.074) * 1.08 }}>
                  {title}
                </T>
                <Round icon="cross" label="Close" onPress={onClose} testID="panel-close" />
              </View>
            </GestureDetector>
            <ScrollView ref={list} scrollEventThrottle={64} onScroll={(e) => void (y.current = e.nativeEvent.contentOffset.y)} style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: gutter, paddingTop: 2, paddingBottom: foot ? 12 : 20 + insets.bottom, gap }} keyboardShouldPersistTaps="handled" keyboardDismissMode={CLOSE_KEYS} showsVerticalScrollIndicator={false}>
              <RevealContext.Provider value={reveal}>{children}</RevealContext.Provider>
            </ScrollView>
            {foot ? <View style={{ paddingHorizontal: gutter, paddingTop: 4, paddingBottom: 16 + insets.bottom, gap: 8 }}>{foot}</View> : null}
          </Room>
        </OnGround>
      </Animated.View>
    </View>
  );
}

/** The rows of a choice inside a panel. */
export function Options({ items }: { items: (Pick<RowProps, "icon" | "title" | "sub" | "onPress" | "tone" | "end"> & { testID?: string })[] }) {
  return (
    <>
      {items.map((o, i) => (
        <Row key={i} {...o} grow={false} />
      ))}
    </>
  );
}

export type ConfirmProps = { open: boolean; onClose: () => void; title: string; children?: React.ReactNode; yes: string; no?: string; tone?: "problem"; onYes: () => unknown };
/** Asks once more. Only before deleting, and before writing to many. */
export function Confirm({ open, onClose, title, children, yes, no = "Not now", tone, onYes }: ConfirmProps) {
  return (
    <Panel
      open={open}
      onClose={onClose}
      title={title}
      testID="confirm"
      foot={
        <Beside min={8} grow={[2, 3]}>
          <Quiet onPress={onClose} testID="confirm-no">
            {no}
          </Quiet>
          <Button
            tone={tone}
            testID="confirm-yes"
            onPress={async () => {
              const r = await onYes();
              if (r !== false) onClose();
              return r;
            }}
          >
            {yes}
          </Button>
        </Beside>
      }
    >
      {children ? typeof children === "string" ? <T>{children}</T> : <Card>{children}</Card> : null}
    </Panel>
  );
}
