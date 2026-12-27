import * as React from "react";
import { StyleSheet, View } from "react-native";
import { KeyboardState, useSharedValue, type SharedValue } from "react-native-reanimated";

import { useKeyboard } from "@/lib/keyboard";
import { createStore } from "@/lib/store";

/**
 * Things that stand above the page: panels, the Undo bar, short lines. They are drawn here, at the root of the
 * app, because the tab bar and the next page lie above a screen's own parts. A native window (Modal) is not
 * used: it would lie above the PIN lock.
 */
type Layer = { id: string; node: React.ReactNode };
const layers = createStore<{ list: Layer[] }>({ list: [] });
/** Something covers the page: a screen reader stays out of what is behind it. */
export const useCovered = (): boolean => layers.use((s) => s.list.length > 0);
export const isCovered = (): boolean => layers.get().list.length > 0;

export function Above({ children }: { children?: React.ReactNode }) {
  const id = React.useId();
  React.useLayoutEffect(() => {
    layers.set((s) => {
      const at = s.list.findIndex((l) => l.id === id);
      const next = { id, node: children };
      return { list: at < 0 ? [...s.list, next] : s.list.map((l, i) => (i === at ? next : l)) };
    });
  }, [children, id]);
  React.useLayoutEffect(() => () => layers.set((s) => ({ list: s.list.filter((l) => l.id !== id) })), [id]);
  return null;
}

export function AboveHost() {
  const list = layers.use((s) => s.list);
  return (
    <>
      {list.map((l) => (
        <View key={l.id} style={[StyleSheet.absoluteFill, { zIndex: 40 }]} pointerEvents="box-none">
          {l.node}
        </View>
      ))}
    </>
  );
}

/** The keyboard's height, frame by frame. Read once at the root: every reader would otherwise listen for itself. */
const KeyboardContext = React.createContext<{ height: SharedValue<number>; state: SharedValue<KeyboardState> } | null>(null);
export function KeyboardRoot({ children }: { children?: React.ReactNode }) {
  const k = useKeyboard();
  const value = React.useMemo(() => ({ height: k.height, state: k.state }), [k.height, k.state]);
  return <KeyboardContext.Provider value={value}>{children}</KeyboardContext.Provider>;
}
export function useKeyboardHeight(): SharedValue<number> {
  const none = useSharedValue(0);
  return React.useContext(KeyboardContext)?.height ?? none;
}

/**
 * What stands at the bottom of the page in front: the tab bar, a fixed button, a strip. The Undo bar and the short
 * lines stand above it, so they never cover a button. The last one that arrived is the one in front.
 */
const bottoms = createStore<{ list: { id: string; height: number }[] }>({ list: [] });
export function useBottomTold(height: number, on: boolean): void {
  const id = React.useId();
  React.useEffect(() => {
    if (!on) return;
    bottoms.set((s) => ({ list: [...s.list.filter((b) => b.id !== id), { id, height }] }));
    return () => bottoms.set((s) => ({ list: s.list.filter((b) => b.id !== id) }));
  }, [height, on, id]);
}
export const useBottom = (): number => bottoms.use((s) => s.list[s.list.length - 1]?.height ?? 0);
