import { act, fireEvent, renderHook, screen, waitFor } from "@testing-library/react-native";
import * as Haptics from "expo-haptics";
import * as React from "react";
import { Pressable, Text, View } from "react-native";
import * as Reanimated from "react-native-reanimated";

import * as fx from "@/api/mock/fixtures";
import { session } from "@/auth";
import { Screen, screenList } from "@/ds";
import { DoseSketch } from "@/library/dose-sketch";
import { prefs } from "@/lib/storage";
import { ClosingRule, FIRST_ROWS_MS, makeRowClock, MotionActiveValue, playsRowIn, ProgressRing, RollingNumber, RowIn, Seen, StampMark, stagger, TraceInk, useFirstActive, useMotionActive } from "@/motion";
import { EndPanel, GameFrame } from "@/practise/frame";
import { rankGain, RankUp, useRankUp } from "@/practise/rank-up";
import { QuizRunner } from "@/screens/study/quiz";
import { CurveWidget } from "@/study/widgets/curves";
import { ActionPotentialWidget, HypnogramWidget } from "@/study/widgets/scenes";
import { SketchSheet } from "@/sketch/ink";
import { render } from "./utils";

/**
 * Round 8 motion: the first screenful of a virtual list, the closing rule and
 * the stamp, fills that wait for their screen, the rank-up line and the study
 * figures that draw themselves. Each part is rendered still (Reduce Motion,
 * the jest default) and moving, and none of them may take a press.
 */

/** The jest stand-in for Reanimated says Reduce Motion is on; these tests also run with it off. */
function motionOn() {
  return jest.spyOn(Reanimated, "useReducedMotion").mockReturnValue(false);
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe("the first screenful of a virtual list", () => {
  it("only the first rows, only just after the list appears, never with Reduce Motion", () => {
    expect(playsRowIn(0, 0, false)).toBe(true);
    expect(playsRowIn(stagger.max - 1, 100, false)).toBe(true);
    expect(playsRowIn(stagger.max, 0, false)).toBe(false);
    expect(playsRowIn(0, FIRST_ROWS_MS, false)).toBe(false);
    expect(playsRowIn(0, 0, true)).toBe(false);
    expect(playsRowIn(-1, 0, false)).toBe(false);
  });

  it("the clock starts with the list's first row", () => {
    const now = jest.spyOn(Date, "now");
    now.mockReturnValue(1000);
    const clock = makeRowClock();
    expect(clock.since()).toBe(0);
    now.mockReturnValue(1000 + FIRST_ROWS_MS + 1);
    expect(clock.since()).toBe(FIRST_ROWS_MS + 1);
  });

  it.each([true, false])("a row can be pressed from its first frame (Reduce Motion %s)", async (reduce) => {
    if (!reduce) motionOn();
    const onPress = jest.fn();
    const clock = makeRowClock();
    await render(
      <RowIn index={0} clock={clock}>
        <Pressable testID="row" onPress={onPress}>
          <Text>Lithium</Text>
        </Pressable>
      </RowIn>,
    );
    await fireEvent.press(screen.getByTestId("row"));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Lithium")).toBeTruthy();
  });

  it("a late row is a plain view even with motion on", async () => {
    motionOn();
    const now = jest.spyOn(Date, "now");
    now.mockReturnValue(5000);
    const clock = makeRowClock();
    clock.since();
    now.mockReturnValue(5000 + FIRST_ROWS_MS + 50);
    await render(
      <RowIn index={1} clock={clock}>
        <Text>Later</Text>
      </RowIn>,
    );
    expect(screen.getByText("Later")).toBeTruthy();
  });

  it("a list screen draws its rows and they can be pressed", async () => {
    motionOn();
    const open = jest.fn();
    const rows = ["Amitriptyline", "Bupropion", "Clozapine"];
    await render(
      <Screen
        title="Medicines"
        plain
        list={screenList({
          data: rows,
          keyOf: (r) => r,
          render: (r) => (
            <Pressable testID={`med-${r}`} onPress={() => open(r)}>
              <Text>{r}</Text>
            </Pressable>
          ),
        })}
      />,
    );
    await fireEvent.press(screen.getByTestId("med-Bupropion"));
    expect(open).toHaveBeenCalledWith("Bupropion");
  });
});

describe("the closing rule and the stamp", () => {
  it.each([true, false])("the rule renders and takes no touches (Reduce Motion %s)", async (reduce) => {
    if (!reduce) motionOn();
    await render(<ClosingRule />);
    const rule = screen.getByTestId("closing-rule", { includeHiddenElements: true });
    expect(rule.props.pointerEvents).toBe("none");
    expect(rule.props.importantForAccessibility).toBe("no-hide-descendants");
  });

  it.each([true, false])("the stamp shows its word in capitals and takes no touches (Reduce Motion %s)", async (reduce) => {
    if (!reduce) motionOn();
    const onPress = jest.fn();
    await render(
      <Pressable testID="under" onPress={onPress}>
        <StampMark label="Watched" />
      </Pressable>,
    );
    const stamp = screen.getByTestId("stamp-mark");
    expect(stamp.props.pointerEvents).toBe("none");
    expect(screen.getByText("WATCHED")).toBeTruthy();
    expect(screen.getByLabelText("Watched")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("under"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("a decorative stamp is skipped by screen readers", async () => {
    await render(<StampMark label="Full marks" decorative />);
    expect(screen.queryByLabelText("Full marks")).toBeNull();
    expect(screen.getByTestId("stamp-mark", { includeHiddenElements: true }).props.importantForAccessibility).toBe("no-hide-descendants");
  });

  it("the haptic lands with the stamp, and only when asked", async () => {
    const calls = () => (Haptics.impactAsync as jest.Mock).mock.calls.length + (Haptics.notificationAsync as jest.Mock).mock.calls.length + (Haptics.performAndroidHapticsAsync as jest.Mock).mock.calls.length;
    const before = calls();
    await render(<StampMark label="Done" />);
    expect(calls()).toBe(before);
    await render(<StampMark label="Done" feel="success" />);
    expect(calls()).toBe(before + 1);
  });

  it("a stamp out of sight keeps its haptic until its screen is in front", async () => {
    const calls = () => (Haptics.impactAsync as jest.Mock).mock.calls.length + (Haptics.notificationAsync as jest.Mock).mock.calls.length + (Haptics.performAndroidHapticsAsync as jest.Mock).mock.calls.length;
    const before = calls();
    await render(
      <MotionActiveValue value={false}>
        <StampMark label="Done" feel="success" />
      </MotionActiveValue>,
    );
    expect(calls()).toBe(before);
  });
});

describe("fills wait for their screen", () => {
  it("in front by default; false inside a screen that is not", async () => {
    const seen: boolean[] = [];
    const Probe = () => {
      seen.push(useMotionActive(), useFirstActive());
      return null;
    };
    await render(<Probe />);
    expect(seen).toEqual([true, true]);
    seen.length = 0;
    await render(
      <MotionActiveValue value={false}>
        <Probe />
      </MotionActiveValue>,
    );
    expect(seen).toEqual([false, false]);
  });

  it("once seen, it stays seen", async () => {
    const seen: boolean[] = [];
    const Probe = () => {
      seen.push(useFirstActive());
      return null;
    };
    const Host = () => {
      const [on, setOn] = React.useState(true);
      return (
        <MotionActiveValue value={on}>
          <Pressable testID="blur" onPress={() => setOn(false)} />
          <Probe />
        </MotionActiveValue>
      );
    };
    await render(<Host />);
    await fireEvent.press(screen.getByTestId("blur"));
    expect(seen.length).toBeGreaterThan(1);
    expect(seen[seen.length - 1]).toBe(true);
  });

  it.each([true, false])("a ring and a number out of sight still render their value (Reduce Motion %s)", async (reduce) => {
    if (!reduce) motionOn();
    await render(
      <MotionActiveValue value={false}>
        <ProgressRing pct={60} label="Module progress" />
        <RollingNumber value={86} suffix="%" testID="num" />
      </MotionActiveValue>,
    );
    expect(screen.getByLabelText("Module progress")).toBeTruthy();
    expect(screen.getByTestId("num")).toBeTruthy();
  });
});

describe("rank up on a board", () => {
  it("counts places climbed in the same period only, never a drop", () => {
    expect(rankGain({ period: "This week", rank: 9 }, "This week", 6)).toBe(3);
    expect(rankGain({ period: "This week", rank: 4 }, "This week", 6)).toBe(0);
    expect(rankGain({ period: "Last week", rank: 9 }, "This week", 6)).toBe(0);
    expect(rankGain(null, "This week", 6)).toBe(0);
    expect(rankGain({ period: "This week", rank: 9 }, "This week", null)).toBe(0);
  });

  it("remembers the last place on this phone and says a climb once", async () => {
    await prefs.set("vibha.rank.test-board", JSON.stringify({ period: "This week", rank: 8 }));
    const { result } = await renderHook(() => useRankUp("test-board", "This week", 5));
    await waitFor(() => expect(result.current).toBe(3));
    expect(JSON.parse((await prefs.get("vibha.rank.test-board")) ?? "{}")).toEqual({ period: "This week", rank: 5 });
    // The next look at the same place has nothing new to say.
    const again = await renderHook(() => useRankUp("test-board", "This week", 5));
    await act(async () => {
      await Promise.resolve();
    });
    expect(again.result.current).toBe(0);
  });

  it("a first look stores the place and says nothing", async () => {
    const { result } = await renderHook(() => useRankUp("fresh-board", "This week", 4));
    await waitFor(async () => expect(await prefs.get("vibha.rank.fresh-board")).toBeTruthy());
    expect(result.current).toBe(0);
  });

  it.each([true, false])("the line reads plainly and takes no touches (Reduce Motion %s)", async (reduce) => {
    if (!reduce) motionOn();
    await render(<RankUp places={2} />);
    const line = screen.getByTestId("rank-up");
    expect(line.props.pointerEvents).toBe("none");
    expect(screen.getByLabelText("Up 2 places since you last looked")).toBeTruthy();
  });

  it("nothing is shown without a climb", async () => {
    await render(<RankUp places={0} />);
    expect(screen.queryByTestId("rank-up")).toBeNull();
  });
});

describe("study figures that draw themselves", () => {
  it.each([true, false])("a figure inside Seen is drawn (Reduce Motion %s)", async (reduce) => {
    if (!reduce) motionOn();
    await render(
      <Seen testID="seen">
        <SketchSheet name="t" w={100} h={40} label="A line">
          <TraceInk k="t-line" shape={{ t: "line", x1: 4, y1: 20, x2: 96, y2: 20 }} />
        </SketchSheet>
      </Seen>,
    );
    expect(screen.getByTestId("seen")).toBeTruthy();
    expect(screen.getByLabelText("A line")).toBeTruthy();
  });

  it("a TraceInk outside Seen is simply drawn", async () => {
    motionOn();
    await render(
      <SketchSheet name="bare" w={100} h={40} label="Bare">
        <TraceInk k="b-line" shape={{ t: "line", x1: 4, y1: 20, x2: 96, y2: 20 }} />
      </SketchSheet>,
    );
    expect(screen.getByTestId("sketch-bare")).toBeTruthy();
  });

  it.each([true, false])("the curve, the night of sleep, the spike and the dose picture render (Reduce Motion %s)", async (reduce) => {
    if (!reduce) motionOn();
    await render(
      <View>
        <CurveWidget d={{ kind: "sdt", title: "Signal and noise" } as never} />
        <CurveWidget d={{ kind: "forgetting", title: "Forgetting" } as never} />
        <HypnogramWidget d={{} as never} />
        <ActionPotentialWidget d={{ title: "The spike" } as never} />
        <DoseSketch title="Lithium levels" shape="window" />
        <DoseSketch title="Two targets" shape="targets" />
        <DoseSketch title="A ceiling" shape="ceiling" />
      </View>,
    );
    expect(screen.getAllByTestId("w-curve")).toHaveLength(2);
    expect(screen.getByTestId("w-hypnogram")).toBeTruthy();
    expect(screen.getByTestId("w-actionpotential")).toBeTruthy();
    expect(screen.getByTestId("d-dose-window")).toBeTruthy();
    expect(screen.getByTestId("d-dose-ceiling")).toBeTruthy();
  });
});

describe("results", () => {
  beforeAll(async () => {
    await session.boot();
    await session.signIn("ananya@example.com", "pw");
    await session.choosePin("2580");
  });

  async function finish(right: number) {
    const submit = jest.fn(async (picks: Record<string, number>) => ({ right, total: 3, review: fx.review(picks) }));
    const onDone = jest.fn();
    await render(<QuizRunner sitting="s1:0" title="Checkpoint 1" questions={fx.testQuestions} submit={submit} onDone={onDone} doneLabel="Back" />);
    for (const pick of [1, 2, 0]) {
      await fireEvent.press(screen.getByTestId(`option-${pick}`));
      await fireEvent.press(screen.getByTestId("quiz-next"));
    }
    await screen.findByTestId("quiz-result");
    return onDone;
  }

  it("a finished test is closed by the rule; the button under it still works", async () => {
    const onDone = await finish(2);
    expect(screen.getByTestId("quiz-rule", { includeHiddenElements: true }).props.pointerEvents).toBe("none");
    expect(screen.queryByTestId("quiz-stamp", { includeHiddenElements: true })).toBeNull();
    await fireEvent.press(screen.getByTestId("quiz-done"));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("full marks gets the stamp", async () => {
    await finish(3);
    expect(screen.getByTestId("quiz-stamp", { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByText("FULL MARKS", { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByText("Every one right")).toBeTruthy();
  });

  it("a finished round is closed by the rule after its numbers", async () => {
    await render(
      <GameFrame title="Blitz">
        <EndPanel score="240" right={8} total={10} stats={[{ label: "Right", value: "8" }, { label: "Wrong", value: "2" }]} />
      </GameFrame>,
    );
    expect(screen.getByTestId("end-rule", { includeHiddenElements: true }).props.pointerEvents).toBe("none");
  });

  it("no numbers, no rule", async () => {
    await render(
      <GameFrame title="Blitz">
        <EndPanel score="240" right={8} total={10} />
      </GameFrame>,
    );
    expect(screen.queryByTestId("end-rule", { includeHiddenElements: true })).toBeNull();
  });
});
