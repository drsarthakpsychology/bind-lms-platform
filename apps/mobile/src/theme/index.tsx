import { useFocusEffect } from "expo-router";
import { setStatusBarStyle } from "expo-status-bar";
import * as React from "react";
import { StyleSheet, useColorScheme, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";

import { settingsStore } from "@/lib/settings";
import { tellPhone } from "@/lib/tell-phone";
import { useAreaName, neutralSwatch } from "./area";
import { dark, light, withColourBlind, type Palette, type Swatch } from "./tokens";

export * from "./tokens";
export { AreaProvider, neutralSwatch, useAreaName } from "./area";

const ThemeContext = React.createContext<Palette>(light);

/**
 * Follows the phone's light or dark setting unless the student chose one in
 * Settings. A change fades the old background away over the new colours.
 * `force` pins a look for a small part (no fade, nothing told to the phone).
 */
export function ThemeProvider({ children, force }: { children: React.ReactNode; force?: "light" | "dark" }) {
  const system = useColorScheme();
  const choice = settingsStore.use((s) => s.theme);
  const mode = force ?? (choice === "system" ? (system === "dark" ? "dark" : "light") : choice);
  const cvd = settingsStore.use((s) => s.colourBlind);
  const base = mode === "dark" ? dark : light;
  const palette = React.useMemo(() => (cvd ? withColourBlind(base) : base), [cvd, base]);

  // The colour the screen had before the last change, for the fade.
  const [shown, setShown] = React.useState(mode);
  const [from, setFrom] = React.useState<string | null>(null);
  if (shown !== mode) {
    setFrom((shown === "dark" ? dark : light).bg);
    setShown(mode);
  }

  React.useEffect(() => {
    if (!force) tellPhone(choice, palette.bg, palette.dark);
  }, [force, choice, palette]);

  // A forced look (tests, a light island such as a button on video) only changes the colours.
  if (force) return <ThemeContext.Provider value={palette}>{children}</ThemeContext.Provider>;
  return (
    <ThemeContext.Provider value={palette}>
      <View style={{ flex: 1, backgroundColor: palette.bg }}>
        {children}
        {from ? <Fade key={`${shown}-${from}`} color={from} onDone={() => setFrom(null)} /> : null}
      </View>
    </ThemeContext.Provider>
  );
}

/** The old background, fading out over the new theme. Never blocks a touch. */
function Fade({ color, onDone }: { color: string; onDone: () => void }) {
  const reduce = useReducedMotion();
  const o = useSharedValue(1);
  const done = React.useRef(onDone);
  React.useEffect(() => {
    done.current = onDone;
  });
  React.useEffect(() => {
    const ms = reduce ? 120 : 320;
    o.value = withTiming(0, { duration: ms, easing: Easing.bezier(0.23, 1, 0.32, 1) });
    const t = setTimeout(() => done.current(), ms + 40);
    return () => clearTimeout(t);
  }, [o, reduce]);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View pointerEvents="none" testID="theme-fade" style={[StyleSheet.absoluteFill, { backgroundColor: color }, style]} />;
}

/** The current colours. */
export function useTheme(): Palette {
  return React.useContext(ThemeContext);
}

/**
 * Ordinary pages: the parts made for the blue field (a back button, the title,
 * the "now" card) drawn on the page instead. `Screen` puts its top bar and head
 * in this, so one part works on a page and on a blue screen.
 */
export function PageField({ children }: { children: React.ReactNode }) {
  const c = useTheme();
  const page = React.useMemo(() => onPage(c), [c]);
  return <ThemeContext.Provider value={page}>{children}</ThemeContext.Provider>;
}

/** A palette whose field is the page. */
export function onPage(c: Palette): Palette {
  return { ...c, field: c.bg, onField: c.ink, onFieldMuted: c.muted, fieldTint: c.card, mark: c.accent };
}

/** The accent family of the area this part sits in (neutral greys outside one), and whether there is one. */
export function useAccent(): Swatch & { on: boolean } {
  const c = useTheme();
  const a = useAreaName();
  return a ? { ...c.areas[a], on: true } : { ...neutralSwatch(c), on: false };
}

/**
 * For a screen with a dark top (the blue field, the lecture player): light
 * status bar icons while it is in front, back to the theme's when it leaves.
 */
export function useLightStatusBar(on = true) {
  const c = useTheme();
  useFocusEffect(
    React.useCallback(() => {
      if (!on) return;
      setStatusBarStyle("light");
      return () => setStatusBarStyle(c.dark ? "light" : "dark");
    }, [c.dark, on]),
  );
}
