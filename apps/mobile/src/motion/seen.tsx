import * as React from "react";
import { useWindowDimensions, View, type StyleProp, type ViewStyle } from "react-native";
import { useDerivedValue, useReducedMotion, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";

import type { InkOpts, Shape } from "@/sketch/ink";
import { useMotionActive } from "./active";
import { DrawInk } from "./draw";
import { curves, dur } from "./tokens";

/**
 * A study figure that draws itself once, the first time it is really on
 * screen (a figure half way down a long section waits until it is scrolled
 * to), then stays drawn.
 *
 *   <Seen>
 *     <SketchSheet ...>
 *       <TraceInk k="curve" shape={{ t: "curve", pts }} o={BLUE} />            the line draws on
 *       <TraceInk k="second" shape={...} o={RED} from={0.5} />                  after the first
 *     </SketchSheet>
 *   </Seen>
 *
 * How it knows: it asks where it is on screen when it is laid out and then
 * every 300ms until at least a third of it is in view (a check, not a frame
 * driver: the drawing itself is one shared value on the UI thread). It stops
 * asking once seen, when the screen is not in front, and after 40 tries (then
 * it simply shows the figure). Reduce Motion: drawn in full, no checks.
 * Outside a `Seen`, `TraceInk` is a plain drawn shape.
 */
const SeenProgress = React.createContext<SharedValue<number> | null>(null);

const CHECK_MS = 300;
const MAX_CHECKS = 40;

/** One figure's run: a little longer than a progress fill, it is a drawing being made. */
export const TRACE_MS = dur.fill + dur.state;

export function Seen({ children, duration = TRACE_MS, style, testID }: { children?: React.ReactNode; duration?: number; style?: StyleProp<ViewStyle>; testID?: string }) {
  const reduce = useReducedMotion();
  const active = useMotionActive();
  const { height } = useWindowDimensions();
  const ref = React.useRef<React.ComponentRef<typeof View>>(null);
  const p = useSharedValue(reduce ? 1 : 0);
  const [done, setDone] = React.useState(!!reduce);
  const [laid, setLaid] = React.useState(false);
  React.useEffect(() => {
    if (done || !laid || !active) return;
    let tries = 0;
    let id: ReturnType<typeof setTimeout> | null = null;
    let live = true;
    const show = () => {
      if (!live) return;
      live = false;
      p.set(withTiming(1, { duration, easing: curves.inOut }));
      setDone(true);
    };
    const check = () => {
      if (!live) return;
      tries += 1;
      const node = ref.current;
      if (!node || typeof node.measureInWindow !== "function" || tries > MAX_CHECKS) return show();
      node.measureInWindow((_x: number, y: number, _w: number, h: number) => {
        if (!live) return;
        // Nothing measured yet (a view still off the tree): look again.
        const known = Number.isFinite(y) && Number.isFinite(h) && h > 0;
        if (known && y + h * 0.33 < height && y + h * 0.67 > 0) return show();
        id = setTimeout(check, CHECK_MS);
      });
    };
    check();
    return () => {
      live = false;
      if (id) clearTimeout(id);
    };
  }, [done, laid, active, duration, height, p]);
  return (
    <View ref={ref} testID={testID} collapsable={false} onLayout={laid ? undefined : () => setLaid(true)} style={style}>
      <SeenProgress.Provider value={p}>{children}</SeenProgress.Provider>
    </View>
  );
}

/**
 * A rough.js shape inside a `Seen` figure: it draws on between `from` and `to`
 * of the figure's run (0 to 1), so several lines can follow one another.
 * Same props as `Ink`; keep `shape` and `o` steady between renders (useMemo)
 * so a slider beside the figure does not rebuild the stroke.
 */
const PLAIN: InkOpts = {};

export function TraceInk({ k, shape, o = PLAIN, from = 0, to = 1 }: { k: string; shape: Shape; o?: InkOpts; from?: number; to?: number }) {
  const whole = React.useContext(SeenProgress);
  const full = useSharedValue(1);
  const src = whole ?? full;
  const part = useDerivedValue(() => Math.min(1, Math.max(0, (src.value - from) / Math.max(0.001, to - from))));
  return <DrawInk k={k} shape={shape} o={o} progress={part} stagger={0} />;
}
