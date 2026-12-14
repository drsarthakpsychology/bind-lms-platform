import { Tabs } from "expo-router";
import * as React from "react";
import { View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import { MotionTabBar, tabSceneOptions, useMotionTier, type TabIcon } from "@/motion";
import { useTheme, type Area } from "@/theme";

export type TabDef = { name: string; title: string; icon: TabIcon; /** The area the tab's screen wears: the bar's pill washes into its colour. */ area?: Area; /** Not shown in the bar (an account without this part); its address still opens it. */ hidden?: boolean };

/** Wait after the first tab appears before warming the others (Home's entry has played out by then). */
export const WARM_START_MS = 900;
/** Wait between two warmed tabs, so each one's drawing is its own short piece of work. */
export const WARM_GAP_MS = 250;
/** How long after a touch or a screen change nothing is warmed (the tap's own screen draws first). */
export const WARM_QUIET_MS = 700;
/** A touch that never reported its end stops counting after this long. */
export const WARM_TOUCH_MAX_MS = 5_000;

type Cancel = () => void;
type IdleGlobal = { requestIdleCallback?: (fn: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (h: number) => void };

const laterDefault = (fn: () => void, ms: number): Cancel => {
  const t = setTimeout(fn, ms);
  return () => clearTimeout(t);
};
const idleDefault = (fn: () => void): Cancel => {
  const g = globalThis as unknown as IdleGlobal;
  if (typeof g.requestIdleCallback === "function") {
    const h = g.requestIdleCallback(fn, { timeout: 1_000 });
    return () => g.cancelIdleCallback?.(h);
  }
  return laterDefault(fn, 0);
};

/**
 * Warms the other tabs one at a time: the first after WARM_START_MS, each in a quiet moment
 * (idle callback), WARM_GAP_MS apart. A touch or a screen change puts the next one off until
 * WARM_QUIET_MS after it, so a tap never lands in the middle of a tab being drawn.
 */
export function createTabWarmer(o: { names: readonly string[]; warm: (name: string) => void; now?: () => number; later?: (fn: () => void, ms: number) => Cancel; idle?: (fn: () => void) => Cancel }) {
  const now = o.now ?? Date.now;
  const later = o.later ?? laterDefault;
  const idle = o.idle ?? idleDefault;
  let i = 0;
  let lastActivity = -Infinity;
  let touchAt: number | null = null;
  let cancel: Cancel | null = null;
  let stopped = false;
  const busyFor = (): number => {
    const t = now();
    if (touchAt !== null && t - touchAt < WARM_TOUCH_MAX_MS) return WARM_QUIET_MS;
    return Math.max(0, WARM_QUIET_MS - (t - lastActivity));
  };
  const step = (): void => {
    if (stopped || i >= o.names.length) return;
    cancel = idle(() => {
      if (stopped) return;
      const wait = busyFor();
      if (wait > 0) {
        cancel = later(step, wait);
        return;
      }
      o.warm(o.names[i]!);
      i += 1;
      if (i < o.names.length) cancel = later(step, WARM_GAP_MS);
    });
  };
  cancel = later(step, WARM_START_MS);
  return {
    /** A screen change (tab press, focus, blur). */
    activity(): void {
      lastActivity = now();
    },
    touchStart(): void {
      touchAt = now();
      lastActivity = touchAt;
    },
    touchEnd(): void {
      touchAt = null;
      lastActivity = now();
    },
    stop(): void {
      stopped = true;
      cancel?.();
      cancel = null;
    },
  };
}

/**
 * The bottom tab bar, the same for every kind of account: a dark pill
 * floating over the layer, an icon per tab, the current tab a lime pill with
 * its name. Tabs switch at once. Each tab keeps its own place when you switch
 * away and back. See src/motion/tabbar.tsx and docs/DESIGN.md.
 *
 * The other tabs are drawn ahead, one at a time in quiet moments (never during a touch), so a
 * first visit never shows an empty frame and the app never stalls drawing them all at once.
 */
export function TabBar({ tabs }: { tabs: TabDef[] }) {
  const c = useTheme();
  const reduce = useReducedMotion();
  const { low } = useMotionTier();
  const icons = React.useMemo(() => Object.fromEntries(tabs.map((t) => [t.name, t.icon])), [tabs]);
  const areas = React.useMemo(() => Object.fromEntries(tabs.map((t) => [t.name, t.area])), [tabs]);
  const [warmed, setWarmed] = React.useState<ReadonlySet<string>>(() => new Set());
  // The same names, read by the warmer when the tab list changes (not during a render).
  const warmedRef = React.useRef<Set<string>>(new Set());
  const warmer = React.useRef<ReturnType<typeof createTabWarmer> | null>(null);
  // Hidden tabs (an account without that part) are never drawn ahead.
  const names = tabs
    .filter((t) => !t.hidden)
    .map((t) => t.name)
    .join("\n");
  React.useEffect(() => {
    const w = createTabWarmer({
      names: names.split("\n").filter((n) => n && !warmedRef.current.has(n)),
      // Drawn as a transition: React can pause it for a touch that arrives meanwhile.
      warm: (name) => {
        warmedRef.current.add(name);
        React.startTransition(() => setWarmed((s) => new Set(s).add(name)));
      },
    });
    warmer.current = w;
    return () => {
      w.stop();
      if (warmer.current === w) warmer.current = null;
    };
  }, [names]);
  const listeners = React.useMemo(() => ({ tabPress: () => warmer.current?.activity(), focus: () => warmer.current?.activity(), blur: () => warmer.current?.activity() }), []);
  return (
    <View style={{ flex: 1 }} onTouchStart={() => warmer.current?.touchStart()} onTouchEnd={() => warmer.current?.touchEnd()} onTouchCancel={() => warmer.current?.touchEnd()}>
      <Tabs
        tabBar={(props) => <MotionTabBar {...props} icons={icons} areas={areas} />}
        screenListeners={listeners}
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
          lazy: true,
          sceneStyle: { backgroundColor: c.bg },
          ...tabSceneOptions(!!reduce, low),
        }}
      >
        {tabs.map((t) => (
          <Tabs.Screen key={t.name} name={t.name} options={{ title: t.title, tabBarAccessibilityLabel: t.title, lazy: !warmed.has(t.name), ...(t.hidden ? { tabBarItemStyle: { display: "none" } } : null) }} />
        ))}
      </Tabs>
    </View>
  );
}
