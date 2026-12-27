import { usePathname } from "expo-router";
import * as React from "react";
import { View } from "react-native";
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";

import { growStore } from "@/next/nav/open";
import { useLook } from "./look";
import { GLIDE, ms, OUT } from "./tokens";

/** The page that opens may take a moment to draw on a slow phone; after this long the block goes anyway. */
const LONGEST_MS = 700;

/**
 * The signature movement: the block that was touched grows until it is the page, then its colour clears.
 * One empty coloured shape above everything (no children, so its size may be animated); the page itself opens
 * underneath and is never moved, so nothing heavy happens on a slow phone. Mounted once, in the frame.
 */
export function GrowHost() {
  const { calm, weak, width, height } = useLook();
  const s = growStore.use((x) => x);
  const path = usePathname();
  const box = React.useRef<React.ComponentRef<typeof View>>(null);
  const origin = React.useRef({ x: 0, y: 0 });
  const [live, setLive] = React.useState<typeof s | null>(null);
  const p = useSharedValue(0);
  const seen = useSharedValue(0);
  const last = React.useRef(0);
  const off = calm || weak;

  React.useEffect(() => {
    if (!s.rect || s.id === last.current) return;
    last.current = s.id;
    if (off) {
      growStore.set({ rect: null });
      return;
    }
    setLive({ ...s, rect: { ...s.rect, x: s.rect.x - origin.current.x, y: s.rect.y - origin.current.y } });
    cancelAnimation(p);
    cancelAnimation(seen);
    p.set(0);
    seen.set(1);
    p.set(withTiming(1, { duration: ms.grow, easing: GLIDE }));
    const t = setTimeout(() => {
      growStore.set({ rect: null });
      seen.set(withTiming(0, { duration: 160, easing: OUT }));
    }, LONGEST_MS);
    const end = setTimeout(() => setLive(null), LONGEST_MS + 400);
    return () => {
      clearTimeout(t);
      clearTimeout(end);
    };
  }, [s, off, p, seen]);

  // The new page is there: let its colour clear, as soon as the block has nearly covered the old one.
  const was = React.useRef(path);
  React.useEffect(() => {
    if (was.current === path) return;
    was.current = path;
    if (growStore.get().rect) seen.set(withDelay(150, withTiming(0, { duration: 240, easing: OUT })));
  }, [path, seen]);

  const r = live?.rect ?? { x: 0, y: 0, w: 0, h: 0 };
  const radius = live?.radius ?? 0;
  const style = useAnimatedStyle(() => {
    const k = p.value;
    return { opacity: seen.value, left: r.x * (1 - k), top: r.y * (1 - k), width: r.w + (width - r.w) * k, height: r.h + (height - r.h) * k, borderRadius: radius * (1 - k) };
  });
  return (
    <View ref={box} collapsable={false} pointerEvents="none" onLayout={() => box.current?.measureInWindow((x, y) => (origin.current = { x: x || 0, y: y || 0 }))} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 30 }} aria-hidden importantForAccessibility="no-hide-descendants">
      {live ? <Animated.View style={[{ position: "absolute", backgroundColor: live.colour }, style]} /> : null}
    </View>
  );
}
