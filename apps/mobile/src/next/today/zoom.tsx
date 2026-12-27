import * as React from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withDecay, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { GLIDE } from "@/next/kit/tokens";
import { useLook } from "@/next/kit";

const MAX = 5;

/**
 * A page under his fingers: two fingers make it larger, two taps make it larger and small again, one finger moves it.
 * While it has its normal size a sideways swipe turns the page. `turn` gets 1 or -1.
 */
export function Zoom({ children, turn, id }: { children: React.ReactNode; turn: (by: 1 | -1) => void; id: string }) {
  const { calm } = useLook();
  const [box, setBox] = React.useState({ w: 0, h: 0 });
  const scale = useSharedValue(1);
  const from = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const x0 = useSharedValue(0);
  const y0 = useSharedValue(0);
  const ms = calm ? 0 : 220;

  // A new page begins at its normal size, at the top.
  React.useEffect(() => {
    scale.set(1);
    x.set(0);
    y.set(0);
  }, [id, scale, x, y]);

  const gesture = React.useMemo(() => {
    const limit = (v: number, size: number, s: number) => {
      "worklet";
      const most = Math.max(0, (size * (s - 1)) / 2);
      return Math.min(most, Math.max(-most, v));
    };
    const settle = () => {
      "worklet";
      if (scale.get() < 1.05) scale.set(withTiming(1, { duration: ms, easing: GLIDE }));
      const s = Math.max(1, scale.get());
      x.set(withTiming(s < 1.05 ? 0 : limit(x.get(), box.w, s), { duration: ms, easing: GLIDE }));
      y.set(withTiming(s < 1.05 ? 0 : limit(y.get(), box.h, s), { duration: ms, easing: GLIDE }));
    };
    const pinch = Gesture.Pinch()
      .onStart(() => {
        from.set(scale.get());
        x0.set(x.get());
        y0.set(y.get());
      })
      .onUpdate((e) => {
        const s = Math.min(MAX, Math.max(0.8, from.get() * e.scale));
        const k = s / from.get();
        // The point between the fingers stays between the fingers.
        const fx = e.focalX - box.w / 2;
        const fy = e.focalY - box.h / 2;
        scale.set(s);
        x.set(fx - (fx - x0.get()) * k);
        y.set(fy - (fy - y0.get()) * k);
      })
      .onEnd(settle);
    const pan = Gesture.Pan()
      .minDistance(8)
      .maxPointers(1)
      .onStart(() => {
        x0.set(x.get());
        y0.set(y.get());
      })
      .onUpdate((e) => {
        if (scale.get() > 1.05) {
          x.set(limit(x0.get() + e.translationX, box.w, scale.get()));
          y.set(limit(y0.get() + e.translationY, box.h, scale.get()));
        } else x.set(e.translationX * 0.5);
      })
      .onEnd((e) => {
        if (scale.get() > 1.05) {
          const mx = (box.w * (scale.get() - 1)) / 2;
          const my = (box.h * (scale.get() - 1)) / 2;
          x.set(withDecay({ velocity: e.velocityX, clamp: [-mx, mx] }));
          y.set(withDecay({ velocity: e.velocityY, clamp: [-my, my] }));
          return;
        }
        x.set(withTiming(0, { duration: ms, easing: GLIDE }));
        if (Math.abs(e.translationX) > 60 && Math.abs(e.translationX) > Math.abs(e.translationY)) scheduleOnRN(turn, e.translationX < 0 ? 1 : -1);
      });
    const twice = Gesture.Tap()
      .numberOfTaps(2)
      .maxDelay(260)
      .onEnd((e) => {
        const big = scale.get() > 1.05;
        const s = big ? 1 : 2.4;
        scale.set(withTiming(s, { duration: ms, easing: GLIDE }));
        x.set(withTiming(big ? 0 : limit(-(e.x - box.w / 2) * (s - 1), box.w, s), { duration: ms, easing: GLIDE }));
        y.set(withTiming(big ? 0 : limit(-(e.y - box.h / 2) * (s - 1), box.h, s), { duration: ms, easing: GLIDE }));
      });
    return Gesture.Race(Gesture.Simultaneous(pinch, pan), twice);
  }, [box, from, ms, scale, turn, x, x0, y, y0]);

  const s = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }, { scale: scale.value }] }));
  return (
    <GestureDetector gesture={gesture}>
      <View style={{ flex: 1, overflow: "hidden" }} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        <Animated.View style={[{ flex: 1 }, s]}>{children}</Animated.View>
      </View>
    </GestureDetector>
  );
}
