import * as React from "react";
import { BackHandler, Keyboard, Modal, Platform, StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { FullWindowOverlay } from "react-native-screens";

import { createStore } from "@/lib/store";

/**
 * The windows above the app. A sheet, a pop-up and (on iPhone) a page that slides up as a card
 * each live in their OWN window over the main one, so anything drawn in the main window is behind
 * them. Two things have to know that:
 *
 * - The PIN screen (`LockLayer`): it opens its own window above every other one. The sheet
 *   underneath stays exactly as it was, with what was typed in it, and is there again after the PIN.
 *   While it is up no new window may open (`useWindow().hold`): that one would land above the lock.
 * - The toast (`ToastHost`): the front window draws it, so a reason for a failed save is seen.
 */
type Windows = { stack: readonly number[]; covered: boolean };
export const windows = createStore<Windows>({ stack: [], covered: false });

let seq = 0;

/** The window in front draws the toast: the lock, else the newest open one, else (0) the app itself. */
export const LOCK_WINDOW = -1;
export const frontWindow = (s: Windows): number => (s.covered && s.stack.includes(LOCK_WINDOW) ? LOCK_WINDOW : (s.stack.filter((x) => x !== LOCK_WINDOW).at(-1) ?? 0));

const add = (id: number) => windows.set((s) => (s.stack.includes(id) ? s : { stack: [...s.stack, id] }));
const drop = (id: number) => windows.set((s) => (s.stack.includes(id) ? { stack: s.stack.filter((x) => x !== id) } : s));

/**
 * Called by everything that opens a window of its own. `id` goes to its ToastHost; `hold` is true
 * while the PIN screen is up: do not open now, stay as you are if already open.
 */
export function useWindow(open: boolean): { id: number; hold: boolean } {
  const [id] = React.useState(() => ++seq);
  const hold = windows.use((s) => s.covered);
  React.useEffect(() => {
    if (!open) return;
    add(id);
    return () => drop(id);
  }, [open, id]);
  return { id, hold };
}

/**
 * Holds the PIN screen and the other full gates. With no other window open they are drawn in the
 * app itself, as always (they fade in and lift away). With one open they get their own window on
 * top: a new dialog on Android, the window overlay on iPhone (which cannot open a second dialog).
 */
export function LockLayer({ children, toast }: { children: React.ReactNode; /** The toast for that window. */ toast?: React.ReactNode }) {
  const other = windows.use((s) => s.stack.some((x) => x !== LOCK_WINDOW));
  const up = !!children;
  // Once in its own window it stays there until it goes: moving back would drop the digits typed so far.
  const [own, setOwn] = React.useState(false);
  if (up && other && !own) setOwn(true);
  if (!up && own) setOwn(false);
  React.useLayoutEffect(() => {
    if (!up) return;
    Keyboard.dismiss();
    windows.set({ covered: true });
    return () => windows.set({ covered: false });
  }, [up]);
  const above = up && (own || other);
  React.useEffect(() => {
    if (!above) return;
    add(LOCK_WINDOW);
    return () => drop(LOCK_WINDOW);
  }, [above]);
  if (!above) return <>{children}</>;
  const inside = (
    <GestureHandlerRootView style={StyleSheet.absoluteFill} testID="lock-window">
      {children}
      {toast}
    </GestureHandlerRootView>
  );
  if (Platform.OS === "ios") return <FullWindowOverlay unstable_accessibilityContainerViewIsModal>{inside}</FullWindowOverlay>;
  // Back on the lock leaves the app, still locked; it never closes the lock.
  return (
    <Modal visible animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={() => BackHandler.exitApp()}>
      {inside}
    </Modal>
  );
}
