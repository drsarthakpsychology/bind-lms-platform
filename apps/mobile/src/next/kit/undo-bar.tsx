import * as React from "react";
import { AccessibilityInfo, Platform, View } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { takeBack, undoStore } from "@/next/undo";
import { useLook } from "./look";
import { Arrive } from "./motion";
import { T } from "./text";
import { radius } from "./tokens";
import { Press } from "./touch";

/**
 * The Undo bar. `slot`: in the place of the title, where it covers nothing at all. `foot`: in the strip above the
 * fixed button or the tab bar, on pages that are scrolled down or have no title.
 */
export function UndoBar() {
  const l = useLook();
  const { c, fit } = l;
  const it = undoStore.use((s) => s.list[s.list.length - 1]);
  const said = it ? `${it.word}. ${it.note ?? ""}` : null;
  React.useEffect(() => {
    if (said && Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(said);
  }, [it?.id, said]);
  if (!it) return null;
  return (
    <Arrive key={it.id} from={-14}>
      <View testID="undo-bar" accessibilityLiveRegion="polite" style={{ flexDirection: "row", alignItems: "center", gap: 8, minHeight: 48, borderRadius: radius, overflow: "hidden", backgroundColor: c.strip, paddingLeft: 14, paddingRight: 2, paddingVertical: 2 }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <T v="bold" style={{ color: c.onStrip, lineHeight: Math.round(l.rem * 1.15) }}>
            {it.word}
          </T>
          {it.note && fit !== "tight" ? (
            <T v="small" style={{ color: c.onStrip, lineHeight: Math.round(l.rem * 1.12) }}>
              {it.note}
            </T>
          ) : null}
        </View>
        {it.noUndo ? null : <Press onPress={() => takeBack(it.id)} label={`Undo: ${it.word}`} testID="undo" style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 6, alignItems: "center", justifyContent: "center", backgroundColor: c.dark ? "rgba(16,19,31,0.16)" : "rgba(255,255,255,0.2)" }}>
          <T v="bold" style={{ color: c.onStrip }}>
            Undo
          </T>
        </Press>}
        <Clock until={it.until} ms={it.ms} colour={c.onStrip} />
      </View>
    </Arrive>
  );
}
/** The seconds as a thin line that runs out. */
function Clock({ until, ms, colour }: { until: number; ms: number; colour: string }) {
  const v = useSharedValue(1);
  React.useEffect(() => {
    const left = Math.max(0, until - Date.now());
    v.set(left / ms);
    v.set(withTiming(0, { duration: left, easing: Easing.linear }));
    return () => cancelAnimation(v);
  }, [until, ms, v]);
  const s = useAnimatedStyle(() => ({ transform: [{ scaleX: v.value }] }));
  return <Animated.View style={[{ position: "absolute", left: 0, right: 0, bottom: 0, height: 3, backgroundColor: colour, transformOrigin: "left" }, s]} />;
}
