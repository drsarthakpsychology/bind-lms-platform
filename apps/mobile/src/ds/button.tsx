import * as React from "react";
import { ActivityIndicator, Pressable, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";

import { recheckNow, useOffline } from "@/api/online";
import { crumb } from "@/lib/breadcrumb";
import { curves, dur } from "@/motion";
import { fonts, layout, space, useTheme } from "@/theme";
import { T } from "./text";
import { toast } from "./toast";

const TALL = 56;
const ease = curves.standard;
/** The longest the double-tap guard holds when nothing redraws after a press. */
export const LOCK_MS = 500;
/** The longest a press on a greyed "needs the internet" button waits for the connection check. */
export const NET_WAIT_MS = 1500;

type ButtonProps = {
  label: string;
  onPress?: () => void;
  /** primary: the lime pill (one per screen). quiet: a stone pill. raised: a quiet pill that shows on a stone card. ink: the dark pill on a result. text: words only. danger: red words. */
  kind?: "primary" | "quiet" | "raised" | "ink" | "text" | "danger";
  /** A 44px pill for a row, a card or the field ("Scan in"). */
  small?: boolean;
  icon?: React.ReactNode;
  disabled?: boolean;
  /** Shows a small spinner in place of the icon and blocks presses. */
  busy?: boolean;
  /** Needs the server (Post, Hand in, Send): greyed out while the phone is offline. */
  needsServer?: boolean;
  /** A 56px target for a step that must not be missed or mis-tapped (primary and quiet). */
  tall?: boolean;
  /** Fills the width (default for primary and quiet). */
  full?: boolean;
  testID?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * Buttons are pills. The primary one is lime: the one live thing on a screen.
 * On press a button sinks to 0.97 over 120ms. No haptic: the result of the
 * action gives one when it matters (saved, wrong, done).
 */
export function Button({ label, onPress, kind = "primary", small, icon, disabled, busy, needsServer, tall, full, testID, accessibilityHint, style }: ButtonProps) {
  const c = useTheme();
  const reduce = useReducedMotion();
  const down = useSharedValue(0);
  const offline = useOffline();
  // A press on a greyed button checks the connection first; meanwhile it shows a spinner, like `busy`.
  const [checking, setChecking] = React.useState(false);
  const waitNet = !!needsServer && offline && !checking;
  // Greyed while offline, but still pressable: a press checks the connection at once and goes
  // ahead if it is back, so a short drop never leaves the button dead.
  const spinning = !!busy || checking;
  const blocked = disabled || spinning || waitNet;
  const stopped = !!disabled || !!busy;
  const hint = needsServer && offline && !checking ? "Needs the internet" : accessibilityHint;
  // Reduce Motion: no shrink; the pill dims a little instead, so a press still shows.
  const sunk = useAnimatedStyle(() => (reduce ? { opacity: 1 - down.value * 0.25 } : { transform: [{ scale: 1 - down.value * 0.03 }] }));
  const faded = useAnimatedStyle(() => ({ opacity: 1 - down.value * 0.35, transform: [{ scale: reduce ? 1 : 1 - down.value * 0.03 }] }));
  const pressIn = () => {
    down.set(reduce ? 1 : withTiming(1, { duration: dur.press, easing: ease }));
  };
  const pressOut = () => {
    down.set(reduce ? 0 : withTiming(0, { duration: dur.press, easing: ease }));
  };
  // A button that sends something (it has a `busy` state) takes one press until the screen has
  // drawn again: a quick second tap lands before `busy` has drawn, and used to post a doubt or a
  // reply twice. The guard lets go on the next draw, or after LOCK_MS when nothing redraws (a press
  // that changed nothing, a screen opened on top and closed again), or at once if the action throws:
  // it must never outlive its purpose and leave the button dead.
  const locked = React.useRef(false);
  const unlock = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const release = React.useCallback(() => {
    locked.current = false;
    if (unlock.current) clearTimeout(unlock.current);
    unlock.current = null;
  }, []);
  React.useEffect(() => {
    release();
  });
  // The connection check: a ref stops a second tap before the spinner has drawn, and a press
  // whose button has left the screen is dropped, not sent late.
  const checkingNow = React.useRef(false);
  const gone = React.useRef(false);
  React.useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      release();
    };
  }, [release]);
  const run = () => {
    crumb.action(label);
    onPress?.();
  };
  const press = () => {
    if (stopped || checking || checkingNow.current) return;
    if (needsServer && offline) {
      checkingNow.current = true;
      setChecking(true);
      // The check never holds a press for long: past NET_WAIT_MS the action goes ahead and its own
      // request says what went wrong (and a request that gets through marks the phone online).
      let settled = false;
      const finish = (go: boolean) => {
        if (settled) return;
        settled = true;
        clearTimeout(cap);
        checkingNow.current = false;
        if (gone.current) return;
        setChecking(false);
        if (go) run();
        else toast.show("No internet. Check your connection and try again.");
      };
      const cap = setTimeout(() => finish(true), NET_WAIT_MS);
      void recheckNow().then(finish, () => finish(true));
      return;
    }
    if (busy !== undefined) {
      if (locked.current) return;
      locked.current = true;
      if (unlock.current) clearTimeout(unlock.current);
      unlock.current = setTimeout(release, LOCK_MS);
    }
    try {
      run();
    } catch (e) {
      release();
      throw e;
    }
  };
  const a11y = { accessibilityRole: "button" as const, accessibilityLabel: label, accessibilityHint: hint, accessibilityState: { disabled: !!blocked, busy: spinning } };

  if (kind === "text" || kind === "danger") {
    return (
      <Pressable {...a11y} testID={testID} onPress={press} onPressIn={pressIn} onPressOut={pressOut} disabled={stopped} hitSlop={8} style={[{ minHeight: layout.target, justifyContent: "center", alignSelf: full ? "stretch" : "flex-start", alignItems: full ? "center" : "flex-start", opacity: blocked ? 0.5 : 1 }, style]}>
        <Animated.View style={[{ flexDirection: "row", alignItems: "center", gap: space[2] }, faded]}>
          <T v="button" tone={kind === "danger" ? "danger" : "link"}>
            {label}
          </T>
          {spinning ? <ActivityIndicator size="small" color={c.muted} /> : icon}
        </Animated.View>
      </Pressable>
    );
  }

  // Pills. primary: lime, the one live thing. quiet: stone. ink: your choice, confirmed (the button on a result).
  // A quiet pill on a stone card would vanish into it: `raised` sits one step lighter (white in light).
  const fill = kind === "raised" ? c.raised : blocked ? c.card : kind === "primary" ? c.primary : kind === "ink" ? c.ink : c.card;
  const tone = blocked ? "muted" : kind === "primary" ? "onPrimary" : kind === "ink" ? "onInk" : "ink";
  return (
    <Pressable {...a11y} testID={testID} onPress={press} onPressIn={pressIn} onPressOut={pressOut} disabled={stopped} hitSlop={small ? 4 : 0} style={[{ alignSelf: full === false || small ? "flex-start" : "stretch", opacity: blocked && kind !== "primary" ? 0.6 : 1 }, style]}>
      <Animated.View style={[{ minHeight: small ? 44 : tall ? TALL : kind === "primary" || kind === "ink" ? layout.primary : layout.target, paddingHorizontal: small ? space[4] : space[5], paddingVertical: small ? space[2] : space[3], borderRadius: 999, backgroundColor: fill, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space[2] }, sunk]}>
        <T v={small ? "small" : "button"} tone={tone} center style={[{ flexShrink: 1 }, small ? { fontFamily: fonts.bold } : null]}>
          {label}
        </T>
        {spinning ? <ActivityIndicator size="small" color={c.muted} /> : icon}
      </Animated.View>
    </Pressable>
  );
}
