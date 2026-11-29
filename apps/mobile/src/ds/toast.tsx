import * as React from "react";
import { View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useOffline } from "@/api/online";
import { createStore } from "@/lib/store";
import { presets } from "@/motion";
import { layout, space, useTheme } from "@/theme";
import { bottomChrome, toastBottom } from "./bottom-chrome";
import { T } from "./text";

type ToastState = { id: number; text: string | null };
const store = createStore<ToastState>({ id: 0, text: null });
let timer: ReturnType<typeof setTimeout> | undefined;

/** "Back online" shows at most this often. */
export const BACK_GAP_MS = 30_000;
let lastBack = -BACK_GAP_MS;
/** Tests: forget when "Back online" was last shown. */
export function resetBackOnline(): void {
  lastBack = -BACK_GAP_MS;
}

/** One short line that confirms something ("Saved", "Sent"). Goes away by itself. */
/**
 * How long a toast stays: long enough to read. Short lines keep the usual
 * 2.8s; longer ones get about 60ms a letter more, up to 7s.
 */
export function toastTime(text: string): number {
  return Math.max(2800, Math.min(7000, 1600 + text.length * 60));
}

export const toast = {
  show(text: string, ms = toastTime(text)) {
    if (timer) clearTimeout(timer);
    store.set((s) => ({ id: s.id + 1, text }));
    timer = setTimeout(() => store.set({ text: null }), ms);
  },
  hide() {
    if (timer) clearTimeout(timer);
    store.set({ text: null });
  },
};

/**
 * Mounted once at the root. The toast sits above the front screen's pinned
 * footer and the tab bar (both measured, see bottom-chrome.ts), in ink. The
 * host stays mounted so a toast leaves the way it came (rises 12px in 180ms,
 * drops and fades in 140ms); a new toast pushes the old one out.
 */
export function ToastHost() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const { id, text } = store.use((s) => s);
  const bottom = bottomChrome.use((s) => toastBottom(s, insets.bottom)) + space[3];
  // The offline pill goes away by itself; say once that the internet is back, so the change is not silent.
  const offline = useOffline();
  const wasOffline = React.useRef(offline);
  React.useEffect(() => {
    // At most once in 30 seconds: a connection that keeps dropping must not keep talking.
    if (wasOffline.current && !offline && Date.now() - lastBack >= BACK_GAP_MS) {
      lastBack = Date.now();
      toast.show("Back online");
    }
    wasOffline.current = offline;
  }, [offline]);
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, bottom, alignItems: "center", paddingHorizontal: layout.gutter }}>
      {text ? (
        <Animated.View
          key={id}
          entering={reduce ? undefined : presets.toast()}
          exiting={reduce ? undefined : presets.toastOut()}
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
          style={{ maxWidth: 420, borderRadius: layout.radius, backgroundColor: c.band, paddingHorizontal: space[4], paddingVertical: space[3] }}
        >
          <T v="small" tone="onBand" testID="toast">
            {text}
          </T>
        </Animated.View>
      ) : null}
    </View>
  );
}
