import * as React from "react";
import { View, type ViewStyle } from "react-native";
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";

import { recheckNow, useOffline } from "@/api/online";
import { haptic } from "@/lib/haptics";
import { toast } from "@/lib/toast";
import { Icon, type IconName } from "./icon";
import { useGround, useLook, useRoom, type Look } from "./look";
import { Pop } from "./motion";
import { T, type Tone } from "./text";
import { ms, OUT, radius, SPRING } from "./tokens";
import { Press } from "./touch";

export type ButtonProps = {
  children: string;
  icon?: IconName;
  /** A promise makes the button fill while it works, then show the tick. */
  onPress?: () => unknown;
  /** The word after it worked. */
  done?: string;
  /** Greyed, and why: "Choose an answer". */
  off?: string | false;
  /** Pale, for a white card beside the blue one. */
  soft?: boolean;
  /** Without internet it says so instead of trying. */
  needsNet?: boolean;
  /** Filling from outside: the app is sending, whatever page is open. */
  busy?: boolean;
  tone?: "problem";
  testID?: string;
  hint?: string;
};

/**
 * The main button. While it works it fills like a bar, then it shows a tick. A second tap while it works,
 * or on the tick, does nothing: `running` is set in the tap itself, before anything is drawn again.
 */
export function Button({ children, icon, onPress, done, off, soft, needsNet, busy, tone, testID, hint }: ButtonProps) {
  const l = useLook();
  const { c, calm } = l;
  const ground = useGround();
  const offline = useOffline();
  const running = React.useRef(false);
  const alive = React.useRef(true);
  const [state, setState] = React.useState<"rest" | "work" | "done">("rest");
  const fill = useSharedValue(0);
  const working = state === "work" || !!busy;
  React.useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  React.useEffect(() => {
    if (busy) fill.set(withTiming(0.92, { duration: 4000, easing: OUT }));
    else if (state === "rest") fill.set(0);
  }, [busy, state, fill]);

  const noNet = !!needsNet && offline;
  const press = () => {
    if (running.current || busy) return;
    if (noNet) {
      haptic.warn();
      toast.show("This needs internet.");
      void recheckNow();
      return;
    }
    const r = onPress?.();
    if (!r || typeof (r as Promise<unknown>).then !== "function") {
      haptic.tap();
      return;
    }
    running.current = true;
    haptic.tap();
    setState("work");
    cancelAnimation(fill);
    // It keeps moving but never arrives by itself: arriving means the server has answered.
    fill.set(0.04);
    fill.set(withSequence(withTiming(0.7, { duration: 900, easing: OUT }), withTiming(0.94, { duration: 9000, easing: OUT })));
    (r as Promise<unknown>).then(
      (v) => {
        if (!alive.current) return;
        if (v === false) return rest();
        haptic.success();
        fill.set(withTiming(1, { duration: 160, easing: OUT }));
        setState("done");
        setTimeout(rest, 1100);
      },
      () => {
        if (alive.current) rest();
      },
    );
  };
  const rest = () => {
    running.current = false;
    if (alive.current) setState("rest");
  };

  const bar = useAnimatedStyle(() => ({ transform: [{ scaleX: fill.value }] }));
  const grey = !!off || noNet;
  const face: ViewStyle = grey
    ? { backgroundColor: ground === "blue" ? "rgba(255,255,255,0.17)" : c.rest }
    : tone === "problem"
      ? { backgroundColor: c.brick }
      : soft
        ? { backgroundColor: c.tint }
        : { backgroundColor: c.lime };
  const words: Tone = grey ? (ground === "blue" ? "white" : "soft") : tone === "problem" ? "white" : soft ? "word" : "onLime";
  const text = state === "done" ? (done ?? "Done") : off ? off : noNet ? "Needs internet" : children;
  const sign = state === "done" ? "check" : grey ? (noNet ? "offline" : undefined) : icon;
  return (
    <Press onPress={press} off={!!off} role="button" label={text} hint={hint} state={{ busy: working, disabled: !!off }} testID={testID} style={{ minHeight: 56, borderRadius: radius, overflow: "hidden", justifyContent: "center", paddingVertical: 4, paddingHorizontal: 12, ...face }}>
      <Animated.View pointerEvents="none" style={[{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, backgroundColor: tone === "problem" ? "rgba(255,255,255,0.22)" : c.limeDone, transformOrigin: "left" }, bar, state === "rest" && !busy ? { opacity: 0 } : null]} />
      <Pop on={text} style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9 }}>
        {sign ? <Tick on={state === "done"} calm={calm}><Icon name={sign} tone={words} size="normal" /></Tick> : null}
        <T v="button" tone={words} center style={{ flexShrink: 1 }}>
          {text}
        </T>
      </Pop>
    </Press>
  );
}
function Tick({ on, calm, children }: { on: boolean; calm: boolean; children: React.ReactNode }) {
  const v = useSharedValue(1);
  React.useEffect(() => {
    if (!on || calm) return;
    v.set(0.6);
    v.set(withTiming(1, { duration: ms.arrive, easing: SPRING }));
  }, [on, calm, v]);
  const s = useAnimatedStyle(() => ({ transform: [{ scale: v.value }] }));
  return <Animated.View style={s}>{children}</Animated.View>;
}

export type QuietProps = { children: string; icon?: IconName; onPress?: () => void; tall?: boolean; tone?: "problem"; off?: boolean; needsNet?: boolean; testID?: string; label?: string; end?: IconName; /** Pressed in: the highlighter is on, a vote is given. */ on?: boolean };
export const tapHeight = (l: Look): number => Math.round(l.grow(40, 0.5));

/** Every button that is not the main one. On blue it is a darker blue, elsewhere pale. */
export function Quiet({ children, icon, onPress, tall, tone, off, needsNet, testID, label, end, on }: QuietProps) {
  const l = useLook();
  const { c, fit } = l;
  const ground = useGround();
  const room = useRoom();
  const offline = useOffline();
  const colour: Tone = on ? (ground === "blue" ? "word" : "white") : ground === "blue" ? "white" : tone === "problem" ? "problem" : "word";
  // Three in a row: the drawing above, the words below. As soon as they stand below each other it is a normal button.
  const high = !!tall && room < 150 && fit === "wide";
  const noNet = !!needsNet && offline;
  const press = () => {
    if (noNet) {
      toast.show("This needs internet.");
      void recheckNow();
      return;
    }
    onPress?.();
  };
  return (
    <Press onPress={press} off={off} testID={testID} label={label ?? children} state={on === undefined ? undefined : { selected: on }} style={{ flexGrow: 1, maxWidth: "100%", minHeight: high ? 84 : tapHeight(l), borderRadius: radius, paddingVertical: high ? 10 : 5, paddingHorizontal: high ? 8 : 10, opacity: off || noNet ? 0.5 : 1, backgroundColor: on ? (ground === "blue" ? c.card : c.blue) : ground === "blue" ? c.deep : tone === "problem" ? c.brickbg : c.tint, ...(high ? { justifyContent: "space-between", alignItems: "flex-start" } : { flexDirection: "row", alignItems: "center", justifyContent: tall ? "flex-start" : "center", gap: 8 }) }}>
      {icon ? <Icon name={icon} tone={colour} /> : null}
      <T v={high ? "small" : "bold"} tone={colour} center={!high && !tall} style={high ? { fontFamily: "VArchivo-NarrowBold", lineHeight: 17 } : { flexShrink: 1, lineHeight: Math.round(l.rem * 1.15) }}>
        {children}
      </T>
      {end ? <Icon name={end} tone={colour} size="small" /> : null}
    </Press>
  );
}

/** At the right of a title the word ends where the cards end. */
export const AtEnd = React.createContext(false);
/** A word in the page that can be pressed. */
export function Link({ children, onPress, testID, label }: { children: string; onPress?: () => void; testID?: string; label?: string }) {
  const { c } = useLook();
  const ground = useGround();
  const end = React.useContext(AtEnd);
  return (
    <Press onPress={onPress} testID={testID} label={label ?? children} style={{ justifyContent: "center", alignItems: end ? "flex-end" : "flex-start", alignSelf: "flex-start" }}>
      <View style={{ borderBottomWidth: 2, borderBottomColor: ground === "blue" ? "#ffffff" : c.word }}>
        <T v="bold">{children}</T>
      </View>
    </Press>
  );
}

/** On or off, at once. */
export function Toggle({ on, onChange, label, off, testID }: { on: boolean; onChange?: (on: boolean) => void; label: string; off?: boolean; testID?: string }) {
  const { c, calm } = useLook();
  const v = useSharedValue(on ? 1 : 0);
  React.useEffect(() => {
    v.set(withTiming(on ? 1 : 0, { duration: calm ? 0 : ms.small, easing: OUT }));
  }, [on, calm, v]);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: v.value * 24 }] }));
  const full = useAnimatedStyle(() => ({ opacity: v.value }));
  return (
    <Press
      onPress={() => {
        haptic.select();
        onChange?.(!on);
      }}
      off={off}
      role="switch"
      label={label}
      state={{ checked: on }}
      testID={testID}
      style={{ width: 60, alignItems: "center", justifyContent: "center", opacity: off ? 0.45 : 1 }}
    >
      <View style={{ width: 56, height: 32, borderRadius: 8, backgroundColor: c.rest, borderWidth: 2, borderColor: on ? c.blue : c.edge, padding: 1 }}>
        <Animated.View style={[{ position: "absolute", top: -2, left: -2, right: -2, bottom: -2, borderRadius: 8, backgroundColor: c.blue }, full]} />
        <Animated.View style={[{ width: 26, height: 26, borderRadius: 6, backgroundColor: "#ffffff", boxShadow: "0px 1px 3px rgba(16,19,31,0.3)", alignItems: "center", justifyContent: "center" }, knob]}>{on ? <Icon name="check" size="small" colour="#1f35e0" /> : null}</Animated.View>
      </View>
    </Press>
  );
}
