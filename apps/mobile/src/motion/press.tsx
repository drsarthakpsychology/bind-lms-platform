import * as React from "react";
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { GestureDetector, useLongPressGesture } from "react-native-gesture-handler";
import Animated, { makeMutable, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming, type SharedValue } from "react-native-reanimated";
import { scheduleOnUI } from "react-native-worklets";

import { haptic } from "@/lib/haptics";
import { curves, dur, springs } from "./tokens";

type Feel = "select" | "tap" | "none";

/**
 * How a pressed thing moves: "spring" (rows, cards, chips), "squish" (pebbles
 * and round buttons: a wobble on release), "timing" (the Button pill, 120ms).
 */
export type PressMove = "spring" | "squish" | "timing";

/**
 * The touch that drives the press look never becomes a long press: it only
 * begins (finger down) and ends (finger up, moved away, or taken by a scroll).
 * So it never takes the touch from the Pressable, which still owns the press.
 */
const NEVER_MS = 10 * 60_000;
/** A finger that moved this far is scrolling or dragging, not pressing: the look lets go. */
export const PRESS_SLOP = 10;
/** Touches that begin this close together are one finger landing on a thing inside another. */
const SAME_TOUCH_MS = 60;
/** A JS press-in this soon after the UI thread showed the press is the same press, arriving late. */
const LATE_JS_MS = 700;

// One finger, one pressed thing: when a button sits inside a card, both see the finger land.
// The deepest one takes it, and only the owner shows the press. UI thread only.
const owner = makeMutable(0);
const ownerDepth = makeMutable(0);
const ownerAt = makeMutable(0);
let nextId = 1;
const Depth = React.createContext(0);

const Rooted = React.createContext(false);

/**
 * Goes once around the app, inside its GestureHandlerRootView: pressable
 * things inside start their look on the UI thread. Anything drawn outside it
 * (a crash screen shown in place of the whole app, a bare test) keeps
 * working with the JS press alone.
 */
export function PressRoot({ children }: { children: React.ReactNode }) {
  return <Rooted.Provider value>{children}</Rooted.Provider>;
}

/** Tells pressable things inside that they sit inside another pressable thing. */
export function PressDepth({ depth, children }: { depth: number; children: React.ReactNode }) {
  return <Depth.Provider value={depth}>{children}</Depth.Provider>;
}

/** The value a press moves to, with its animation. Runs on the UI thread. */
export function pressTo(v: 0 | 1, move: PressMove, reduce: boolean): number {
  "worklet";
  if (move === "timing") return reduce ? v : withTiming(v, { duration: dur.press, easing: curves.standard });
  if (reduce) return withTiming(v, { duration: dur.micro });
  return withSpring(v, v === 0 && move === "squish" ? springs.bouncy : springs.press);
}

/**
 * The press look, started on the UI thread the moment the finger lands, so it
 * shows even while the JS thread is busy (MOTION.md rule 13).
 *
 *  - `gesture` goes on a `GestureDetector` around the Pressable. It only
 *    watches the finger: the Pressable still decides what a press is.
 *  - `read()` is the 0..1 value for `useAnimatedStyle`.
 *  - `handlers` (onPressIn, onPressOut) are the fallback for a touch the
 *    gesture did not see (the hit slop around a small target, tests). They do
 *    nothing when the gesture already showed that press.
 */
export function usePressFeel(move: PressMove = "spring", enabled = true, /** Tests find the gesture as `<testID>:feel`. */ testID?: string) {
  const reduce = useReducedMotion();
  const depth = React.useContext(Depth) + 1;
  const [id] = React.useState(() => nextId++);
  const p = useSharedValue(0);
  const held = useSharedValue(false);
  const lastUi = useSharedValue(0);
  const gesture = useLongPressGesture({
    enabled,
    testID: testID ? `${testID}:feel` : undefined,
    minDuration: NEVER_MS,
    maxDistance: PRESS_SLOP,
    cancelsTouchesInView: false,
    cancelsJSResponder: false,
    onBegin: () => {
      "worklet";
      pressBegin(p, held, lastUi, id, depth, move, reduce);
    },
    onFinalize: () => {
      "worklet";
      pressEnd(p, held, move, reduce);
    },
  });
  const read = React.useCallback(() => {
    "worklet";
    return owner.value === id ? p.value : 0;
  }, [id, p]);
  const handlers = React.useMemo(
    () => ({
      onPressIn: () => scheduleOnUI(jsPressIn, p, held, lastUi, id, depth, move, reduce),
      onPressOut: () => scheduleOnUI(jsPressOut, p, held, move, reduce),
    }),
    [p, held, lastUi, id, depth, move, reduce],
  );
  return { p, read, gesture, handlers, depth };
}

/** Finger down, seen on the UI thread. Exported for tests. */
export function pressBegin(p: SharedValue<number>, held: SharedValue<boolean>, lastUi: SharedValue<number>, id: number, depth: number, move: PressMove, reduce: boolean): void {
  "worklet";
  const now = Date.now();
  held.value = true;
  lastUi.value = now;
  p.value = pressTo(1, move, reduce);
  // Something deeper already took this same finger: it shows the press, this one does not.
  if (now - ownerAt.value < SAME_TOUCH_MS && ownerDepth.value > depth) return;
  owner.value = id;
  ownerDepth.value = depth;
  ownerAt.value = now;
}

/** Finger up, moved away, or the touch was taken (a scroll, a swipe). */
export function pressEnd(p: SharedValue<number>, held: SharedValue<boolean>, move: PressMove, reduce: boolean): void {
  "worklet";
  if (!held.value) return;
  held.value = false;
  p.value = pressTo(0, move, reduce);
}

function jsPressIn(p: SharedValue<number>, held: SharedValue<boolean>, lastUi: SharedValue<number>, id: number, depth: number, move: PressMove, reduce: boolean): void {
  "worklet";
  const now = Date.now();
  // The UI thread already showed this press (and may have let go already): do not play it twice.
  if (held.value || now - lastUi.value < LATE_JS_MS) return;
  owner.value = id;
  ownerDepth.value = depth;
  ownerAt.value = now;
  p.value = pressTo(1, move, reduce);
}

function jsPressOut(p: SharedValue<number>, held: SharedValue<boolean>, move: PressMove, reduce: boolean): void {
  "worklet";
  // The finger is still down as far as the UI thread knows (a late press-out of an earlier tap).
  if (held.value) return;
  p.value = pressTo(0, move, reduce);
}

/**
 * The press feel as a hook, for parts that keep their own Pressable: wrap the
 * Pressable in `<PressFeel gesture={gesture}>`, spread `handlers` on it and
 * put `style` on an Animated.View inside it. The look starts on the UI thread
 * at finger down. With Reduce Motion it dims instead of scaling.
 */
export function usePressScale(to = 0.97, /** Squish like something soft: wider and flatter while held, a small wobble on release. For pebbles and round buttons. */ squish = false, /** False while the thing cannot be pressed (disabled, busy). */ enabled = true, testID?: string) {
  const reduce = useReducedMotion();
  const { read, gesture, handlers, depth } = usePressFeel(squish ? "squish" : "spring", enabled, testID);
  const style = useAnimatedStyle(() => {
    const v = read();
    if (reduce) return { opacity: 1 - v * 0.3 };
    if (squish) return { transform: [{ scaleX: 1 + v * (1 - to) * 0.5 }, { scaleY: 1 - v * (1 - to) * 1.4 }] };
    return { transform: [{ scale: 1 - v * (1 - to) }] };
  });
  return { style, handlers, gesture, depth };
}

/**
 * Goes around a Pressable so its press look starts on the UI thread. Adds no
 * box of its own. `depth` (from the same hook) lets pressable things inside
 * know they are inside, so only the one under the finger shows the press.
 */
export function PressFeel({ gesture, depth, children }: { gesture: ReturnType<typeof usePressFeel>["gesture"]; depth?: number; children: React.ReactNode }) {
  const rooted = React.useContext(Rooted);
  const inner = rooted ? <GestureDetector gesture={gesture}>{children}</GestureDetector> : children;
  return depth ? <PressDepth depth={depth}>{inner}</PressDepth> : inner;
}

export type PressProps = Omit<PressableProps, "style" | "children"> & {
  children?: React.ReactNode;
  /** Outer box (size, margins, position). */
  style?: StyleProp<ViewStyle>;
  /** The part that scales (background, border, padding). */
  innerStyle?: StyleProp<ViewStyle>;
  /** How far it shrinks: 0.97 for rows and cards, 0.92 for small icons. */
  scale?: number;
  /** The haptic on press: none (default; plain navigation has none), "select" for picking a choice, "tap" for an action that commits. */
  feel?: Feel;
  /** Soft squish instead of an even shrink (pebbles, round buttons). */
  squish?: boolean;
};

/**
 * Anything you can press that is not a Button: scales to 0.97 on a stiff
 * spring while held (so the screen feels like it is listening), starting on
 * the UI thread at finger down. No haptic unless `feel` asks for one: opening
 * things is not a haptic moment. Use it for cards, tiles, icon buttons and custom rows.
 */
export function Press({ children, style, innerStyle, scale = 0.97, feel = "none", squish, onPress, onPressIn, onPressOut, ...rest }: PressProps) {
  const { style: anim, handlers, gesture, depth } = usePressScale(scale, squish, !rest.disabled, rest.testID);
  return (
    <PressFeel gesture={gesture} depth={depth}>
      <Pressable
        {...rest}
        onPressIn={(e) => {
          handlers.onPressIn();
          onPressIn?.(e);
        }}
        onPressOut={(e) => {
          handlers.onPressOut();
          onPressOut?.(e);
        }}
        onPress={
          onPress
            ? (e) => {
                if (feel === "select") haptic.select();
                else if (feel === "tap") haptic.tap();
                onPress(e);
              }
            : undefined
        }
        style={style}
      >
        <Animated.View style={[innerStyle, anim]}>{children}</Animated.View>
      </Pressable>
    </PressFeel>
  );
}
