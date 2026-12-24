import { router, Stack } from "expo-router";
import { ArrowLeft, ChevronLeft } from "lucide-react-native";
import * as React from "react";
import { Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { edgeSwipe, useStackMotion } from "@/motion";
import { layout, space, useTheme } from "@/theme";

import { RoundButton } from "./layers";

/** Back to where you came from; a fresh link with nothing behind it lands on `home`. */
export function leave(home = "/home"): void {
  if (router.canGoBack()) router.back();
  else router.replace(home);
}

/** Hides the stack header for a screen that draws its own. `play` rises from the bottom and has no edge swipe. `drags`: the finger drags sideways here (a calendar, a slider), so iPhone's swipe back starts at the edge only. */
export function OwnHeader({ kind = "push", drags }: { kind?: "push" | "play" | "overlay" | "sheet"; drags?: boolean }) {
  const m = useStackMotion();
  return <Stack.Screen options={{ headerShown: false, ...m[kind], ...(kind === "play" ? { gestureEnabled: false } : null), ...(drags ? edgeSwipe : null) }} />;
}

/** The way back, as each phone draws it: a chevron on iPhone, an arrow on Android. */
export function BackIcon({ color }: { color: string }) {
  return Platform.OS === "ios" ? <ChevronLeft size={24} color={color} strokeWidth={2.25} /> : <ArrowLeft size={20} color={color} />;
}

/**
 * The small bar on the field: a round back button, and at most one thing on
 * the right. Pass it as `top` to a `Screen` with `safeTop`, so the field starts
 * right under the status bar with no empty band above the title.
 */
export function BackBar({ home, right, label = "Back", testID = "back" }: { home?: string; right?: React.ReactNode; label?: string; testID?: string }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ minHeight: 52, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingLeft: Math.max(layout.gutter, insets.left), paddingRight: Math.max(layout.gutter, insets.right), paddingTop: space[1] }}>
      <RoundButton onField label={label} testID={testID} onPress={() => leave(home)}>
        <BackIcon color={c.onField} />
      </RoundButton>
      {right}
    </View>
  );
}
