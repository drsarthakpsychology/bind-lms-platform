import { Stack } from "expo-router";
import * as React from "react";
import { Platform } from "react-native";

import { useLook } from "@/next/kit";
import { isGrowing } from "@/next/nav/open";

/** Which pages grew out of a card, decided once when they open, so going back matches. */
const grown = new Map<string, boolean>();
function grew(key: string): boolean {
  if (!grown.has(key)) {
    if (grown.size > 80) grown.clear();
    grown.set(key, isGrowing());
  }
  return !!grown.get(key);
}

/**
 * Pages on top of each other. A page that grew out of a card fades under the growing block (kit/grow.tsx), any other
 * slides in from the side and follows the finger back. Less movement and weak phones: a short fade.
 */
export function PageStack({ children }: { children?: React.ReactNode }) {
  const { c, calm, weak } = useLook();
  const push = calm || weak ? ({ animation: "fade", animationDuration: 150 } as const) : ({ animation: Platform.OS === "web" ? "default" : "ios_from_right", animationDuration: 300, fullScreenGestureEnabled: true, animationMatchesGesture: true } as const);
  return <Stack screenOptions={({ route }) => ({ headerShown: false, contentStyle: { backgroundColor: c.page }, gestureEnabled: true, ...(grew(route.key ?? route.name) ? { animation: "fade", animationDuration: 200 } : push) })}>{children}</Stack>;
}
