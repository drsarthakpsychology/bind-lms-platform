import * as React from "react";
import { AccessibilityInfo, Platform, View } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { askStore, takeBack, undoStore, type Waiting } from "@/next/undo";
import { useLook } from "./look";
import { Arrive } from "./motion";
import { Confirm } from "./panel";
import { T } from "./text";
import { radius } from "./tokens";
import { Press } from "./touch";

/** The second line says only what is true now: nothing has gone out, it is on its way, or it is saved. */
export function underWord(it: Waiting, more: number): string {
  if (it.busy) return it.word;
  const also = more ? `${more} more can be undone after this` : "";
  // Nobody has heard of it while Undo stands here.
  const note = it.noUndo ? it.note : it.note?.replace(/\b(is|are) told\b/, `$1 told in ${Math.round(it.ms / 1000)} seconds`);
  const state = it.held ? [note, / in \d+ seconds/.test(note ?? "") ? "" : "Not sent yet"].filter(Boolean).join(". ") : it.undo && !it.answered ? "Saving" : (note ?? "");
  return [state, also].filter(Boolean).join(". ");
}

/**
 * The Undo bar. Several wait: the newest stands here, and after its Undo the one before it. Always in the strip above
 * the fixed button or the tab bar, so the name of the page stays in sight.
 */
export function UndoBar() {
  const l = useLook();
  const { c, fit } = l;
  const it = undoStore.use((s) => s.list[s.list.length - 1]);
  const more = undoStore.use((s) => s.list.filter((w) => !w.noUndo && !w.busy && w !== s.list[s.list.length - 1]).length);
  const under = it ? underWord(it, more) : "";
  const title = it?.busy ? "One moment" : it?.word;
  const said = it ? `${title}. ${under}` : null;
  React.useEffect(() => {
    if (said && Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(said);
  }, [it?.id, said]);
  if (!it) return null;
  return (
    <Arrive key={it.id} from={14}>
      <View testID="undo-bar" accessibilityLiveRegion="polite" style={{ flexDirection: "row", alignItems: "center", gap: 8, minHeight: 48, borderRadius: radius, overflow: "hidden", backgroundColor: c.strip, paddingLeft: 14, paddingRight: 2, paddingVertical: 5 }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <T v="bold" style={{ color: c.onStrip, lineHeight: Math.round(l.rem * 1.15) }}>
            {title}
          </T>
          {under && fit !== "tight" ? (
            <T v="small" style={{ color: c.onStrip, lineHeight: Math.round(l.rem * 1.12) }}>
              {under}
            </T>
          ) : null}
        </View>
        {it.noUndo ? null : <Press onPress={() => takeBack(it.id)} label={`Undo: ${it.word}`} testID="undo" style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 6, alignItems: "center", justifyContent: "center", backgroundColor: c.dark ? "rgba(16,19,31,0.16)" : "rgba(255,255,255,0.2)" }}>
          <T v="bold" style={{ color: c.onStrip }}>
            Undo
          </T>
        </Press>}
        {it.busy ? null : <Clock until={it.until} ms={it.ms} colour={c.onStrip} />}
      </View>
    </Arrive>
  );
}
/** The one question of `confirmed`. Mounted once in the frame. The button waits for the server's answer. */
export function AskHost() {
  const q = askStore.use((s) => s.q);
  const [last, setLast] = React.useState(q);
  if (q && q !== last) setLast(q);
  const x = q ?? last;
  if (!x) return null;
  return (
    <Confirm key={x.id} open={!!q} onClose={x.end} title={x.title} yes={x.yes} no={x.no} tone={x.tone} onYes={x.yesDo}>
      {x.body}
    </Confirm>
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
