import { act, fireEvent, renderHook, screen } from "@testing-library/react-native";
import * as React from "react";
import { Text } from "react-native";
import * as Reanimated from "react-native-reanimated";
import Svg from "react-native-svg";

import { bottomChrome, toastBottom } from "@/ds/bottom-chrome";
import { ToastHost, toast } from "@/ds/toast";
import { Button, EmptyState, QuietEmpty, SkeletonCard, SkeletonChips, SkeletonGroup, SkeletonRow, SkeletonStatRow, SkeletonTile, SkeletonTitle, useDoneFlash } from "@/ds";
import { PixelLoader as OldPixelLoader, useSlow as oldUseSlow } from "@/moments/parts";
import { beats, dur as d, PixelLoader, useSlow, Wait, DrawInk, MaskLine, momentBeats, pathLength, PixelBurst, scaled, Sprite, sprites, Swap, useCelebrate } from "@/motion";
import { render } from "./utils";

describe("motion kit numbers and helpers", () => {
  it("measures rough.js path data", () => {
    expect(pathLength("M0 0 L3 4")).toBeCloseTo(5);
    expect(pathLength("M0 0 L3 4 L3 10")).toBeCloseTo(11);
    // A straight cubic is as long as its chord.
    expect(pathLength("M0 0 C1 0 2 0 3 0")).toBeCloseTo(3);
    expect(pathLength("M0 0 LNaN 4")).toBe(4);
    expect(pathLength("")).toBe(0);
  });

  it("scales particles for the tier, never below one", () => {
    expect(scaled(24, { low: true, particles: 0.5, pageBehind: false })).toBe(12);
    expect(scaled(1, { low: true, particles: 0.5, pageBehind: false })).toBe(1);
    expect(scaled(36, { low: false, particles: 1, pageBehind: true })).toBe(36);
  });

  it("orders a win: result, haptic, particles, sticker, stats", () => {
    const f = () => {};
    const win = momentBeats({ win: true, result: f, particles: f, sticker: f, stats: f });
    expect(win.map((b) => b.at)).toEqual([beats.result, beats.haptic, beats.particles, beats.sticker, beats.stats]);
    expect(win.find((b) => b.at === beats.particles)?.motion).toBe(true);
  });

  it("a loss never gets particles", () => {
    const loss = momentBeats({ win: false, result: () => {}, particles: () => {} });
    expect(loss.some((b) => b.motion)).toBe(false);
    expect(loss).toHaveLength(2);
  });

  it("with Reduce Motion, a moment runs in order at once and skips particles", async () => {
    const seen: string[] = [];
    const { result } = await renderHook(() => useCelebrate());
    await act(async () => result.current({ win: true, haptic: () => seen.push("haptic"), result: () => seen.push("result"), particles: () => seen.push("particles"), stats: () => seen.push("stats") }));
    expect(seen).toEqual(["result", "haptic", "stats"]);
  });
});

describe("toast placement", () => {
  const inset = 20;
  it("sits above the tab bar on a tab screen", () => {
    expect(toastBottom({ tabBar: 84, front: { id: 1, footer: 0, tab: true, kb: 0 } }, inset)).toBe(84);
  });
  it("sits above a footer and the tab bar together", () => {
    expect(toastBottom({ tabBar: 84, front: { id: 1, footer: 72, tab: true, kb: 0 } }, inset)).toBe(156);
  });
  it("sits above a footer on a pushed screen (the footer already holds the safe area)", () => {
    expect(toastBottom({ tabBar: 84, front: { id: 1, footer: 92, tab: false, kb: 0 } }, inset)).toBe(92);
  });
  it("sits above the safe area with neither, and rides the keyboard", () => {
    expect(toastBottom({ tabBar: 84, front: { id: 1, footer: 0, tab: false, kb: 0 } }, inset)).toBe(20);
    expect(toastBottom({ tabBar: 0, front: { id: 1, footer: 60, tab: false, kb: 300 } }, inset)).toBe(360);
  });

  it("the host follows what the front screen reports", async () => {
    await render(<ToastHost />);
    await act(async () => {
      bottomChrome.set({ tabBar: 80, front: { id: 9, footer: 70, tab: true, kb: 0 } });
      toast.show("Saved");
    });
    expect(screen.getByTestId("toast")).toBeTruthy();
    await act(async () => {
      toast.hide();
      bottomChrome.set({ tabBar: 0, front: null });
    });
  });
});

describe("motion kit parts render", () => {
  it("Swap shows the new content when its key changes", async () => {
    const view = await render(
      <Swap k={1}>
        <Text>First</Text>
      </Swap>,
    );
    await view.rerender(
      <Swap k={2} dir={1}>
        <Text>Second</Text>
      </Swap>,
    );
    expect(screen.getByText("Second")).toBeTruthy();
  });

  it("DrawInk, Sprite and MaskLine render; PixelBurst draws nothing with Reduce Motion", async () => {
    await render(
      <>
        <Svg width={120} height={40}>
          <DrawInk k="t-line" shape={{ t: "line", x1: 4, y1: 30, x2: 116, y2: 28 }} />
          <DrawInk k="t-nan" shape={{ t: "line", x1: NaN, y1: 30, x2: 116, y2: Infinity }} />
        </Svg>
        <Sprite frames={sprites.loader} loops={-1} testID="sprite" />
        <MaskLine h={24}>
          <Text>Rises</Text>
        </MaskLine>
        <PixelBurst fire={1} bursts={3} />
      </>,
    );
    expect(screen.getByTestId("sprite")).toBeTruthy();
    expect(screen.getByText("Rises")).toBeTruthy();
  });
});

describe("screen transitions per route kind", () => {
  const { routeMotion } = jest.requireActual("@/motion/stack") as typeof import("@/motion/stack");
  test("push slides with parallax and a matching swipe back on both platforms", () => {
    for (const os of ["android", "ios"]) {
      const m = routeMotion("push", { reduce: false, low: false, os });
      expect(m.animation).toBe("ios_from_right");
      expect(m.gestureEnabled).toBe(true);
      expect(m.animationMatchesGesture).toBe(true);
    }
  });
  test("sheet is the system page sheet on iPhone and slides up on Android", () => {
    expect(routeMotion("sheet", { reduce: false, low: false, os: "ios" })).toEqual({ presentation: "modal", animation: "default" });
    expect(routeMotion("sheet", { reduce: false, low: false, os: "android" })).toMatchObject({ presentation: "modal", animation: "slide_from_bottom" });
  });
  test("play fades up, overlay fades", () => {
    expect(routeMotion("play", { reduce: false, low: false, os: "android" }).animation).toBe("fade_from_bottom");
    expect(routeMotion("overlay", { reduce: false, low: false, os: "android" }).animation).toBe("fade");
  });
  test("low-end Android and Reduce Motion get plain fades; a sheet stays a modal", () => {
    for (const kind of ["push", "sheet", "overlay", "play"] as const) {
      expect(routeMotion(kind, { reduce: false, low: true, os: "android" }).animation).toBe("fade");
      expect(routeMotion(kind, { reduce: true, low: false, os: "ios" }).animation).toBe("fade");
    }
    expect(routeMotion("sheet", { reduce: true, low: false, os: "android" }).presentation).toBe("modal");
    // The low tier is Android only: an iPhone keeps the slide.
    expect(routeMotion("push", { reduce: false, low: true, os: "ios" }).animation).toBe("ios_from_right");
  });
});

describe("list to page continuity", () => {
  const { continuity } = jest.requireActual("@/motion/continuity") as typeof import("@/motion/continuity");
  afterEach(() => continuity.clear());
  test("a pressed row's place is found by the page with the same title, for one second", () => {
    jest.useFakeTimers();
    continuity.mark("Lithium ", 412);
    expect(continuity.peek("Lithium")).toBe(412);
    expect(continuity.peek("Valproate")).toBeUndefined();
    jest.advanceTimersByTime(1001);
    expect(continuity.peek("Lithium")).toBeUndefined();
    jest.useRealTimers();
  });
  test("bad positions are ignored", () => {
    continuity.mark("Lithium", Number.NaN);
    expect(continuity.peek("Lithium")).toBeUndefined();
  });
});

/* ------------------------------------------------------------- round 12 kit */

describe("round 12: wait tokens", () => {
  const { dur: d } = jest.requireActual("@/motion/tokens") as typeof import("@/motion/tokens");
  it("the brand wait comes after the skeleton window, Still trying after that; the splash fades like an entry", () => {
    expect(d.waitHint).toBe(1000);
    expect(d.waitLate).toBe(4000);
    expect(d.skeletonDelay + d.skeletonMin).toBeLessThan(d.waitHint);
    expect(d.waitHint).toBeLessThan(d.waitLate);
    expect(d.splashOut).toBe(d.enter);
    // Slow pacing is for waits only: a breath is slower than any tap answer.
    expect(d.breath).toBeGreaterThan(d.calm);
    expect(d.done).toBeGreaterThan(d.burst);
  });
});

describe("round 12: motion tier (owner: 720p phones get full motion)", () => {
  const { isLowEnd, tierFor } = jest.requireActual("@/motion/tier") as typeof import("@/motion/tier");
  const GB = 1024 * 1024 * 1024;
  it("a mid-range 720p Android phone (4GB, Android 13) gets full motion", () => {
    expect(isLowEnd({ os: "android", mem: 4 * GB, version: 33 })).toBe(false);
  });
  it("a 2GB phone is low-end, whatever its Android", () => {
    expect(isLowEnd({ os: "android", mem: 2 * GB, version: 33 })).toBe(true);
  });
  it("Android 10 and older are low-end, even with plenty of memory", () => {
    expect(isLowEnd({ os: "android", mem: 6 * GB, version: 29 })).toBe(true);
    expect(isLowEnd({ os: "android", mem: 6 * GB, version: "28" })).toBe(true);
  });
  it("unknown memory alone never makes a phone low-end; iPhones never are", () => {
    expect(isLowEnd({ os: "android", mem: null, version: 34 })).toBe(false);
    expect(isLowEnd({ os: "ios", mem: 1 * GB, version: "15.0" })).toBe(false);
  });
  it("the tier halves particles and drops the page-behind scale only when low", () => {
    expect(tierFor(true)).toEqual({ low: true, particles: 0.5, pageBehind: false });
    expect(tierFor(false)).toEqual({ low: false, particles: 1, pageBehind: true });
  });
});

describe("round 12: the brand wait", () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it("inline and stage render with their line as a progress bar (Reduce Motion: still mark, same words)", async () => {
    await render(
      <>
        <Wait label="Marking your paper" testID="w-inline" />
        <Wait size="stage" label="Getting your lecture ready" testID="w-stage" field />
      </>,
    );
    expect(screen.getByText("Marking your paper")).toBeTruthy();
    expect(screen.getByText("Getting your lecture ready")).toBeTruthy();
    expect(screen.getByTestId("w-inline").props.accessibilityRole).toBe("progressbar");
    expect(screen.getByTestId("w-stage").props.accessibilityLabel).toBe("Getting your lecture ready");
    expect(screen.getByTestId("w-stage-mark")).toBeTruthy();
  });

  it("renders with motion on too", async () => {
    jest.spyOn(Reanimated, "useReducedMotion").mockReturnValue(false);
    await render(<Wait size="stage" testID="w-moving" />);
    // The mark alone (buffering): screen readers still hear "Loading".
    expect(screen.getByTestId("w-moving").props.accessibilityLabel).toBe("Loading");
  });

  it("waits `after` before it shows, and says Still trying after waitLate unless told not to", async () => {
    jest.useFakeTimers();
    await render(
      <>
        <Wait label="Reading your paragraph" after={d.waitHint} testID="w-late" />
        <Wait label="Sending" late={false} testID="w-keep" />
      </>,
    );
    expect(screen.queryByTestId("w-late")).toBeNull();
    await act(async () => jest.advanceTimersByTime(d.waitHint));
    expect(screen.getByText("Reading your paragraph")).toBeTruthy();
    await act(async () => jest.advanceTimersByTime(d.waitLate));
    expect(screen.getByText("Still trying")).toBeTruthy();
    expect(screen.getByText("Sending")).toBeTruthy();
  });

  it("the old PixelLoader and useSlow still import from the moments parts", async () => {
    expect(OldPixelLoader).toBe(PixelLoader);
    expect(oldUseSlow).toBe(useSlow);
  });
});

describe("round 12: skeleton shapes and empty sketches", () => {
  it("composed shapes render as one Loading progress bar", async () => {
    await render(
      <SkeletonGroup testID="sk">
        <SkeletonTitle sub />
        <SkeletonChips n={3} />
        <SkeletonStatRow n={3} />
        <SkeletonCard h={132} />
        <SkeletonTile />
        <SkeletonRow icon />
        <SkeletonRow i={1} />
      </SkeletonGroup>,
    );
    const g = screen.getByTestId("sk");
    expect(g.props.accessibilityRole).toBe("progressbar");
    expect(g.props.accessibilityLabel).toBe("Loading");
  });

  it("an empty state can carry a small drawing; an error never does", async () => {
    await render(
      <>
        <EmptyState title="No notes yet" sketch="book" />
        <EmptyState title="Could not load" mood="error" sketch="tray" />
        <QuietEmpty title="Nothing due" sketch="tick" />
      </>,
    );
    expect(screen.getByTestId("sketch-book", { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByTestId("sketch-tick", { includeHiddenElements: true })).toBeTruthy();
    expect(screen.queryByTestId("sketch-tray", { includeHiddenElements: true })).toBeNull();
  });
});

describe("round 12: button done state", () => {
  afterEach(() => jest.useRealTimers());

  it("shows the done words in place, and a press still goes through", async () => {
    const onPress = jest.fn();
    await render(<Button label="Save" done doneLabel="Saved" onPress={onPress} testID="save" />);
    expect(screen.getByTestId("save-done")).toBeTruthy();
    expect(screen.getByTestId("save").props.accessibilityLabel).toBe("Saved. Save");
    fireEvent.press(screen.getByTestId("save"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("busy wins over done", async () => {
    await render(<Button label="Save" done busy doneLabel="Saved" testID="save2" />);
    expect(screen.getByTestId("save2").props.accessibilityLabel).toBe("Save");
  });

  it("useDoneFlash clears itself after dur.done", async () => {
    jest.useFakeTimers();
    const { result } = await renderHook(() => useDoneFlash());
    await act(async () => result.current[1]());
    expect(result.current[0]).toBe(true);
    await act(async () => jest.advanceTimersByTime(d.done));
    expect(result.current[0]).toBe(false);
  });
});

describe("round 12: per-frame motion stays on the UI thread", () => {
  it("no core Animated or PanResponder in src (admin kit allowed until its rebuild lands)", () => {
    const fs = jest.requireActual("node:fs") as typeof import("node:fs");
    const path = jest.requireActual("node:path") as typeof import("node:path");
    const root = path.join(__dirname, "..", "src");
    const allow = new Set(["admin/kit.tsx"]);
    const walk = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []));
    const bad: string[] = [];
    for (const f of walk(root)) {
      const rel = path.relative(root, f).split(path.sep).join("/");
      if (allow.has(rel)) continue;
      const src = fs.readFileSync(f, "utf8");
      const coreAnimated = /import\s*\{[^}]*\bAnimated\b[^}]*\}\s*from\s*["']react-native["']/.test(src);
      if (coreAnimated || /\bPanResponder\b/.test(src)) bad.push(rel);
    }
    expect(bad).toEqual([]);
  });
});
