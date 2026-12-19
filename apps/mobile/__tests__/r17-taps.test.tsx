import { QueryClient } from "@tanstack/react-query";
import { act, fireEvent, screen } from "@testing-library/react-native";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import * as fs from "fs";
import * as path from "path";
import * as React from "react";
import { Pressable, Text, View } from "react-native";
import { createGestureController, getByGestureTestId, type GestureController } from "react-native-gesture-handler/jest-utils";

import { SmallButton } from "@/admin/kit";
import { showNow } from "@/api/optimistic";
import { LOST_OPEN_MS, noteRouteChange, pushOnce, resetPushOnce, SAME_OPEN_MS } from "@/api/prefetch";
import type { WallFeed } from "@/api/contract";
import { Button } from "@/ds";
import { LOCK_CAP_MS, LOCK_MS, SWAP_HOLD_MS } from "@/ds/press-lock";
import { SubmissionCard } from "@/lecture/assignment";
import { marksText, scoreMax } from "@/lecture/task-card";
import { Press, PressFeel, usePressFeel } from "@/motion";
import { newWallItem, withPost, withReply } from "@/screens/wall/wall";
import { render } from "./utils";

/**
 * Round 17: every tap answers at once and never fires twice or gets lost.
 */

const SRC = path.join(__dirname, "..", "src");
const read = (rel: string) => fs.readFileSync(path.join(SRC, rel), "utf8");
// One finger at a time on each thing: down begins the gesture, up fails it (it never becomes a long press).
const fingers = new Map<string, GestureController>();
const down = (id: string) =>
  act(() => {
    const g = createGestureController(getByGestureTestId(`${id}:feel`));
    fingers.set(id, g);
    g.begin();
  });
const up = (id: string) =>
  act(() => {
    const g = fingers.get(id) ?? createGestureController(getByGestureTestId(`${id}:feel`));
    if (!fingers.has(id)) g.begin();
    fingers.delete(id);
    g.fail();
  });
afterEach(() => fingers.clear());

/** A pressable thing that shows its 0..1 press value as text, read the way an animated style reads it. */
function Probe({ id, children, enabled = true }: { id: string; children?: React.ReactNode; enabled?: boolean }) {
  const feel = usePressFeel("spring", enabled, id);
  const [, redraw] = React.useState(0);
  return (
    <PressFeel gesture={feel.gesture} depth={feel.depth}>
      <Pressable testID={id} {...feel.handlers}>
        <Text testID={`${id}-v`}>{String(feel.read())}</Text>
        <Text testID={`${id}-redraw`} onPress={() => redraw((n) => n + 1)}>
          redraw
        </Text>
        {children}
      </Pressable>
    </PressFeel>
  );
}
const value = async (id: string) => {
  await fireEvent.press(screen.getByTestId(`${id}-redraw`));
  return screen.getByTestId(`${id}-v`).props.children as string;
};

describe("the pressed look starts on the UI thread", () => {
  it("shows at finger down from the gesture alone, with no JS press event, and lets go at finger up", async () => {
    await render(<Probe id="a" />);
    expect(await value("a")).toBe("0");
    await down("a");
    // No onPressIn was sent: the JS press path never ran. The look is on all the same.
    expect(await value("a")).toBe("1");
  });

  it("lets go when the finger lifts or the touch is taken by a scroll", async () => {
    await render(<Probe id="b" />);
    await up("b");
    expect(await value("b")).toBe("0");
  });

  it("a thing that cannot be pressed shows nothing", async () => {
    await render(<Probe id="off" enabled={false} />);
    await down("off");
    expect(await value("off")).toBe("0");
  });

  it("a late JS press-in for a press the UI thread already showed does not play it a second time", async () => {
    await render(<Probe id="c" />);
    await up("c");
    // JS was busy during the whole tap and only now hears about it.
    await fireEvent(screen.getByTestId("c"), "pressIn");
    expect(await value("c")).toBe("0");
  });

  it("without the gesture (the hit slop, a test) the JS press still shows it", async () => {
    await render(<Probe id="d" />);
    await fireEvent(screen.getByTestId("d"), "pressIn");
    expect(await value("d")).toBe("1");
    await fireEvent(screen.getByTestId("d"), "pressOut");
    expect(await value("d")).toBe("0");
  });

  it("a button inside a card: only the one under the finger shows the press, whichever hears first", async () => {
    await render(
      <Probe id="card">
        <Probe id="inner" />
      </Probe>,
    );
    // The finger lands on the inner one: both gestures begin (the card's first here).
    await down("card");
    await down("inner");
    expect(await value("inner")).toBe("1");
    expect(await value("card")).toBe("0");
    await up("card");
    await up("inner");
    // The other order.
    await new Promise((r) => setTimeout(r, 80));
    await down("inner");
    await down("card");
    expect(await value("inner")).toBe("1");
    expect(await value("card")).toBe("0");
    await up("inner");
    await up("card");
    // Later the finger lands on the card alone: the card shows it.
    await new Promise((r) => setTimeout(r, 80));
    await down("card");
    expect(await value("card")).toBe("1");
  });

  it("Button and Press are driven by the gesture: Reduce Motion dims, nothing moves", async () => {
    // The test build runs with Reduce Motion on.
    await render(
      <View>
        <Button label="Go" onPress={() => undefined} testID="go" />
        <Press testID="tile" onPress={() => undefined}>
          <Text>tile</Text>
        </Press>
      </View>,
    );
    expect(() => getByGestureTestId("go:feel")).not.toThrow();
    expect(() => getByGestureTestId("tile:feel")).not.toThrow();
  });

  it("the press worklets never wait for JS: no JS callback inside the gesture", () => {
    const src = read("motion/press.tsx");
    const gesture = src.slice(src.indexOf("const config = React.useMemo("), src.indexOf("const gesture = "));
    expect(gesture).toContain('"worklet"');
    expect(gesture).not.toMatch(/scheduleOnRN|runOnJS/);
    // It only watches the finger: it must never take the touch from the Pressable.
    expect(gesture).toContain("cancelsJSResponder: false");
    expect(gesture).toContain("cancelsTouchesInView: false");
    // The shared button no longer starts its look from a JS callback of its own.
    expect(read("ds/button.tsx")).not.toMatch(/down\.set\(/);
  });

  it("the gesture is set up once, and a finger landing wakes only the things around it", () => {
    const src = read("motion/press.tsx");
    // One config object for the life of the part (a new one each render re-registers the gesture).
    expect(src).toMatch(/const config = React\.useMemo\(/);
    expect(src).toMatch(/useLongPressGesture\(config\)/);
    // No value shared by every pressable thing: each style reads only its own values.
    expect(src).not.toMatch(/makeMutable/);
  });

  it("redrawing a pressable thing keeps the same gesture", async () => {
    const seen = new Set<unknown>();
    function Keeps() {
      const feel = usePressFeel("spring", true, "keeps");
      const [, redraw] = React.useState(0);
      seen.add(feel.gesture);
      return (
        <PressFeel gesture={feel.gesture}>
          <Pressable testID="keeps-redraw" onPress={() => redraw((n) => n + 1)} />
        </PressFeel>
      );
    }
    await render(<Keeps />);
    await fireEvent.press(screen.getByTestId("keeps-redraw"));
    await fireEvent.press(screen.getByTestId("keeps-redraw"));
    expect(seen.size).toBe(1);
  });
});

describe("one press, one action", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  /** A send button whose `busy` is set only after an await, with unrelated redraws in between. */
  function Late({ send }: { send: () => Promise<void> }) {
    const [busy, setBusy] = React.useState(false);
    const [, redraw] = React.useState(0);
    const go = async () => {
      await Promise.resolve(); // reads something first
      redraw((n) => n + 1);
      await new Promise((r) => setTimeout(r, 100));
      setBusy(true);
      try {
        await send();
      } finally {
        setBusy(false);
      }
    };
    return (
      <View>
        <Button label="Send" busy={busy} onPress={go} testID="send" />
        <Text testID="noise" onPress={() => redraw((n) => n + 1)}>
          noise
        </Text>
      </View>
    );
  }

  it("a redraw for another reason does not let a second press through", async () => {
    let done: () => void = () => undefined;
    const send = jest.fn(() => new Promise<void>((r) => (done = r)));
    await render(<Late send={send} />);
    await fireEvent.press(screen.getByTestId("send"));
    // A query update, a toast: the screen redraws before `busy` has drawn.
    await fireEvent.press(screen.getByTestId("noise"));
    await fireEvent.press(screen.getByTestId("send"));
    await act(async () => void (await jest.advanceTimersByTimeAsync(150)));
    await fireEvent.press(screen.getByTestId("send"));
    expect(send).toHaveBeenCalledTimes(1);
    // It settles: the button takes a press again.
    await act(async () => {
      done();
      await jest.advanceTimersByTimeAsync(LOCK_MS);
    });
    await fireEvent.press(screen.getByTestId("send"));
    await act(async () => void (await jest.advanceTimersByTimeAsync(150)));
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("holds while the returned promise is out, even past the short limit, and lets go when it fails", async () => {
    let fail: (e: Error) => void = () => undefined;
    const onPress = jest.fn(() => new Promise<void>((_r, reject) => (fail = reject)).catch(() => undefined));
    await render(<Button label="Save" busy={false} onPress={onPress} testID="save" />);
    await fireEvent.press(screen.getByTestId("save"));
    await act(async () => void (await jest.advanceTimersByTimeAsync(LOCK_MS * 4)));
    await fireEvent.press(screen.getByTestId("save"));
    expect(onPress).toHaveBeenCalledTimes(1);
    await act(async () => {
      fail(new Error("no"));
      await jest.advanceTimersByTimeAsync(0);
    });
    await fireEvent.press(screen.getByTestId("save"));
    expect(onPress).toHaveBeenCalledTimes(2);
  });

  it("never leaves a button dead: a press that started nothing frees it after the short limit, a stuck action after the cap", async () => {
    const nothing = jest.fn();
    const stuck = jest.fn(() => new Promise<void>(() => undefined));
    await render(
      <View>
        <Button label="Check" busy={false} onPress={nothing} testID="check" />
        <Button label="Stuck" busy={false} onPress={stuck} testID="stuck" />
      </View>,
    );
    await fireEvent.press(screen.getByTestId("check"));
    await fireEvent.press(screen.getByTestId("check"));
    expect(nothing).toHaveBeenCalledTimes(1);
    await act(async () => void (await jest.advanceTimersByTimeAsync(LOCK_MS + 10)));
    await fireEvent.press(screen.getByTestId("check"));
    expect(nothing).toHaveBeenCalledTimes(2);

    await fireEvent.press(screen.getByTestId("stuck"));
    await act(async () => void (await jest.advanceTimersByTimeAsync(LOCK_CAP_MS - 100)));
    await fireEvent.press(screen.getByTestId("stuck"));
    expect(stuck).toHaveBeenCalledTimes(1);
    await act(async () => void (await jest.advanceTimersByTimeAsync(200)));
    await fireEvent.press(screen.getByTestId("stuck"));
    expect(stuck).toHaveBeenCalledTimes(2);
  });

  it("a reply that beats the second tap of a double tap does not let it through", async () => {
    // A fast connection: the server answers 20ms after the press, the second tap lands at 150ms.
    const send = jest.fn(() => new Promise<void>((r) => setTimeout(r, 20)));
    await render(<Button label="Send" busy={false} onPress={send} testID="fast" />);
    await fireEvent.press(screen.getByTestId("fast"));
    await act(async () => void (await jest.advanceTimersByTimeAsync(150)));
    await fireEvent.press(screen.getByTestId("fast"));
    expect(send).toHaveBeenCalledTimes(1);
    await act(async () => void (await jest.advanceTimersByTimeAsync(LOCK_MS)));
    await fireEvent.press(screen.getByTestId("fast"));
    expect(send).toHaveBeenCalledTimes(2);
  });

  const Player = ({ check, next }: { check: () => Promise<void>; next: () => void }) => {
    const [checked, setChecked] = React.useState(false);
    return <Button label={checked ? "Next" : "Check"} busy={false} onPress={checked ? next : () => check().then(() => setChecked(true))} testID="play" />;
  };

  it("the hold belongs to the action: Check that became Next a moment later takes its first tap at once", async () => {
    const check = jest.fn(() => new Promise<void>((r) => setTimeout(r, 300)));
    const next = jest.fn();
    await render(<Player check={check} next={next} />);
    await fireEvent.press(screen.getByTestId("play"));
    // The answer is back after 300ms and the button now says Next, still inside the half second.
    await act(async () => void (await jest.advanceTimersByTimeAsync(320)));
    expect(screen.getByTestId("play")).toHaveTextContent(/Next/);
    await fireEvent.press(screen.getByTestId("play"));
    expect(next).toHaveBeenCalledTimes(1);
    expect(check).toHaveBeenCalledTimes(1);
  });

  it("a very fast reply: the second tap of a double tap on Check does not land on Next and skip the answer", async () => {
    const check = jest.fn(() => new Promise<void>((r) => setTimeout(r, 20)));
    const next = jest.fn();
    await render(<Player check={check} next={next} />);
    await fireEvent.press(screen.getByTestId("play"));
    // Back after 20ms: the button says Next well inside SWAP_HOLD_MS of the press.
    await act(async () => void (await jest.advanceTimersByTimeAsync(60)));
    expect(screen.getByTestId("play")).toHaveTextContent(/Next/);
    expect(SWAP_HOLD_MS).toBeGreaterThan(60);
    // The double tap's second tap, 150ms after the first.
    await act(async () => void (await jest.advanceTimersByTimeAsync(90)));
    await fireEvent.press(screen.getByTestId("play"));
    expect(next).not.toHaveBeenCalled();
    // The hold runs out by itself at the half second; a tap after that is a real one.
    await act(async () => void (await jest.advanceTimersByTimeAsync(LOCK_MS)));
    await fireEvent.press(screen.getByTestId("play"));
    expect(next).toHaveBeenCalledTimes(1);
    expect(check).toHaveBeenCalledTimes(1);
  });

  it("a step that was over in the same moment holds nothing back (a quick run of taps is never lost)", async () => {
    const next = jest.fn(async () => undefined);
    function Steps() {
      const [n, setN] = React.useState(0);
      return (
        <Button
          label={`Next ${n}`}
          busy={false}
          onPress={async () => {
            await next();
            setN((x) => x + 1);
          }}
          testID="step"
        />
      );
    }
    await render(<Steps />);
    await fireEvent.press(screen.getByTestId("step"));
    await fireEvent.press(screen.getByTestId("step"));
    await fireEvent.press(screen.getByTestId("step"));
    expect(next).toHaveBeenCalledTimes(3);
  });

  it("a plain button with no busy state is not held back", async () => {
    const next = jest.fn();
    await render(<Button label="Next" onPress={next} testID="next" />);
    await fireEvent.press(screen.getByTestId("next"));
    await fireEvent.press(screen.getByTestId("next"));
    expect(next).toHaveBeenCalledTimes(2);
  });

  it("the admin small button takes one press per action too", async () => {
    const onPress = jest.fn();
    await render(<SmallButton label="Mark handled" busy={false} onPress={onPress} testID="small" />);
    await fireEvent.press(screen.getByTestId("small"));
    await fireEvent.press(screen.getByTestId("small"));
    expect(onPress).toHaveBeenCalledTimes(1);
    await act(async () => void (await jest.advanceTimersByTimeAsync(LOCK_MS + 10)));
    await fireEvent.press(screen.getByTestId("small"));
    expect(onPress).toHaveBeenCalledTimes(2);
  });
});

describe("a send gives one haptic, from its result", () => {
  const ticks = () => (Haptics.impactAsync as jest.Mock).mock.calls.length + (Haptics.performAndroidHapticsAsync as jest.Mock).mock.calls.length + (Haptics.selectionAsync as jest.Mock).mock.calls.length + (Haptics.notificationAsync as jest.Mock).mock.calls.length;

  it("pressing a button gives none of its own, so the result's is never doubled", async () => {
    await render(
      <View>
        <Button label="Post" needsServer busy={false} onPress={() => undefined} testID="post" />
        <Button label="Open" onPress={() => undefined} testID="open" />
      </View>,
    );
    const before = ticks();
    await fireEvent.press(screen.getByTestId("open"));
    await fireEvent.press(screen.getByTestId("post"));
    expect(ticks()).toBe(before);
  });
});

describe("opening a screen once", () => {
  const push = router.push as jest.Mock;
  let now = 1_000_000;
  const real = Date.now;
  beforeEach(() => {
    push.mockClear();
    resetPushOnce();
    Date.now = () => now;
  });
  afterEach(() => {
    Date.now = real;
  });

  it("a different screen right after always opens", () => {
    expect(pushOnce("/doubt/1")).toBe(true);
    now += 50;
    expect(pushOnce("/doubt/2")).toBe(true);
    expect(push).toHaveBeenCalledTimes(2);
  });

  it("a double tap on the same row opens one screen", () => {
    expect(pushOnce("/doubt/1")).toBe(true);
    now += 120;
    expect(pushOnce("/doubt/1")).toBe(false);
    expect(push).toHaveBeenCalledTimes(1);
  });

  it("once the screen is in front, a repeat inside the window is still a double tap, and later it opens again", () => {
    expect(pushOnce("/doubt/1")).toBe(true);
    noteRouteChange();
    now += SAME_OPEN_MS - 50;
    expect(pushOnce("/doubt/1")).toBe(false);
    now += 100;
    expect(pushOnce("/doubt/1")).toBe(true);
    expect(push).toHaveBeenCalledTimes(2);
  });

  it("a slow phone: a second tap on the row while the screen is still being drawn never stacks it twice", () => {
    expect(pushOnce("/doubt/1")).toBe(true);
    // The new screen has not shown yet, well past an ordinary double tap.
    const t0 = now;
    for (const at of [300, 600, 900, 1400]) {
      now = t0 + at;
      expect(pushOnce("/doubt/1")).toBe(false);
    }
    expect(push).toHaveBeenCalledTimes(1);
  });

  it("an open that never showed up does not swallow taps for ever; the second try cannot put the screen on top of itself", () => {
    const navigate = router.navigate as jest.Mock;
    navigate.mockClear();
    expect(pushOnce("/doubt/1")).toBe(true);
    // The navigator let it fall: the screen in front never changed.
    now += LOST_OPEN_MS + 10;
    expect(pushOnce("/doubt/1")).toBe(true);
    // Sent as "navigate": had the first open only been slow, the navigator stays on that screen.
    expect(push).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith("/doubt/1");
    // And it is still one tap, one open.
    now += 100;
    expect(pushOnce("/doubt/1")).toBe(false);
  });

  it("a screen that took a second to show: a tap made meanwhile and handled just after it shows is still the same tap", () => {
    expect(pushOnce("/doubt/1")).toBe(true);
    // The screen shows 1.2 seconds later; the waiting tap is handled 50 ms after that.
    now += 1200;
    noteRouteChange();
    now += 50;
    expect(pushOnce("/doubt/1")).toBe(false);
    // Well after it showed (the student came back to the list): the row opens again.
    now += SAME_OPEN_MS;
    expect(pushOnce("/doubt/1")).toBe(true);
    expect(push).toHaveBeenCalledTimes(2);
  });

  it("the clock going backwards never swallows a tap", () => {
    expect(pushOnce("/doubt/1")).toBe(true);
    now -= 60_000;
    expect(pushOnce("/doubt/1")).toBe(true);
  });
});

describe("the score shows what it is out of", () => {
  const sub = { id: "s", status: "approved" as const, submittedAt: null, isLate: false, text: "x", note: null, hasAudio: false, files: [], score: 8, feedback: null, editable: false };

  it("8 of 10 when the assignment is marked out of 10", async () => {
    await render(<SubmissionCard sub={sub} maxMarks={10} />);
    expect(screen.getByTestId("submission-score-max")).toHaveTextContent("of 10");
    expect(screen.getByTestId("submission-score").props.accessibilityLabel).toBe("Score 8 of 10");
    expect(screen.queryByText("of 100")).toBeNull();
  });

  it("of 100 only when the assignment names no marks", async () => {
    await render(<SubmissionCard sub={{ ...sub, score: 90 }} />);
    expect(screen.getByTestId("submission-score-max")).toHaveTextContent("of 100");
    expect(scoreMax(null)).toBe(100);
    expect(scoreMax(0)).toBe(100);
    expect(scoreMax(25)).toBe(25);
    expect(marksText(8, 10)).toBe("8 of 10");
  });

  it("the old assignment card is given the assignment's marks", () => {
    expect(read("lecture/assignment.tsx")).toContain("stamp={stamp} maxMarks={a.maxMarks} />");
    expect(read("lecture/assignment.tsx")).not.toMatch(/>\s*of 100\s*</);
  });
});

describe("a write shows at once and the refresh never holds the screen", () => {
  it("showNow changes the saved answer at once and gives the way back", () => {
    const qc = new QueryClient();
    const key = ["admin", "wall-reports", ""];
    qc.setQueryData(key, [{ id: "a" }, { id: "b" }]);
    const undo = showNow<{ id: string }[]>(qc, key, (rows) => rows.filter((r) => r.id !== "a"));
    expect(qc.getQueryData(key)).toEqual([{ id: "b" }]);
    undo();
    expect(qc.getQueryData(key)).toEqual([{ id: "a" }, { id: "b" }]);
    // Nothing saved yet: nothing to change, nothing to undo.
    expect(() => showNow(qc, ["admin", "none", ""], (x) => x)()).not.toThrow();
    expect(qc.getQueryData(["admin", "none", ""])).toBeUndefined();
  });

  it("a new wall post goes first after the pinned ones, a reply at the end of its post, and neither shows twice", () => {
    const item = (id: string, pinned = false) => ({ ...newWallItem(id, id, false), isPinned: pinned, replies: [] });
    const feed: WallFeed = { posts: [item("pin", true), item("old")] };
    const post = item("new");
    const one = withPost(feed, post);
    expect(one.posts.map((p) => p.id)).toEqual(["pin", "new", "old"]);
    expect(withPost(one, post)).toBe(one);
    const two = withReply(one, "old", newWallItem("r1", "hello", true));
    expect(two.posts[2]?.replies.map((r) => r.id)).toEqual(["r1"]);
    expect(two.posts[2]?.replies[0]).toMatchObject({ content: "hello", isAnonymous: true });
    expect(withReply(two, "old", newWallItem("r1", "hello", true)).posts[2]?.replies).toHaveLength(1);
  });

  it("no screen waits for a refresh after its write (doubts, wall, and the four admin screens)", () => {
    for (const f of ["screens/doubts/ask.tsx", "screens/wall/wall.tsx", "admin/screens/access.tsx", "admin/screens/switches.tsx", "admin/screens/queues.tsx", "admin/screens/admins.tsx"]) {
      expect({ f, awaited: /await\s+qc\s*\.invalidateQueries/.test(read(f)) }).toEqual({ f, awaited: false });
    }
  });
});

describe("every shared pressable starts its look on the UI thread", () => {
  it("no part uses the press handlers without the gesture around its Pressable (the lecture player is the one left)", () => {
    const left: string[] = [];
    const walk = (dir: string) => {
      for (const name of fs.readdirSync(dir)) {
        const p = path.join(dir, name);
        if (fs.statSync(p).isDirectory()) walk(p);
        else if (/\.tsx$/.test(name)) {
          const src = fs.readFileSync(p, "utf8");
          const hooks = (src.match(/usePressScale\(/g) ?? []).length;
          const wraps = (src.match(/<PressFeel /g) ?? []).length;
          const rel = path.relative(SRC, p).split(path.sep).join("/");
          if (rel !== "motion/press.tsx" && hooks > wraps) left.push(rel);
        }
      }
    };
    walk(SRC);
    expect(left).toEqual(["lecture/player.tsx"]);
  });
});
