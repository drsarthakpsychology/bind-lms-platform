import * as SplashScreen from "expo-splash-screen";
import * as React from "react";
import { Image, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { curves, dur, useSlow, Wait } from "@/motion";
import { fixed, space, useTheme } from "@/theme";

/**
 * Launch hand-off. The native splash (the wordmark on blue) stays up while
 * fonts, the session and settings load. A quick boot: the splash fades into
 * the first screen (`dur.splashOut`). A boot longer than `dur.waitHint`: the
 * splash fades to the same blue drawn by the app, with the brand wait and
 * "Opening VIBHA" under the wordmark, never an empty frame; when the app is
 * ready that view fades away over it.
 */

/** The splash's own size (app.config.ts: imageWidth 200, a square image). */
const SPLASH_SIZE = 200;
export const BOOT_LINE = "Opening VIBHA";

// The native splash fades out instead of cutting (not every platform has setOptions).
try {
  if (typeof SplashScreen.setOptions === "function") SplashScreen.setOptions({ duration: dur.splashOut, fade: true });
} catch {
  /* an older native module: the splash simply cuts */
}

let hidden = false;

/** Hide the native splash, once per run (later calls do nothing). The crash reset path calls it too. */
export function hideSplash(): void {
  if (hidden) return;
  hidden = true;
  try {
    void SplashScreen.hideAsync().catch(() => undefined);
  } catch {
    /* no native splash (web, tests) */
  }
}

/** Tests only: forget that the splash was hidden. */
export function resetSplashForTests(): void {
  hidden = false;
}

/**
 * When to hide the splash and what to draw meanwhile. `slow`: the boot has
 * passed `dur.waitHint`, so the splash is gone and the boot view shows.
 * `veil`: the app is ready after a slow boot, so the boot view fades away on
 * top of it. A fast boot never sees either.
 */
export function useSplashHandoff(ready: boolean): { slow: boolean; veil: boolean } {
  const slow = useSlow(!ready, dur.waitHint);
  const [wasSlow, setWasSlow] = React.useState(false);
  if (slow && !wasSlow) setWasSlow(true);
  React.useEffect(() => {
    if (ready || slow) hideSplash();
  }, [ready, slow]);
  return { slow, veil: ready && wasSlow };
}

/** The app's copy of the splash: the wordmark centred where the native one was, the brand wait under it. */
export function BootWait() {
  const c = useTheme();
  return (
    <View testID="boot-wait" accessible accessibilityRole="progressbar" accessibilityLabel={BOOT_LINE} style={{ flex: 1, backgroundColor: fixed.blue, alignItems: "center", justifyContent: "center" }}>
      <Image source={require("../../../assets/images/splash.png")} style={{ width: SPLASH_SIZE, height: SPLASH_SIZE }} resizeMode="contain" accessibilityIgnoresInvertColors />
      <View style={{ position: "absolute", left: 0, right: 0, top: "50%", marginTop: SPLASH_SIZE / 2 + space[2], alignItems: "center", gap: space[3] }}>
        <Wait size="inline" field late={false} testID="boot-mark" />
        {/* System font on purpose: the app's fonts may still be loading. */}
        <Text style={{ color: c.onField, fontSize: 15 }} maxFontSizeMultiplier={1.4}>
          {BOOT_LINE}
        </Text>
      </View>
    </View>
  );
}

/** After a slow boot: the boot view laid over the ready app, fading away once (`dur.splashOut`), then gone. */
export function BootVeil() {
  const [gone, setGone] = React.useState(false);
  const v = useSharedValue(1);
  React.useEffect(() => {
    // A fade is kept with Reduce Motion: nothing moves, the view only clears.
    v.set(
      withTiming(0, { duration: dur.splashOut, easing: curves.out }, (finished) => {
        if (finished) scheduleOnRN(setGone, true);
      }),
    );
    // Never leave the veil up if the animation callback does not come (tests, a dropped frame).
    const t = setTimeout(() => setGone(true), dur.splashOut + dur.state);
    return () => clearTimeout(t);
  }, [v]);
  const style = useAnimatedStyle(() => ({ opacity: v.value }));
  if (gone) return null;
  return (
    <Animated.View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={[{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }, style]}>
      <BootWait />
    </Animated.View>
  );
}
