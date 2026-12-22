import type { BottomTabBarProps, BottomTabNavigationOptions } from "expo-router/build/layouts/Tabs";
import * as React from "react";
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Animated, { interpolate, useAnimatedReaction, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { reportTabBar } from "@/ds/bottom-chrome";
import { T } from "@/ds/text";
import { KeyboardState, useKeyboard } from "@/lib/keyboard";
import { fonts, useTheme, type Area } from "@/theme";
import { springs } from "./tokens";

export type TabIcon = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

/** Counts tab switches, so a screen can tell "its tab came to the front" from "the page above it closed". */
let switches = 0;
export function tabSwitchCount(): number {
  return switches;
}

const BAR_H = 60;

/**
 * The bar follows the keyboard (UI thread, frame by frame, through the app's
 * one keyboard hook so the edge-to-edge flags agree): it slides down behind
 * the keyboard as it opens and fades, leaves the layout once it is open
 * (Android would otherwise put the bar above the keyboard), comes back as soon
 * as the keyboard starts closing and slides up with it.
 */
function useKeyboardBar(barH: number) {
  const kb = useKeyboard();
  const [up, setUp] = React.useState(false);
  useAnimatedReaction(
    () => kb.state.value,
    (st, prev) => {
      if (st === prev) return;
      if (st === KeyboardState.OPEN) scheduleOnRN(setUp, true);
      else if (st === KeyboardState.CLOSING || st === KeyboardState.CLOSED) scheduleOnRN(setUp, false);
    },
  );
  const style = useAnimatedStyle(() => {
    const h = Math.max(0, kb.height.value);
    return { opacity: interpolate(h, [0, barH], [1, 0], "clamp"), transform: [{ translateY: interpolate(h, [0, barH], [0, barH], "clamp") }] };
  });
  return { up, style };
}

function TabItem({ label, Icon, focused, onPress, onLongPress, a11y }: { label: string; Icon?: TabIcon; focused: boolean; onPress: () => void; onLongPress: () => void; a11y?: string }) {
  const c = useTheme();
  const reduce = useReducedMotion();
  const press = useSharedValue(0);
  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 - press.value * 0.06 }] }));
  const color = focused ? c.accent : c.muted;
  return (
    <Pressable
      testID={focused ? "tab-current" : undefined}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={a11y ?? label}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={() => {
        if (!reduce) press.set(withSpring(1, springs.press));
      }}
      onPressOut={() => press.set(reduce ? 0 : withSpring(0, springs.press))}
      style={{ flex: 1, minWidth: 0, minHeight: BAR_H, alignItems: "center", justifyContent: "center" }}
    >
      <Animated.View style={[{ alignItems: "center", gap: 3 }, iconStyle]}>
        {Icon ? <Icon size={23} color={color} strokeWidth={focused ? 2.4 : 1.9} /> : null}
        {/* Every tab shows its name. Follows the phone's text size as far as a fifth of the screen allows. */}
        <T maxFontSizeMultiplier={1.15} numberOfLines={1} style={{ fontFamily: focused ? fonts.bold : fonts.semibold, fontSize: 12, lineHeight: 15, color }}>
          {label}
        </T>
      </Animated.View>
    </Pressable>
  );
}

/**
 * The blue mark over the current tab (not colour alone: the current tab also
 * has a heavier icon and name). It glides to the tab just pressed, on the UI
 * thread; the screen itself is already there. Reduce Motion: it is simply there.
 */
function TabMark({ index, count }: { index: number; count: number }) {
  const c = useTheme();
  const reduce = useReducedMotion();
  const w = useSharedValue(0);
  const at = useSharedValue(index);
  React.useEffect(() => at.set(reduce ? index : withSpring(index, springs.snappy)), [index, reduce, at]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: count ? (w.value / count) * at.value : 0 }] }));
  return (
    <View pointerEvents="none" onLayout={(e: LayoutChangeEvent) => w.set(e.nativeEvent.layout.width)} style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3 }}>
      <Animated.View testID="tab-mark" style={[{ width: `${100 / Math.max(1, count)}%`, alignItems: "center" }, style]}>
        <View style={{ width: 32, height: 3, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, backgroundColor: c.accent }} />
      </Animated.View>
    </View>
  );
}

/**
 * The bottom tab bar: five names in a row, always written, on the page's own
 * colour with a hairline above. The current one is blue with a bar over it.
 * The mark glides to the new tab; the screens switch at once and never slide:
 * tabs are peers, pressed all day. The page scrolls under the bar; `Screen tab` pads its content to clear it.
 *
 * Pass as `tabBar` to Expo Router's <Tabs>; give each screen its icon via `icons`.
 */
export function MotionTabBar({ state, descriptors, emitter, navigateToTab, insets, icons }: BottomTabBarProps & { icons: Record<string, TabIcon>; /** Kept for older callers; the bar wears one colour. */ areas?: Record<string, Area | undefined> }) {
  const c = useTheme();
  const kb = useKeyboardBar(BAR_H + insets.bottom);
  // Tell the toast how tall the bar is (nothing while it is behind the keyboard).
  React.useEffect(() => {
    if (kb.up) reportTabBar(0);
  }, [kb.up]);
  React.useEffect(() => () => reportTabBar(0), []);
  React.useEffect(() => {
    switches += 1;
  }, [state.index]);
  if (kb.up) return null;
  // The tabs this account has, in order.
  const shown = state.routes.filter((r) => StyleSheet.flatten((descriptors[r.key]?.options as BottomTabNavigationOptions | undefined)?.tabBarItemStyle)?.display !== "none");
  return (
    <Animated.View onLayout={(e: LayoutChangeEvent) => reportTabBar(Math.round(e.nativeEvent.layout.height))} style={[{ position: "absolute", left: 0, right: 0, bottom: 0, paddingBottom: insets.bottom, paddingLeft: Math.max(insets.left, 4), paddingRight: Math.max(insets.right, 4), backgroundColor: c.bg, borderTopWidth: StyleSheet.hairlineWidth, borderColor: c.cardLine }, kb.style]}>
      <View accessibilityRole="tablist" testID="tab-bar" style={{ flexDirection: "row", width: "100%", maxWidth: 560, alignSelf: "center" }}>
        <TabMark index={Math.max(0, shown.findIndex((r) => r.key === state.routes[state.index]?.key))} count={shown.length} />
        {shown.map((route) => {
          const focused = route.key === state.routes[state.index]?.key;
          const options = descriptors[route.key]?.options as BottomTabNavigationOptions | undefined;
          const label = typeof options?.title === "string" ? options.title : route.name;
          return (
            <TabItem
              key={route.key}
              label={label}
              Icon={icons[route.name]}
              focused={focused}
              a11y={options?.tabBarAccessibilityLabel}
              onPress={() => {
                const event = emitter.emit({
                  type: "tabPress",
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!focused && !event.defaultPrevented) navigateToTab(route.key);
              }}
              onLongPress={() => emitter.emit({ type: "tabLongPress", target: route.key })}
            />
          );
        })}
      </View>
    </Animated.View>
  );
}

/**
 * Tabs switch at once: they are peers, pressed dozens of times a session, so
 * nothing slides or fades between them (docs/DESIGN.md, motion rule 2).
 */
export function tabSceneOptions(_reduce?: boolean, _low?: boolean): Pick<BottomTabNavigationOptions, "animation"> {
  return { animation: "none" };
}
