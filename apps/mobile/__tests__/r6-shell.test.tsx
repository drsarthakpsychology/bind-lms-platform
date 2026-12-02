import { act, screen } from "@testing-library/react-native";
import { useNavigation } from "expo-router";
import * as fs from "node:fs";
import * as path from "node:path";
import * as React from "react";
import { AccessibilityInfo, Platform, ScrollView, StyleSheet, Text } from "react-native";

import { markOffline, markOnline, resetOnline } from "@/api/online";
import { Chips, OptionList, Pebbles, ResultSheet, Row, RowList, Screen, Sheet, T } from "@/ds";
import { BACK_GAP_MS, resetBackOnline, ToastHost, toast, toastTime } from "@/ds/toast";
import { dur, presets, shakeMove, shakeX, shift, stagger } from "@/motion";
import { dark, light } from "@/theme/tokens";
import { render } from "./utils";

/* ------------------------------------------------------------ motion tokens */

describe("shared motion tokens (round 6)", () => {
  it("the one shake: five short moves that end at rest, under 300ms", () => {
    expect(shakeMove.steps).toHaveLength(shakeMove.ms.length);
    expect(shakeMove.steps[shakeMove.steps.length - 1]).toBe(0);
    expect(shakeMove.ms.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(300);
    // The reanimated stand-in returns where a sequence ends: back at rest.
    expect(shakeX(shakeMove.reach.pin)).toBe(0);
  });

  it("keeps the timing ladder in order: press, state, enter; exits faster than entries", () => {
    expect(dur.micro).toBeLessThan(dur.press + 1);
    expect(dur.press).toBeLessThan(dur.state);
    expect(dur.state).toBeLessThan(dur.enter);
    expect(dur.exit).toBeLessThan(dur.enter);
    expect(dur.settle).toBeLessThan(dur.enter);
    expect(dur.swapOut).toBeLessThan(dur.swapIn);
    expect(dur.toastOut).toBeLessThan(dur.toastIn);
    // A screen has landed before the native slide (320ms) ends.
    expect(dur.bodyDelay + dur.body).toBeLessThanOrEqual(320);
    expect(stagger.step * stagger.max).toBeLessThanOrEqual(360);
    expect(shift.drop).toBeLessThanOrEqual(16);
  });

  it("has the signature moves for games: settle, drop, reveal", () => {
    for (const k of ["settle", "drop", "reveal"] as const) expect(typeof presets[k]).toBe("function");
  });

  it("no raw timings in the kit, the sign-in screens or the navigation: they come from @/motion", () => {
    const root = path.join(__dirname, "..", "src");
    // Jyo's flame and face are character animation, with their own slow sway.
    const skip = new Set(["jyo.tsx"]);
    const walk = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) && !skip.has(e.name) ? [path.join(dir, e.name)] : []));
    const files = [...walk(path.join(root, "ds")), ...walk(path.join(root, "auth")), ...walk(path.join(root, "nav")), ...walk(path.join(root, "screens")), path.join(root, "clinic", "ui.tsx"), path.join(root, "visitor", "form.tsx"), ...walk(path.join(root, "calm")), ...walk(path.join(root, "moments")), ...walk(path.join(root, "admin")), ...walk(path.join(root, "clinic", "admin"))];
    const raw: string[] = [];
    for (const f of files) {
      fs.readFileSync(f, "utf8")
        .split("\n")
        .forEach((line, i) => {
          if (/duration: ?[1-9]\d*\b(?! ?\*)/.test(line) || /\.duration\(\d+\)/.test(line)) raw.push(`${path.relative(root, f)}:${i + 1}`);
        });
    }
    expect(raw).toEqual([]);
  });
});

/* ------------------------------------------------------------------ contrast */

function lum([r, g, b]: number[]): number {
  const f = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!);
}
function parse(c: string, under: number[] = [255, 255, 255]): number[] {
  const m = /^rgba?\(([^)]+)\)$/.exec(c);
  if (m) {
    const [r, g, b, a = 1] = m[1]!.split(",").map(Number);
    return [r!, g!, b!].map((v, i) => v * a + under[i]! * (1 - a));
  }
  const h = c.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
function ratio(a: number[], b: number[]): number {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
}

describe("contrast on the blue field", () => {
  it.each([
    ["light", light],
    ["dark", dark],
  ] as const)("%s: the quiet line reads on the field and on the now pill (4.5:1)", (_n, p) => {
    const field = parse(p.field);
    const patch = parse(p.fieldTint, field);
    expect(ratio(parse(p.onFieldMuted, field), field)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(parse(p.onFieldMuted, patch), patch)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(parse(p.onField), patch)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ["light", light],
    ["dark", dark],
  ] as const)("%s: second and third level text read on the layer, stone and a raised sheet", (_n, p) => {
    for (const bg of [p.layer, p.stone, p.raised]) {
      expect(ratio(parse(p.muted), parse(bg))).toBeGreaterThanOrEqual(4.5);
      expect(ratio(parse(p.faint), parse(bg))).toBeGreaterThanOrEqual(4.5);
      expect(ratio(parse(p.link), parse(bg))).toBeGreaterThanOrEqual(4.5);
      expect(ratio(parse(p.danger), parse(bg))).toBeGreaterThanOrEqual(4.5);
    }
  });
});

/* -------------------------------------------------------------- screen reader */

describe("what a screen reader is told", () => {
  it("a picked chip is checked, the others are not", async () => {
    await render(<Chips label="Filter" value="b" onChange={() => {}} options={[{ id: "a", name: "All" }, { id: "b", name: "Unread" }]} />);
    expect(screen.getByLabelText("Unread").props.accessibilityState).toMatchObject({ checked: true, selected: true });
    expect(screen.getByLabelText("All").props.accessibilityState).toMatchObject({ checked: false });
  });

  it("a picked answer is checked", async () => {
    await render(<OptionList options={["One", "Two"]} picked={1} onPick={() => {}} />);
    expect(screen.getByTestId("options-1").props.accessibilityState).toMatchObject({ checked: true });
    expect(screen.getByTestId("options-0").props.accessibilityState).toMatchObject({ checked: false });
  });

  it("an unread row says so in words, not only with its dot", async () => {
    await render(
      <RowList>
        <Row testID="r" unread title="Your doubt was answered" meta="Dr Rao replied" onPress={() => {}} />
      </RowList>,
    );
    expect(screen.getByTestId("r").props.accessibilityLabel).toBe("Unread. Your doubt was answered. Dr Rao replied");
  });

  it("a sheet can be closed without seeing it: its grabber is a Close button", async () => {
    const onClose = jest.fn();
    await render(
      <Sheet open onClose={onClose} title="Filters" testID="s">
        <Text>Body</Text>
      </Sheet>,
    );
    const close = screen.getByTestId("s-close");
    expect(close.props.accessibilityRole).toBe("button");
    expect(close.props.accessibilityLabel).toBe("Close Filters");
    await act(async () => close.props.onAccessibilityAction({ nativeEvent: { actionName: "activate" } }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

/* ---------------------------------------------------------- layout and status */

describe("safe areas, text size and status", () => {
  it("the result sheet's button clears the gesture bar", async () => {
    await render(<ResultSheet open right title="Yes, that fits" why="Low mood for two weeks." action={{ label: "Next", onPress: () => {} }} />);
    // utils.tsx: bottom inset 16. The sheet pads by the inset plus 12, never less than 24.
    expect(StyleSheet.flatten(screen.getByTestId("result").props.style).paddingBottom).toBe(28);
  });

  it("a quick action's label wraps to two lines instead of being cut", async () => {
    await render(<Pebbles items={[{ label: "Hand-ins · 3", icon: () => null, onPress: () => {}, testID: "p" }]} />);
    expect(screen.getByText(/Hand-ins/).props.numberOfLines).toBe(2);
  });

  it("reading text follows the phone's text size up to 2x, other text to 1.8x, headings to 1.5x", async () => {
    await render(
      <>
        <T v="reading">Long text</T>
        <T v="h1">Title</T>
        <T>Body</T>
      </>,
    );
    expect(screen.getByText("Long text").props.maxFontSizeMultiplier).toBe(2);
    expect(screen.getByText("Title").props.maxFontSizeMultiplier).toBe(1.5);
    expect(screen.getByText("Body").props.maxFontSizeMultiplier).toBe(1.8);
  });

  it("a toast stays long enough to read", () => {
    expect(toastTime("Saved")).toBe(2800);
    expect(toastTime("Could not mark them read. Try again in a minute.")).toBeGreaterThan(2800);
    expect(toastTime("x".repeat(400))).toBe(7000);
  });

  it("says once that the internet is back", async () => {
    resetOnline();
    resetBackOnline();
    toast.hide();
    await render(<ToastHost />);
    expect(screen.queryByTestId("toast")).toBeNull();
    await act(async () => markOffline());
    expect(screen.queryByTestId("toast")).toBeNull();
    await act(async () => markOnline());
    expect(screen.getByTestId("toast")).toHaveTextContent("Back online");
    await act(async () => toast.hide());
    resetOnline();
  });

  it("a connection that keeps dropping says Back online at most once in 30 seconds", async () => {
    resetOnline();
    resetBackOnline();
    toast.hide();
    const now = jest.spyOn(Date, "now");
    let t = 1_000_000;
    now.mockImplementation(() => t);
    await render(<ToastHost />);
    await act(async () => markOffline());
    await act(async () => markOnline());
    expect(screen.getByTestId("toast")).toHaveTextContent("Back online");
    await act(async () => toast.hide());
    t += 5_000;
    await act(async () => markOffline());
    await act(async () => markOnline());
    expect(screen.queryByTestId("toast")).toBeNull();
    t += BACK_GAP_MS;
    await act(async () => markOffline());
    await act(async () => markOnline());
    expect(screen.getByTestId("toast")).toHaveTextContent("Back online");
    await act(async () => toast.hide());
    now.mockRestore();
    resetOnline();
    resetBackOnline();
  });

  it("the result is read out by one path only: the live region on Android, an announcement on iPhone", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
    const said = () => announce.mock.calls.map((x) => String(x[0]));
    const os = Platform.OS;
    try {
      (Platform as { OS: string }).OS = "android";
      const a = await render(<ResultSheet open right title="On Android" why="Read by the live region." action={{ label: "Next", onPress: () => {} }} />);
      expect(screen.getByTestId("result").props.accessibilityLiveRegion).toBe("polite");
      expect(said().filter((x) => x.startsWith("On Android"))).toEqual([]);
      await a.unmount();
      (Platform as { OS: string }).OS = "ios";
      await render(<ResultSheet open right title="On iPhone" why="Announced once." action={{ label: "Next", onPress: () => {} }} />);
      expect(screen.getByTestId("result").props.accessibilityLiveRegion).toBeUndefined();
      expect(said().filter((x) => x.startsWith("On iPhone"))).toEqual(["On iPhone. Announced once."]);
      expect(said().filter((x) => x.startsWith("On Android"))).toEqual([]);
    } finally {
      (Platform as { OS: string }).OS = os;
      announce.mockRestore();
    }
  });
});

/* ------------------------------------------------------------------ wayfinding */

describe("pressing the tab you are on", () => {
  const nav = useNavigation as jest.Mock;
  afterEach(() => nav.mockReturnValue({ setOptions: jest.fn(), addListener: jest.fn(() => jest.fn()) }));

  it("a tab screen scrolls back to the top; the press that switches to it does not", async () => {
    const listeners: Record<string, () => void> = {};
    let focused = true;
    const off = jest.fn();
    nav.mockReturnValue({ addListener: (name: string, fn: () => void) => ((listeners[name] = fn), off), isFocused: () => focused });
    const scrollTo = jest.spyOn(ScrollView.prototype as unknown as { scrollTo: (o: object) => void }, "scrollTo").mockImplementation(() => undefined);
    const view = await render(
      <Screen tab title="Learn">
        <Text>Body</Text>
      </Screen>,
    );
    expect(typeof listeners.tabPress).toBe("function");
    await act(async () => listeners.tabPress!());
    // Reduce Motion is on in tests: it jumps.
    expect(scrollTo).toHaveBeenCalledWith({ y: 0, animated: false });
    scrollTo.mockClear();
    focused = false;
    await act(async () => listeners.tabPress!());
    expect(scrollTo).not.toHaveBeenCalled();
    await view.unmount();
    expect(off).toHaveBeenCalled();
    scrollTo.mockRestore();
  });

  it("a screen that is not a tab does not listen", async () => {
    const addListener = jest.fn(() => jest.fn());
    nav.mockReturnValue({ addListener, isFocused: () => true });
    await render(
      <Screen title="Lectures">
        <Text>Body</Text>
      </Screen>,
    );
    expect(addListener).not.toHaveBeenCalledWith("tabPress", expect.anything());
  });
});
