import { act, fireEvent, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import * as fs from "fs";
import * as path from "path";
import * as React from "react";
import { Text, View } from "react-native";
import * as Reanimated from "react-native-reanimated";

import { ApiFailure } from "@/api/errors";
import { go } from "@/api/prefetch";
import { configureOnline, markOffline, markOnline, netStore } from "@/api/online";
import { Button, Sheet } from "@/ds";
import { ReactionLayer, reactions } from "@/ds/reactions";
import { updateSettings } from "@/lib/settings";
import { growFrom } from "@/motion/grow";
import { VerdictSheet } from "@/practise/player/parts";
import { render } from "./utils";

/**
 * Round 8: "some buttons need two taps, some do not respond at all".
 * Each block is one reason a tap could be dropped, written to fail before its fix.
 */

afterEach(() => {
  jest.useRealTimers();
  markOnline();
});

describe("Button press guard", () => {
  it("tap once, the action runs once; a quick second tap before anything redraws is dropped", async () => {
    const press = jest.fn();
    await render(<Button label="Send" busy={false} onPress={press} />);
    await fireEvent.press(screen.getByRole("button", { name: "Send" }));
    await fireEvent.press(screen.getByRole("button", { name: "Send" }));
    expect(press).toHaveBeenCalledTimes(1);
  });

  it("a press that changes nothing on screen does not leave the button dead", async () => {
    // A handler that redraws nothing (a check that stops early, a screen opened on top that is
    // closed again): the screen behind never redraws, so the guard must let go by itself.
    const press = jest.fn();
    await render(<Button label="Send" busy={false} onPress={press} />);
    jest.useFakeTimers();
    await fireEvent.press(screen.getByRole("button", { name: "Send" }));
    await act(async () => {
      jest.advanceTimersByTime(600);
    });
    await fireEvent.press(screen.getByRole("button", { name: "Send" }));
    expect(press).toHaveBeenCalledTimes(2);
  });

  it("a tap after an error works", async () => {
    let n = 0;
    const press = jest.fn(() => {
      n += 1;
      if (n === 1) throw new Error("boom");
    });
    await render(<Button label="Send" busy={false} onPress={press} />);
    try {
      await fireEvent.press(screen.getByRole("button", { name: "Send" }));
    } catch {
      /* the error is the screen's own; the button must not stay locked by it */
    }
    await fireEvent.press(screen.getByRole("button", { name: "Send" }));
    expect(press).toHaveBeenCalledTimes(2);
  });
});

describe("needsServer while the phone thinks it is offline", () => {
  it("shows that it is checking at once, and never holds the press longer than the cap", async () => {
    const press = jest.fn();
    await render(<Button label="Post" needsServer onPress={press} />);
    jest.useFakeTimers();
    await act(async () => markOffline());
    // The check of the server never answers (a crawling connection).
    configureOnline({ probe: () => new Promise(() => undefined), onBack: () => undefined });
    await fireEvent.press(screen.getByRole("button", { name: "Post" }));
    expect(screen.getByRole("button", { name: "Post" }).props.accessibilityState.busy).toBe(true);
    // A second tap while it checks does not send twice.
    await fireEvent.press(screen.getByRole("button", { name: "Post" }));
    await act(async () => {
      jest.advanceTimersByTime(1600);
    });
    expect(press).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Post" }).props.accessibilityState.busy).toBe(false);
  });

  it("still says so and sends nothing when the check answers that there is no internet", async () => {
    const press = jest.fn();
    await render(<Button label="Post" needsServer onPress={press} />);
    await act(async () => markOffline());
    configureOnline({ probe: async () => Promise.reject(new ApiFailure("network", "No internet.")), onBack: () => undefined });
    await fireEvent.press(screen.getByRole("button", { name: "Post" }));
    await act(async () => undefined);
    expect(press).not.toHaveBeenCalled();
    expect(netStore.get().offline).toBe(true);
  });
});

describe("closing sheets never take the next tap", () => {
  // The test set-up runs with Reduce Motion on (sheets vanish at once); these need the slide.
  beforeEach(() => jest.spyOn(Reanimated, "useReducedMotion").mockReturnValue(false));
  afterEach(() => jest.restoreAllMocks());
  it("a verdict sheet sliding away lets taps through to the button it uncovers", async () => {
    let setOpen: (o: boolean) => void = () => undefined;
    const Host = () => {
      const [open, set] = React.useState(true);
      setOpen = set;
      return <VerdictSheet open={open} tone="right" title="Yes" action={{ label: "Next", onPress: () => undefined }} />;
    };
    await render(<Host />);
    expect(screen.getByTestId("verdict").props.pointerEvents ?? "auto").toBe("auto");
    await act(async () => setOpen(false));
    // Still on screen while it slides away (the test's animations never report their end)...
    expect(screen.getByTestId("verdict").props.pointerEvents).toBe("none");
  });

  it("a bottom sheet is gone after closing even when its slide-away never reports the end", async () => {
    let setOpen: (o: boolean) => void = () => undefined;
    const Host = () => {
      const [open, set] = React.useState(true);
      setOpen = set;
      return (
        <Sheet open={open} onClose={() => set(false)} title="Pick" testID="pick-sheet">
          <Text>Inside</Text>
        </Sheet>
      );
    };
    await render(<Host />);
    expect(screen.getByTestId("pick-sheet")).toBeTruthy();
    jest.useFakeTimers();
    await act(async () => setOpen(false));
    await act(async () => {
      jest.advanceTimersByTime(600);
    });
    expect(screen.queryByTestId("pick-sheet")).toBeNull();
  });
});

describe("the funny reaction sticker", () => {
  it("never sits on top of a button: its picture and words let a tap through, and a tap anywhere closes it", async () => {
    await render(
      <View onTouchStart={reactions.touched} testID="frame">
        <ReactionLayer above={80} />
      </View>,
    );
    updateSettings({ reactions: true });
    jest.useFakeTimers();
    await act(async () => {
      reactions.show("streak");
      jest.advanceTimersByTime(400);
    });
    expect(screen.getByTestId("reaction")).toBeTruthy();
    // The words and the sticker do not take touches (the small "turn off" button still does).
    expect(screen.getByTestId("reaction-art").props.pointerEvents).toBe("none");
    expect(screen.getByTestId("reaction-line").props.pointerEvents).toBe("none");
    await fireEvent(screen.getByTestId("frame"), "touchStart");
    await act(async () => {
      jest.advanceTimersByTime(400);
    });
    expect(screen.queryByTestId("reaction")).toBeNull();
    reactions.reset();
    updateSettings({ reactions: false });
  });
});

describe("opening a screen", () => {
  beforeEach(() => (router.push as jest.Mock).mockClear());

  it("a double tap on a row opens the screen once", () => {
    go("/notes/a");
    go("/notes/a");
    expect(router.push).toHaveBeenCalledTimes(1);
    // A different screen right after is a real second tap.
    go("/notes/b");
    expect(router.push).toHaveBeenCalledTimes(2);
  });

  it("a card tapped twice grows into its screen once", async () => {
    jest.useFakeTimers();
    const open = jest.fn();
    const ref = { current: { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => cb(0, 0, 100, 100) } };
    growFrom(ref, open);
    growFrom(ref, open);
    expect(open).toHaveBeenCalledTimes(1);
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    growFrom(ref, open);
    expect(open).toHaveBeenCalledTimes(2);
  });
});

/**
 * Android: with the keyboard up, a ScrollView whose keyboardShouldPersistTaps is
 * "never" (the default) takes the first tap to close the keyboard, even when it
 * is nested inside one that says "handled" (a row of filter chips under a search
 * field). Every scroller in the app says "handled".
 */
describe("every scroller lets the first tap through with the keyboard up", () => {
  const root = path.join(__dirname, "..", "src");
  const files: string[] = [];
  const walk = (d: string) => {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) walk(p);
      else if (/\.tsx$/.test(f.name)) files.push(p);
    }
  };
  walk(root);

  /** The opening tag that starts at `i`, braces and strings included. */
  const tagAt = (s: string, i: number) => {
    let depth = 0;
    let q: string | null = null;
    for (let j = i + 1; j < s.length; j += 1) {
      const ch = s[j]!;
      if (q) {
        if (ch === q && s[j - 1] !== "\\") q = null;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") q = ch;
      else if (ch === "{") depth += 1;
      else if (ch === "}") depth -= 1;
      else if (ch === ">" && depth === 0) return s.slice(i, j + 1);
    }
    return s.slice(i);
  };

  it("has the setting on each ScrollView, FlatList and FlashList", () => {
    const missing: string[] = [];
    for (const f of files) {
      const s = fs.readFileSync(f, "utf8");
      const re = /<(Animated\.ScrollView|ScrollView|FlatList|FlashList|SectionList)\b/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(s))) {
        const tag = tagAt(s, m.index);
        if (!/keyboardShouldPersistTaps="(handled|always)"/.test(tag)) missing.push(`${path.relative(root, f)}:${s.slice(0, m.index).split("\n").length}`);
      }
    }
    expect(missing).toEqual([]);
  });
});
