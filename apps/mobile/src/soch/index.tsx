import { usePathname } from "expo-router";
import * as React from "react";
import { StyleSheet, View } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { settingsStore } from "@/lib/settings";
import { T } from "@/ds/text";
import { layout, space, useTheme } from "@/theme";
import { useMotionActive } from "@/motion/active";
import { useMotionTier } from "@/motion/tier";
import { sochAlt, sochLines, sochMood, sochQuiet, type SochPlace } from "./places";
import { SOCH_BLEND, SOCH_BOARD, SOCH_COLORS, SOCH_HEAD, SOCH_HOPS, SOCH_LOOPS, SOCH_SMALL, sochBox, sochLoop, sochParts, sochPose, type SochLoop, type SochPart, type SochShape, type SochState, type SochStep } from "./rig";

export { SOCH_STATES, type SochState } from "./rig";

/** Loops that are only for show stop after about this long (motion budget rule 7). A wait keeps going. */
const REST_AFTER = 8_000;
const SPRINGY = Easing.bezier(0.3, 1.35, 0.5, 1);

/** Each loop as plain columns of numbers, ready for the UI thread. */
const TRACKS = Object.fromEntries(
  Object.entries(SOCH_LOOPS).map(([name, { ms, steps }]) => {
    const list = steps as readonly (readonly [number, SochStep])[];
    const col = (f: (s: SochStep) => number) => list.map(([, s]) => f(s));
    return [name, { ms, at: list.map(([a]) => a), x: col((s) => s.x ?? 0), y: col((s) => s.y ?? 0), r: col((s) => s.r ?? 0), o: col((s) => s.o ?? 1), sx: col((s) => (s.s ?? 1) * (s.sx ?? 1)), sy: col((s) => (s.s ?? 1) * (s.sy ?? 1)) }];
  }),
) as Record<SochLoop, { ms: number; at: number[]; x: number[]; y: number[]; r: number[]; o: number[]; sx: number[]; sy: number[] }>;

/** The value of a loop column at `t`, easing in and out of each step like the website's loops. */
function between(t: number, at: number[], list: number[]): number {
  "worklet";
  let i = 1;
  while (i < at.length - 1 && t > at[i]!) i++;
  const u = Math.min(1, Math.max(0, (t - at[i - 1]!) / (at[i]! - at[i - 1]!)));
  return list[i - 1]! + (list[i]! - list[i - 1]!) * u * u * (3 - 2 * u);
}

type Scene = { state: SochState; before: SochState; small: boolean; k: number; ox: number; oy: number; still: boolean; run: boolean };

/** One flat picture, cut close to its shapes so it takes little memory. */
const Picture = React.memo(function Picture({ shapes, k, ox, oy }: { shapes: SochShape[]; k: number; ox: number; oy: number }) {
  const [x, y, w, h] = React.useMemo(() => sochBox(shapes), [shapes]);
  return (
    <Svg style={{ position: "absolute", left: (x - ox) * k, top: (y - oy) * k }} width={w * k} height={h * k} viewBox={`${x} ${y} ${w} ${h}`} accessible={false}>
      {shapes.map((s, i) => (
        <Path key={i} d={s.d} fill={s.f ? SOCH_COLORS[s.f] : "none"} stroke={s.s ? SOCH_COLORS[s.s] : "none"} strokeWidth={s.s ? s.w : 0} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </Svg>
  );
});

const hasEdge = (p: SochPart): boolean => Boolean(p.edge?.length || p.kids?.some(hasEdge));

function Part({ part, scene, edge }: { part: SochPart; scene: Scene; edge: boolean }) {
  const { state, before, small, k, ox, oy, still, run } = scene;
  const to = sochPose(part, state, small);
  const from = sochPose(part, before, small);
  // A part that is hidden now and was hidden before is not drawn at all.
  if ((edge && !hasEdge(part)) || (!to.o && (still || !from.o))) return null;
  return <Moving part={part} to={to} from={still ? to : from} loop={run && to.o ? sochLoop(part, state) : undefined} endless={state === "waiting"} edge={edge} scene={scene} k={k} ox={ox} oy={oy} still={still} />;
}

function Moving({ part, to, from, loop, endless, edge, scene, k, ox, oy, still }: { part: SochPart; to: ReturnType<typeof sochPose>; from: ReturnType<typeof sochPose>; loop?: SochLoop; endless: boolean; edge: boolean; scene: Scene; k: number; ox: number; oy: number; still: boolean }) {
  const x = useSharedValue(from.x);
  const y = useSharedValue(from.y);
  const r = useSharedValue(from.r);
  const s = useSharedValue(from.s);
  const o = useSharedValue(from.o);
  const t = useSharedValue(0);
  React.useEffect(() => {
    const go = (v: typeof x, n: number) => v.set(still ? n : withTiming(n, { duration: SOCH_BLEND, easing: SPRINGY }));
    go(x, to.x);
    go(y, to.y);
    go(r, to.r);
    go(s, to.s);
    o.set(still ? to.o : withTiming(to.o, { duration: 160 }));
  }, [still, to.x, to.y, to.r, to.s, to.o, x, y, r, s, o]);

  const track = loop ? TRACKS[loop] : undefined;
  const lag = part.lag ?? 0;
  React.useEffect(() => {
    if (!track) {
      t.set(withTiming(0, { duration: 160 }));
      return;
    }
    t.set(0);
    t.set(withDelay(lag * track.ms, withRepeat(withTiming(1, { duration: track.ms, easing: Easing.linear }), endless ? -1 : Math.max(1, Math.floor(REST_AFTER / track.ms)), false)));
    return () => cancelAnimation(t);
  }, [track, lag, endless, t]);

  // Turn and scale around the part's own point: a View turns around its middle.
  const side = scene.small ? SOCH_HEAD[2] : SOCH_BOARD[2];
  const px = (part.p[0] - ox - side / 2) * k;
  const py = (part.p[1] - oy - side / 2) * k;
  const style = useAnimatedStyle(() => {
    const at = (list?: number[], rest = 0) => (track && list ? between(t.value, track.at, list) : rest);
    return {
      opacity: o.value * at(track?.o, 1),
      transform: [
        { translateX: x.value * k + px },
        { translateY: y.value * k + py },
        { rotate: `${r.value}deg` },
        { scale: s.value },
        { translateX: at(track?.x) * k },
        { translateY: at(track?.y) * k },
        { rotate: `${at(track?.r)}deg` },
        { scaleX: at(track?.sx, 1) },
        { scaleY: at(track?.sy, 1) },
        { translateX: -px },
        { translateY: -py },
      ],
    };
  });
  const shapes = edge ? part.edge : part.shapes;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      {shapes?.length ? <Picture shapes={shapes} k={k} ox={ox} oy={oy} /> : null}
      {part.kids?.map((kid) => <Part key={kid.id} part={kid} scene={scene} edge={edge} />)}
    </Animated.View>
  );
}

/**
 * Soch, VIBHA's own brain in headphones. Decoration only: hidden from screen
 * readers, so the words beside him must say everything. Change `state` and he
 * blends into it. Everything moves on the UI thread with transform and opacity.
 * His loops rest while the screen is not in front and end by themselves
 * (except while waiting). Reduce Motion: a still picture. Low-end phones: he
 * still blends, but only a wait loops.
 *
 * Shapes and poses live in ./rig.ts, an exact copy of the website's
 * src/lib/soch/rig.ts. Change both together.
 *
 * Good places: answer feedback, a finished task, an empty or loading screen.
 * Never: beside study text, in a timed test, or while marking attendance.
 *
 *   <Soch state="right" size={96} />
 */
export function Soch({ state = "idle", size = 120, still: hold = false, testID }: { state?: SochState; /** Width and height. At 44 or under only the head is drawn. */ size?: number; /** No movement at all, for example while its row is scrolled out of sight. */ still?: boolean; testID?: string }) {
  const reduce = useReducedMotion();
  const active = useMotionActive();
  const { low } = useMotionTier();
  const still = hold || reduce;
  // Remember the state he is leaving, so its parts can fade out.
  const [seen, setSeen] = React.useState<{ now: SochState; before: SochState }>({ now: state, before: state });
  if (seen.now !== state) setSeen({ now: state, before: seen.now });
  const small = size <= SOCH_SMALL;
  const [ox, oy, side] = small ? SOCH_HEAD : SOCH_BOARD;
  const scene: Scene = { state, before: seen.now === state ? seen.before : seen.now, small, k: size / side, ox, oy, still, run: active && !still && (!low || state === "waiting") };

  const hop = useSharedValue(0);
  React.useEffect(() => {
    if (still || !SOCH_HOPS.includes(state)) return;
    hop.set(withSequence(withTiming(-0.4, { duration: 110 }), withTiming(1, { duration: 170, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 230, easing: Easing.in(Easing.quad) })));
    return () => {
      cancelAnimation(hop);
      hop.set(0);
    };
  }, [state, still, hop]);
  const hopStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -hop.value * size * 0.07 }, { scaleX: 1 - hop.value * 0.025 }, { scaleY: 1 + hop.value * 0.035 }] }));

  const parts = sochParts(small);
  return (
    <View style={{ width: size, height: size }} pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" testID={testID}>
      <Animated.View style={[StyleSheet.absoluteFill, hopStyle]}>
        {/* The white sticker edge of every part goes under all of them. */}
        {[true, false].map((edge) => parts.map((p) => <Part key={`${edge}-${p.id}`} part={p} scene={scene} edge={edge} />))}
      </Animated.View>
    </View>
  );
}

/** May he be here: the switch is on and this is not an area he never enters (./places). */
export function useSochHere(): boolean {
  const on = settingsStore.use((s) => s.soch !== false);
  const path = usePathname();
  return on && !sochQuiet(path);
}

/**
 * Soch in one of his places (./places, the same list as the website): the mood
 * comes from the list, he moves for a few seconds and rests, and he is a still
 * picture on a slow phone or with Reduce Motion. Hidden in Settings, or in an
 * area he never enters, the `fallback` shows instead.
 */
export function SochSpot({ place, size = 88, fallback = null, alt = sochAlt(place), testID = `soch-${place}` }: { place: SochPlace; size?: number; fallback?: React.ReactNode; /** The picture in plain words, for screen readers. */ alt?: string; testID?: string }) {
  const here = useSochHere();
  const { low } = useMotionTier();
  if (!here) return <>{fallback}</>;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={alt} testID={testID}>
      <Soch state={sochMood(place)} size={size} still={low} />
    </View>
  );
}

/** The first visit: Soch waves and names the one thing to do. Nothing at all when he is hidden. */
export function SochHello() {
  const here = useSochHere();
  const c = useTheme();
  if (!here) return null;
  return (
    <View testID="soch-hello" style={{ flexDirection: "row", alignItems: "center", gap: space[4], backgroundColor: c.card, borderRadius: layout.radiusLg, paddingVertical: space[3], paddingHorizontal: space[4] }}>
      <SochSpot place="welcome" size={88} />
      <T v="bodyStrong" style={{ flex: 1, minWidth: 0 }}>
        {sochLines("welcome")[0]}
      </T>
    </View>
  );
}
