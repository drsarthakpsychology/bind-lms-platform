import * as React from "react";
import { Platform, View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useOffline } from "@/api/online";
import { createStore } from "@/lib/store";
import { presets, Press } from "@/motion";
import { fonts, layout, space, useTheme } from "@/theme";
import { bottomChrome, toastBottom } from "./bottom-chrome";
import { T } from "./text";
import { frontWindow, useWindow, windows } from "./windows";

/** One thing the toast offers, for a slip that can be taken back ("Undo"). Runs once. */
export type ToastAction = { label: string; onPress: () => void };
type ToastState = { id: number; text: string | null; action?: ToastAction | null };
const store = createStore<ToastState>({ id: 0, text: null, action: null });
/** A toast with a button stays this long: time to read it and reach for the button. */
export const TOAST_ACTION_MS = 8000;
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
  /** `opts`: how long it stays (ms), or `{ action }` for one button on the toast (it then stays 8 seconds). */
  show(text: string, opts?: number | { ms?: number; action?: ToastAction }) {
    const action = typeof opts === "object" ? (opts.action ?? null) : null;
    const ms = (typeof opts === "number" ? opts : opts?.ms) ?? (action ? Math.max(TOAST_ACTION_MS, toastTime(text)) : toastTime(text));
    if (timer) clearTimeout(timer);
    store.set((s) => ({ id: s.id + 1, text, action }));
    timer = setTimeout(() => store.set({ text: null, action: null }), ms);
  },
  hide() {
    if (timer) clearTimeout(timer);
    store.set({ text: null, action: null });
  },
};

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
