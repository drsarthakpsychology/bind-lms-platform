import { useIsFocused } from "expo-router";
import * as React from "react";
import { AppState } from "react-native";

/**
 * Is this part of the app in front right now? True by default; a `Screen`
 * wraps its content in `MotionActive`, so everything inside a screen that is
 * under another one (or a tab that is not the open one, or the whole app in
 * the background) reads false. Loops stop while it is false, and fills wait
 * for the first time it turns true, so a ring fills when it is first seen and
 * not out of sight in a tab that was drawn ahead of time.
 */
const Active = React.createContext(true);

function subscribe(cb: () => void): () => void {
  // Guarded: a stand-in for AppState (a test, an odd platform) may hand back nothing.
  const sub = AppState.addEventListener("change", cb) as { remove?: () => void } | undefined;
  return () => sub?.remove?.();
}
const inFront = () => AppState.currentState !== "background";

/** False while the app is in the background. */
export function useAppActive(): boolean {
  return React.useSyncExternalStore(subscribe, inFront, () => true);
}

/**
 * Marks its children as in front only while this screen has focus and the
 * app is open. Only this small part redraws on focus and blur; the children
 * it is given are not redrawn, only the parts that ask `useMotionActive`.
 * Must sit inside a route (it reads the route's focus).
 */
export function MotionActive({ children }: { children?: React.ReactNode }) {
  const parent = React.useContext(Active);
  const focused = useIsFocused();
  const app = useAppActive();
  return <Active.Provider value={parent && focused && app}>{children}</Active.Provider>;
}

/** For tests and stories: force the answer. */
export function MotionActiveValue({ value, children }: { value: boolean; children?: React.ReactNode }) {
  return <Active.Provider value={value}>{children}</Active.Provider>;
}

/** True while the nearest screen is in front and the app is open (true outside any screen). */
export function useMotionActive(): boolean {
  return React.useContext(Active);
}

/**
 * True from the first time this part is in front, and from then on. Use it to
 * hold a one-shot fill at its start while the screen is drawn out of sight.
 */
export function useFirstActive(): boolean {
  const active = useMotionActive();
  const [seen, setSeen] = React.useState(active);
  if (active && !seen) setSeen(true);
  return seen || active;
}
