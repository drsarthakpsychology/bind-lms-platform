import * as React from "react";
import { Platform, useColorScheme, useWindowDimensions, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import { settingsStore } from "@/lib/settings";
import { createStore } from "@/lib/store";
import { tellPhone } from "@/lib/tell-phone";
import { day, forColourBlind, gutter, night, type Colours } from "./tokens";
import { isWeakPhone } from "./weak";

/**
 * What every part needs to know: the colours, how large the words are, and how much room there is.
 *
 * Large text is solved here, once. The phone's own scaling is switched off in `T`; sizes are worked out from
 * `rem` instead. Words are written in rem, so they grow fully. Titles, huge numbers, icons and buttons are
 * written with `grow(px, rem)`, so they grow a little. Space and corners are plain points and never grow.
 * `fit` then says when things can no longer stand side by side (`Beside` does it for a screen).
 */
export type Fit = "wide" | "snug" | "tight";
export type Look = {
  c: Colours;
  dark: boolean;
  scale: number;
  rem: number;
  grow: (px: number, rem: number) => number;
  fit: Fit;
  width: number;
  height: number;
  tablet: boolean;
  calm: boolean;
  weak: boolean;
};

/** Set by the preview bar, the kit page and tests. Null means: as the phone says. */
export const lookStore = createStore<{ scale: number | null; theme: "light" | "dark" | null; calm: boolean | null }>({ scale: null, theme: null, calm: null });

export const MAX_SCALE = 2;
/** The same two borders as the model: 21 and 17 times the text size. */
export function fitOf(width: number, rem: number): Fit {
  const w = width / rem;
  return w <= 17 ? "tight" : w <= 21 ? "snug" : "wide";
}

export function makeLook(o: { width: number; height: number; scale: number; dark: boolean; calm: boolean; weak: boolean; blind?: boolean }): Look {
  const scale = Math.min(MAX_SCALE, Math.max(0.85, o.scale || 1));
  const rem = 16 * scale;
  const c = o.dark ? night : day;
  return {
    c: o.blind ? forColourBlind(c) : c,
    dark: o.dark,
    scale,
    rem,
    grow: (px, r) => px + r * rem,
    fit: fitOf(o.width, rem),
    width: o.width,
    height: o.height,
    tablet: o.width >= 700 && o.width >= 40 * rem,
    calm: o.calm,
    weak: o.weak,
  };
}

const LookContext = React.createContext<Look | null>(null);
const RoomContext = React.createContext<number | null>(null);
/** What the things inside stand on: blue changes the colour of words, quiet buttons and lines. */
export type Ground = "page" | "blue" | "brick";
const GroundContext = React.createContext<Ground>("page");

export const useGround = (): Ground => React.useContext(GroundContext);
export const OnGround = GroundContext.Provider;

const FALLBACK = makeLook({ width: 360, height: 740, scale: 1, dark: false, calm: true, weak: false });
/** Never throws: a part drawn outside the app (a test) gets a plain day look. */
export function useLook(): Look {
  return React.useContext(LookContext) ?? FALLBACK;
}

/** The width in points that the place you are in has. */
export function useRoom(): number {
  const l = useLook();
  return React.useContext(RoomContext) ?? l.width - 2 * gutter;
}
export function Room({ width, children }: { width: number; children?: React.ReactNode }) {
  return <RoomContext.Provider value={Math.max(80, Math.round(width))}>{children}</RoomContext.Provider>;
}

/** Fills its parent and gives everything inside the look. Once at the root, and once for each sample on the kit page (`fixed`). */
export function LookProvider({ children, fixed }: { children?: React.ReactNode; fixed?: { width?: number; height?: number; scale?: number; dark?: boolean } }) {
  const win = useWindowDimensions();
  const system = useColorScheme();
  const theme = settingsStore.use((s) => s.theme);
  const blind = settingsStore.use((s) => s.colourBlind);
  const reduce = !!useReducedMotion();
  const own = lookStore.use((s) => s);
  const [box, setBox] = React.useState<{ width: number; height: number } | null>(null);
  const width = fixed?.width ?? box?.width ?? win.width;
  const height = fixed?.height ?? box?.height ?? win.height;
  const scale = fixed?.scale ?? own.scale ?? win.fontScale ?? 1;
  const dark = fixed?.dark ?? (own.theme ? own.theme === "dark" : theme === "system" ? system === "dark" : theme === "dark");
  const calm = own.calm ?? reduce;
  const look = React.useMemo(() => makeLook({ width, height, scale, dark, calm, weak: isWeakPhone(), blind }), [width, height, scale, dark, calm, blind]);
  const choice = own.theme ?? theme;
  const small = !!fixed;
  React.useEffect(() => {
    if (!small) tellPhone(choice, look.c.page, look.dark);
  }, [small, choice, look.c.page, look.dark]);
  const inside = (
    <LookContext.Provider value={look}>
      <RoomContext.Provider value={null}>
        <GroundContext.Provider value="page">{children}</GroundContext.Provider>
      </RoomContext.Provider>
    </LookContext.Provider>
  );
  if (fixed) return inside;
  return (
    <View
      style={{ flex: 1, backgroundColor: look.c.page }}
      onLayout={(e) => {
        // The room of the app, not of the phone: split screen, a folded phone, the preview's frame.
        const { width: w, height: h } = e.nativeEvent.layout;
        // Android's keyboard may shrink the window; the look keeps the full height, so nothing jumps while typing.
        if (w > 0 && h > 0) setBox((b) => (b && Math.abs(b.width - w) < 1 && (Math.abs(b.height - h) < 1 || (Platform.OS !== "web" && h < b.height)) ? b : { width: w, height: h }));
      }}
    >
      {inside}
    </View>
  );
}
