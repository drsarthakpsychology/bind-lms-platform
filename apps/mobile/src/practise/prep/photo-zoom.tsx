import { X } from "lucide-react-native";
import * as React from "react";
import { Image, Modal, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useWindow } from "@/ds";

const MAX = 5;

/** A page of handwriting, full screen: pinch to enlarge, drag to move, tap twice to jump in and out. */
export function PhotoZoom({ uri, label, onClose }: { uri: string | null; label: string; onClose: () => void }) {
  const win = useWindow(!!uri);
  return (
    <Modal visible={!!uri && !win.hold} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      {uri ? <Zoom key={uri} uri={uri} label={label} onClose={onClose} /> : null}
    </Modal>
  );
}

function Zoom({ uri, label, onClose }: { uri: string; label: string; onClose: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const k = useSharedValue(1);
  const k0 = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const x0 = useSharedValue(0);
  const y0 = useSharedValue(0);
  const ms = reduce ? 0 : 200;

  const hold = (v: number, size: number, scale: number) => {
    "worklet";
    const edge = (size * (scale - 1)) / 2;
    return Math.max(-edge, Math.min(edge, v));
  };
  const pinch = Gesture.Pinch()
    .onStart(() => {
      k0.value = k.value;
    })
    .onUpdate((e) => {
      k.value = Math.max(1, Math.min(MAX, k0.value * e.scale));
      x.value = hold(x.value, width, k.value);
      y.value = hold(y.value, height, k.value);
    });
  const pan = Gesture.Pan()
    .onStart(() => {
      x0.value = x.value;
      y0.value = y.value;
    })
    .onUpdate((e) => {
      x.value = hold(x0.value + e.translationX, width, k.value);
      y.value = hold(y0.value + e.translationY, height, k.value);
    });
  const twice = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      const to = k.value > 1.2 ? 1 : 2.5;
      k.value = withTiming(to, { duration: ms });
      if (to === 1) {
        x.value = withTiming(0, { duration: ms });
        y.value = withTiming(0, { duration: ms });
      }
    });
  const moved = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }, { scale: k.value }] }));

  return (
    <GestureHandlerRootView style={[StyleSheet.absoluteFill, { backgroundColor: "#000000" }]}>
      <GestureDetector gesture={Gesture.Simultaneous(pinch, pan, twice)}>
        <Animated.View style={[{ width, height }, moved]}>
          <Image source={{ uri }} accessibilityLabel={label} resizeMode="contain" style={{ width: "100%", height: "100%" }} />
        </Animated.View>
      </GestureDetector>
      <View style={{ position: "absolute", top: insets.top + 8, right: 12 }}>
        <Pressable testID="zoom-close" accessibilityRole="button" accessibilityLabel="Close the photo" onPress={onClose} style={({ pressed }) => ({ width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", backgroundColor: "#ffffff", opacity: pressed ? 0.7 : 1 })}>
          <X size={22} color="#111111" />
        </Pressable>
      </View>
    </GestureHandlerRootView>
  );
}
