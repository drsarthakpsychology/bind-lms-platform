import * as React from "react";
import { Platform, View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useOffline } from "@/api/online";
import { toast, toastStore as store } from "@/lib/toast";
import { presets, Press } from "@/motion";
import { fonts, layout, space, useTheme } from "@/theme";
import { bottomChrome, toastBottom } from "./bottom-chrome";
import { T } from "./text";
import { frontWindow, useWindow, windows } from "./windows";

export { TOAST_ACTION_MS, toast, toastTime, type ToastAction } from "@/lib/toast";

/** "Back online" shows at most this often. */
export const BACK_GAP_MS = 30_000;
let lastBack = -BACK_GAP_MS;
/** Tests: forget when "Back online" was last shown. */
export function resetBackOnline(): void {
  lastBack = -BACK_GAP_MS;
}

/**
 * Mounted once at the root. The toast sits above the front screen's pinned
 * footer and the tab bar (both measured, see bottom-chrome.ts), in ink. The
 * host stays mounted so a toast leaves the way it came (rises 12px in 180ms,
 * drops and fades in 140ms); a new toast pushes the old one out.
 *
 * A sheet or pop-up is its own window above this one, so each has a host too
 * (`WindowToast`), and only the window in front draws the toast.
 */
export function ToastHost() {
  const offline = useOffline();
  // The offline pill goes away by itself; say once that the internet is back, so the change is not silent.
  const wasOffline = React.useRef(offline);
  React.useEffect(() => {
    // At most once in 30 seconds: a connection that keeps dropping must not keep talking.
    if (wasOffline.current && !offline && Date.now() - lastBack >= BACK_GAP_MS) {
      lastBack = Date.now();
      toast.show("Back online");
    }
    wasOffline.current = offline;
  }, [offline]);
  return <ToastLine id={0} />;
}

/**
 * The toast inside a sheet or pop-up (`id` from useWindow). At the top of the screen, over the
 * scrim: a sheet's own buttons sit at the bottom. It waits a moment first, so "Saved" with a sheet
 * that is closing shows once, on the page underneath.
 */
export function WindowToast({ id, place = "top" }: { id: number; place?: "top" | "bottom" }) {
  return <ToastLine id={id} place={place} wait={90} />;
}

/**
 * For a page that slides up as a card. On iPhone that card is a window over the app, so it draws
 * its own toast and the PIN screen goes above it; on Android it is part of the app and this does nothing.
 */
export function CardPage({ children }: { children: React.ReactNode }) {
  const ios = Platform.OS === "ios";
  const { id } = useWindow(ios);
  return (
    <>
      {children}
      {ios ? <WindowToast id={id} place="bottom" /> : null}
    </>
  );
}

function ToastLine({ id: mine, place = "bottom", wait = 0 }: { id: number; place?: "top" | "bottom"; wait?: number }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const { id, text: said, action } = store.use((s) => s);
  const front = windows.use(frontWindow) === mine;
  const [waited, setWaited] = React.useState(wait ? 0 : id);
  React.useEffect(() => {
    if (!wait || !front) return;
    const t = setTimeout(() => setWaited(id), wait);
    return () => clearTimeout(t);
  }, [id, wait, front]);
  const text = front && (!wait || waited === id) ? said : null;
  const bottom = bottomChrome.use((s) => toastBottom(s, insets.bottom)) + space[3];
  return (
    <View pointerEvents={action ? "box-none" : "none"} style={{ position: "absolute", left: 0, right: 0, ...(place === "top" ? { top: insets.top + space[2] } : { bottom }), alignItems: "center", paddingHorizontal: layout.gutter }}>
      {text ? (
        <Animated.View
          key={id}
          entering={reduce ? undefined : presets.toast()}
          exiting={reduce ? undefined : presets.toastOut()}
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
          style={{ maxWidth: 420, borderRadius: layout.radius, backgroundColor: c.band, paddingLeft: space[4], paddingRight: action ? space[1] : space[4], paddingVertical: action ? 0 : space[3], flexDirection: "row", alignItems: "center", gap: space[1] }}
        >
          <T v="small" tone="onBand" testID="toast" style={{ flexShrink: 1, paddingVertical: action ? space[3] : 0 }}>
            {text}
          </T>
          {action ? (
            <Press
              testID="toast-action"
              accessibilityRole="button"
              accessibilityLabel={action.label}
              scale={0.96}
              hitSlop={8}
              onPress={() => {
                // Once: the toast goes first, so a second tap has nothing to press.
                toast.hide();
                action.onPress();
              }}
              innerStyle={{ minHeight: layout.target, minWidth: layout.target, paddingHorizontal: space[3], alignItems: "center", justifyContent: "center" }}
            >
              <T v="small" tone="onBand" style={{ fontFamily: fonts.semibold, textDecorationLine: "underline" }}>
                {action.label}
              </T>
            </Press>
          ) : null}
        </Animated.View>
      ) : null}
    </View>
  );
}
