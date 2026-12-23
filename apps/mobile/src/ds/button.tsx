import * as React from "react";
import { ActivityIndicator, Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import Svg from "react-native-svg";

import { recheckNow, useOffline } from "@/api/online";
import { crumb } from "@/lib/breadcrumb";
import { haptic } from "@/lib/haptics";
import { curves, DrawInk, dur, PressFeel, springs, usePressFeel } from "@/motion";
import { fonts, layout, space, useTheme } from "@/theme";
import { T } from "./text";
import { LOCK_MS, usePressLock } from "./press-lock";
import { toast } from "./toast";

const TALL = 56;
export { LOCK_MS };
/** The longest a press on a greyed "needs the internet" button waits for the connection check. */
export const NET_WAIT_MS = 1500;

type ButtonProps = {
  label: string;
  /** May return its promise: the button then takes no second press until it has settled. */
  onPress?: () => unknown;
  /** primary: the lime pill (one per screen). quiet: a stone pill. raised: a quiet pill that shows on a stone card. ink: the dark pill on a result. text: words only. danger: red words. */
  kind?: "primary" | "quiet" | "raised" | "ink" | "text" | "danger";
  /** A 44px pill for a row, a card or the field ("Scan in"). */
  small?: boolean;
  icon?: React.ReactNode;
  disabled?: boolean;
  /** Shows a small spinner in place of the icon and blocks presses. */
  busy?: boolean;
  /**
   * The action worked: the label gives way to a tick that draws itself and
   * `doneLabel` ("Saved"), in place, at the same size. Drive it with
   * `useDoneFlash()` so it clears itself after `dur.done`. Never blocks a
   * press: a new press goes ahead and the label comes back.
   */
  done?: boolean;
  /** The words of the done face. Default "Done". */
  doneLabel?: string;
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
 * Buttons are rounded rectangles, 10px, as on the website. The primary one is lime: the one live thing on a screen.
 * On press a button sinks to 0.97 over 120ms, started on the UI thread at
 * finger down. The main button also gives a light tap, unless what it does
 * already gave a haptic in the same moment (saved, wrong).
 */
export function Button({ label, onPress, kind = "primary", small, icon, disabled, busy, done, doneLabel = "Done", needsServer, tall, full, testID, accessibilityHint, style }: ButtonProps) {
  const c = useTheme();
  const reduce = useReducedMotion();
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
  // The press look starts on the UI thread at finger down (it shows even while JS is busy).
  const { read, gesture, handlers, depth } = usePressFeel("timing", !stopped, testID);
  // Reduce Motion: no shrink; the pill dims a little instead, so a press still shows.
  const sunk = useAnimatedStyle(() => (reduce ? { opacity: 1 - read() * 0.25 } : { transform: [{ scale: 1 - read() * 0.03 }] }));
  const faded = useAnimatedStyle(() => ({ opacity: 1 - read() * 0.35, transform: [{ scale: reduce ? 1 : 1 - read() * 0.03 }] }));
  const pressIn = handlers.onPressIn;
  const pressOut = handlers.onPressOut;
  // A button that sends something (it has a `busy` state) takes one press until that action has
  // settled: a quick second tap lands before `busy` has drawn, and used to post a doubt or a reply
  // twice. See usePressLock for when it lets go; it never outlives its purpose and leaves the button dead.
  const { guard, release } = usePressLock(busy, label);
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
    try {
      return onPress?.();
    } finally {
      // After the action: a result it gave at once is felt instead (haptics.ts drops a tap that close).
      if (kind === "primary") haptic.tap();
    }
  };
  // With a `busy` state the press holds the next one off; without one, only for as long as a returned promise takes.
  const fire = () => guard(run, busy !== undefined);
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
        if (go) fire();
        else toast.show("No internet. Check your connection and try again.");
      };
      const cap = setTimeout(() => finish(true), NET_WAIT_MS);
      void recheckNow().then(finish, () => finish(true));
      return;
    }
    fire();
  };
  // The done face shows only while nothing is in flight.
  const showDone = !!done && !spinning;
  const face = useSharedValue(showDone ? 1 : 0);
  React.useEffect(() => {
    const to = showDone ? 1 : 0;
    face.set(reduce ? to : to ? withSpring(1, springs.bouncy) : withTiming(0, { duration: dur.state, easing: curves.out }));
  }, [showDone, reduce, face]);
  const labelFace = useAnimatedStyle(() => ({ opacity: 1 - Math.min(1, face.value), transform: [{ translateY: face.value * -8 }] }));
  const doneFace = useAnimatedStyle(() => ({ opacity: Math.min(1, face.value), transform: [{ translateY: (1 - face.value) * 8 }, { scale: 0.92 + 0.08 * Math.min(1, face.value) }] }));
  const a11y = { accessibilityRole: "button" as const, accessibilityLabel: showDone ? `${doneLabel}. ${label}` : label, accessibilityHint: hint, accessibilityState: { disabled: !!blocked, busy: spinning } };

  if (kind === "text" || kind === "danger") {
    return (
      <PressFeel gesture={gesture} depth={depth}>
      <Pressable {...a11y} testID={testID} onPress={press} onPressIn={pressIn} onPressOut={pressOut} disabled={stopped} hitSlop={8} style={[{ minHeight: layout.target, justifyContent: "center", alignSelf: full ? "stretch" : "flex-start", alignItems: full ? "center" : "flex-start", opacity: blocked ? 0.5 : 1 }, style]}>
        <Animated.View style={[{ flexDirection: "row", alignItems: "center", gap: space[2] }, faded]}>
          <T v="button" tone={kind === "danger" ? "danger" : "link"}>
            {showDone ? doneLabel : label}
          </T>
          {spinning ? <ActivityIndicator size="small" color={c.muted} /> : showDone ? <DoneTick color={kind === "danger" ? c.danger : c.link} on /> : icon}
        </Animated.View>
      </Pressable>
      </PressFeel>
    );
  }

  // Pills. primary: lime, the one live thing. quiet: stone. ink: your choice, confirmed (the button on a result).
  // A quiet pill on a stone card would vanish into it: `raised` sits one step lighter (white in light).
  const fill = kind === "raised" ? c.raised : blocked ? c.card : kind === "primary" ? c.primary : kind === "ink" ? c.ink : c.card;
  const tone = blocked ? "muted" : kind === "primary" ? "onPrimary" : kind === "ink" ? "onInk" : "ink";
  return (
    <PressFeel gesture={gesture} depth={depth}>
    <Pressable {...a11y} testID={testID} onPress={press} onPressIn={pressIn} onPressOut={pressOut} disabled={stopped} hitSlop={small ? 4 : 0} style={[{ alignSelf: full === false || small ? "flex-start" : "stretch", opacity: blocked && kind !== "primary" ? 0.6 : 1 }, style]}>
      <Animated.View style={[{ minHeight: small ? 44 : tall ? TALL : kind === "primary" || kind === "ink" ? layout.primary : layout.target, paddingHorizontal: small ? space[4] : space[5], paddingVertical: small ? space[2] : space[3], borderRadius: layout.radius, backgroundColor: fill, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space[2] }, sunk]}>
        <Animated.View style={[{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space[2], flexShrink: 1 }, labelFace]}>
          <T
            v={small ? "small" : "button"}
            tone={tone}
            center
            // Small labels are short words ("OPD"): never break them inside a word (Android mis-measures bold text and split "OPD" over two lines).
            numberOfLines={small ? 1 : undefined}
            textBreakStrategy="simple"
            style={[small ? { flexShrink: 0, fontFamily: fonts.bold } : { flexShrink: 1 }]}
          >
            {label}
          </T>
          {spinning ? <ActivityIndicator size="small" color={c.muted} /> : icon}
        </Animated.View>
        {done ? (
          <Animated.View pointerEvents="none" style={[{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space[2] }, doneFace]}>
            <DoneTick color={tone === "onInk" ? c.bg : c[tone]} on={showDone} />
            <T v={small ? "small" : "button"} tone={tone} accessibilityLiveRegion="polite" numberOfLines={1} style={small ? { fontFamily: fonts.bold } : undefined} testID={testID ? `${testID}-done` : "button-done"}>
              {doneLabel}
            </T>
          </Animated.View>
        ) : null}
      </Animated.View>
    </Pressable>
    </PressFeel>
  );
}

const TICK = { t: "path", d: "M5,12.5 L10,17.5 L19,7" } as const;

/** The small tick of a done face: drawn on as it lands (in full with Reduce Motion). */
function DoneTick({ color, on }: { color: string; on: boolean }) {
  return (
    <View style={{ width: 18, height: 18 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {on ? (
        <Svg width={18} height={18} viewBox="0 0 24 24">
          <DrawInk k="button-done-tick" shape={TICK} o={{ stroke: color, sw: 3.2, single: true, rough: 0.3 }} delay={dur.micro} duration={dur.enter} />
        </Svg>
      ) : null}
    </View>
  );
}

/**
 * A done face that clears itself: `flash()` turns it on for `dur.done`
 * (1.2s), then off. Pair it with a button's `done`.
 *
 *   const [saved, flashSaved] = useDoneFlash();
 *   const save = async () => { await send(); flashSaved(); };
 *   <Button label="Save" busy={sending} done={saved} doneLabel="Saved" onPress={save} />
 */
export function useDoneFlash(ms: number = dur.done): [boolean, () => void] {
  const [on, setOn] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const flash = React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setOn(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      setOn(false);
    }, ms);
  }, [ms]);
  return [on, flash];
}
