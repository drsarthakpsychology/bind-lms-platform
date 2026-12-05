import { fireEvent, screen, waitFor, within } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { AccessibilityInfo, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import * as Reanimated from "react-native-reanimated";

import { ApiFailure } from "@/api/errors";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { haptic } from "@/lib/haptics";
import { play } from "@/practise/api";
import type * as C from "@/practise/contract";
import { DailyCase } from "@/practise/cases/daily";
import { DetectiveCase } from "@/practise/cases/detective";
import { EndPanel, GameFrame, MoveError, resetMoveWarn, Verdict } from "@/practise/frame";
import { DuelGame } from "@/practise/games/duel";
import { WardGame, WardTeam } from "@/practise/games/ward";
import { MockResultScreen } from "@/practise/prep/mock";
import { SortGame } from "@/practise/games/sort";
import { AnswerRow, AskFirst, Tile, TileTick } from "@/practise/parts";
import { RichCaseScreen } from "@/practise/player/rich";
import { say } from "@/practise/say";
import { light } from "@/theme";
import { render } from "./utils";

const params = useLocalSearchParams as jest.Mock;

beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
let said: jest.SpyInstance;
beforeEach(() => {
  mock.reset();
  params.mockReturnValue({});
  said = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
});
afterEach(() => said.mockRestore());

const press = async (id: string) => {
  await waitFor(() => expect(screen.getByTestId(id)).toBeTruthy());
  await fireEvent.press(screen.getByTestId(id));
};
const colourOf = (node: { props: { style?: unknown } }) => (StyleSheet.flatten(node.props.style as never) as { color?: string }).color;

describe("screen readers hear the result", () => {
  it("a verdict is said (live regions only speak on Android), without the mark-up", async () => {
    await render(<Verdict right={false} title="Not this one" why="The **next** clue is open." />);
    expect(said).toHaveBeenCalledWith("Not this one The next clue is open.");
  });
  it("the end of a round says the result once", async () => {
    await render(
      <GameFrame title="Blitz">
        <EndPanel score="240" line="A new best." right={8} total={10} />
      </GameFrame>,
    );
    await waitFor(() => expect(said).toHaveBeenCalledWith("Round over. 240. A new best."));
    expect(said.mock.calls.filter((c) => String(c[0]).startsWith("Round over")).length).toBe(1);
  });
  it("a move that did not go through is said", async () => {
    await render(<MoveError text="Connection lost. Your answer was not sent. Try again." />);
    expect(said).toHaveBeenCalledWith("Connection lost. Your answer was not sent. Try again.");
  });
  it("say drops empty lines", () => {
    say("  ");
    say(null);
    expect(said).not.toHaveBeenCalled();
  });
});

describe("the frame", () => {
  // The "The case" pill takes taps only once the case has scrolled away: stand in for that scroll.
  beforeEach(() => {
    jest.spyOn(Reanimated, "useAnimatedReaction").mockImplementation(((_prepare: unknown, react: (on: boolean, was: boolean | null) => void) => {
      React.useEffect(() => react(true, false), [react]);
    }) as never);
  });
  afterEach(() => jest.restoreAllMocks());
  it("the title is a heading and a long case stays one tap away", async () => {
    await render(
      <GameFrame title="A long case" peek={{ label: "The case", content: <View testID="the-case-again" /> }}>
        <View />
      </GameFrame>,
    );
    expect(screen.getByRole("header", { name: "A long case" })).toBeTruthy();
    expect(screen.queryByTestId("the-case-again")).toBeNull();
    await press("peek");
    await waitFor(() => expect(screen.getByTestId("the-case-again")).toBeTruthy());
  });
  it("the full case player offers the case again from the pill", async () => {
    await render(<RichCaseScreen />);
    await press("peek");
    await waitFor(() => expect(screen.getByTestId("peek-case")).toBeTruthy());
    // The whole case, not the folded one.
    expect(within(screen.getByTestId("peek-case")).queryByTestId("case-fold")).toBeNull();
  });
});

describe("answers and tiles", () => {
  function Sends() {
    const [busy, setBusy] = React.useState(false);
    return (
      <>
        <AnswerRow index={0} text="Panic disorder" testID="row-0" disabled={busy} sending={busy} onPress={() => setBusy(true)} />
        <AnswerRow index={1} text="Social anxiety" testID="row-1" disabled={busy} sending={busy} />
      </>
    );
  }
  it("a tapped answer holds ink while the rows wait for the server", async () => {
    await render(<Sends />);
    await fireEvent.press(screen.getByTestId("row-0"));
    await waitFor(() => expect(screen.getByTestId("row-0").props.accessibilityState).toMatchObject({ selected: true, disabled: true }));
    expect(screen.getByTestId("row-1").props.accessibilityState).toMatchObject({ selected: false });
  });
  it("a row never shows as sent unless the screen says it is sending", async () => {
    function Locks() {
      const [off, setOff] = React.useState(false);
      return <AnswerRow index={0} text="Panic disorder" testID="row-0" disabled={off} onPress={() => setOff(true)} />;
    }
    await render(<Locks />);
    await fireEvent.press(screen.getByTestId("row-0"));
    await waitFor(() => expect(screen.getByTestId("row-0").props.accessibilityState).toMatchObject({ disabled: true }));
    expect(screen.getByTestId("row-0").props.accessibilityState).toMatchObject({ selected: false });
  });
  it("a ticked row keeps its words readable when the tile turns ink", async () => {
    await render(
      <Tile state="on" testID="t">
        <TileTick ticked text="Low mood for two weeks" note="Fair" />
      </Tile>,
    );
    // Ink tile, so the words take the page colour (they used to stay ink on ink).
    expect(colourOf(screen.getByText("Low mood for two weeks"))).toBe(light.bg);
    expect(colourOf(screen.getByText("Fair"))).toBe(light.bg);
  });
  it("a way out that ends the round asks first", async () => {
    const yes = jest.fn();
    await render(<AskFirst label="Give up and see the answer" title="Give up on this patient?" body="You see the answer and this case is over." yes="Show me the answer" onYes={yes} testID="out" />);
    await press("out");
    expect(yes).not.toHaveBeenCalled();
    await press("out-no");
    expect(yes).not.toHaveBeenCalled();
    await press("out");
    await press("out-yes");
    expect(yes).toHaveBeenCalledTimes(1);
  });
});

describe("games", () => {
  it("Criteria sort: a picked-up card keeps its words (ink card, page-coloured text) and placing it is said", async () => {
    await render(
      <GestureHandlerRootView>
        <SortGame />
      </GestureHandlerRootView>,
    );
    await press("start-play");
    await waitFor(() => expect(screen.getAllByTestId(/^sort-tile-/).length).toBe(1));
    const card = screen.getAllByTestId(/^sort-tile-/)[0]!;
    await fireEvent.press(card);
    await waitFor(() => expect(screen.getAllByTestId(/^sort-tile-/)[0]!.props.accessibilityState).toMatchObject({ selected: true }));
    const words = within(screen.getAllByTestId(/^sort-tile-/)[0]!).getByRole("header");
    expect(colourOf(words)).toBe(light.bg);
    await fireEvent.press(screen.getByTestId("sort-bin-0"));
    await waitFor(() => expect(said.mock.calls.some((c) => String(c[0]).startsWith("Placed in "))).toBe(true));
  });
  it("Case files: a document opens under its own row", async () => {
    await render(<DetectiveCase />);
    await press("choice-files");
    await press("start-play");
    await press("casefile-doc-eeg");
    await waitFor(() => expect(screen.getByTestId("casefile-open-doc")).toBeTruthy());
    expect(within(screen.getByTestId("casefile-open-doc")).getByText(/EEG normal throughout/)).toBeTruthy();
  });
  it("Daily case: backing out of giving up keeps the case open", async () => {
    await render(<DailyCase />);
    await press("daily-giveup");
    await press("daily-giveup-no");
    expect(screen.queryByTestId("game-over")).toBeNull();
    expect(screen.getByTestId("daily-guess")).toBeTruthy();
  });
});

describe("failed moves", () => {
  it("warn the hand at most once in five seconds, however many fail", async () => {
    resetMoveWarn();
    const warn = jest.spyOn(haptic, "warn").mockImplementation(() => undefined);
    const now = jest.spyOn(Date, "now");
    now.mockReturnValue(100_000);
    const view = await render(<MoveError text="Connection lost. Your answer was not sent. Try again." />);
    now.mockReturnValue(102_000);
    await view.rerender(<MoveError text="That didn't work. Try again." />);
    // Every failure is still said.
    await waitFor(() => expect(said).toHaveBeenCalledTimes(2));
    expect(warn).toHaveBeenCalledTimes(1);
    now.mockReturnValue(105_500);
    await view.rerender(<MoveError text="Connection lost. Your answer was not sent. Try again." />);
    await waitFor(() => expect(warn).toHaveBeenCalledTimes(2));
    warn.mockRestore();
    now.mockRestore();
  });
});

describe("with the network off", () => {
  const offline = () => jest.spyOn(api, "post").mockRejectedValue(new ApiFailure("network", "No internet. Check your connection and try again."));

  it("Clinic detective: a guess that cannot be sent says so, keeps the round, and works when the line is back", async () => {
    await render(<DetectiveCase />);
    await press("start-play");
    await waitFor(() => expect(screen.getByTestId("detective-option-0")).toBeTruthy());
    const down = offline();
    await fireEvent.press(screen.getByTestId("detective-option-0"));
    await waitFor(() => expect(screen.getByTestId("move-error")).toBeTruthy());
    expect(screen.getByText(/Your answer was not sent/)).toBeTruthy();
    // Nothing was counted and the answers can be tapped again.
    expect(screen.getByText(/clue 1 of 4/)).toBeTruthy();
    expect(screen.getByTestId("detective-option-0").props.accessibilityState).toMatchObject({ disabled: false });
    down.mockRestore();
    await fireEvent.press(screen.getByTestId("detective-option-0"));
    await waitFor(() => expect(screen.queryByTestId("move-error")).toBeNull());
    await waitFor(() => expect(screen.getByText(/clue 2 of 4|on clue 1/)).toBeTruthy());
  });

  it("Daily case: a move that cannot be sent keeps the case open", async () => {
    await render(<DailyCase />);
    await waitFor(() => expect(screen.getByTestId("daily-clue")).toBeTruthy());
    const down = offline();
    await fireEvent.press(screen.getByTestId("daily-clue"));
    await waitFor(() => expect(screen.getByTestId("move-error")).toBeTruthy());
    expect(screen.getByTestId("daily-guess")).toBeTruthy();
    expect(screen.queryByTestId("game-over")).toBeNull();
    down.mockRestore();
  });

  it("Criteria sort: a check that cannot be sent keeps all sixteen cards where they were put", async () => {
    await render(
      <GestureHandlerRootView>
        <SortGame />
      </GestureHandlerRootView>,
    );
    await press("start-play");
    for (let i = 0; i < 16; i++) {
      await waitFor(() => expect(screen.getAllByTestId(/^sort-tile-/).length).toBe(1));
      await fireEvent.press(screen.getAllByTestId(/^sort-tile-/)[0]!);
      await fireEvent.press(screen.getByTestId(`sort-bin-${Math.floor(i / 4)}`));
    }
    const down = offline();
    await press("sort-check");
    await waitFor(() => expect(screen.getByTestId("move-error")).toBeTruthy());
    expect(screen.getByText("16 of 16 placed")).toBeTruthy();
    expect(screen.getByTestId("sort-check").props.accessibilityState).toMatchObject({ disabled: false });
    down.mockRestore();
  });

  it("Ward Week: patients that do not load give a way on, not a Start that does nothing", async () => {
    mock.setScenario("error");
    await render(<WardGame />);
    await waitFor(() => expect(screen.getByTestId("frame-error")).toBeTruthy());
    expect(screen.queryByTestId("start-play")).toBeNull();
    mock.setScenario("default");
    await fireEvent.press(screen.getByText("Try again"));
    await waitFor(() => expect(screen.getByTestId("ward-start")).toBeTruthy());
  });

  it("Ward Week team: a team that never arrives gives a way back, not a skeleton for ever", async () => {
    const down = offline();
    const back = jest.fn();
    await render(<WardTeam teamId="t-none" onExit={back} />);
    expect(screen.getByTestId("frame-loading")).toBeTruthy();
    await waitFor(() => expect(screen.getByTestId("ward-team-offline")).toBeTruthy(), { timeout: 9000 });
    await fireEvent.press(screen.getByText("Back to Ward Week"));
    expect(back).toHaveBeenCalled();
    down.mockRestore();
  }, 15000);
});

describe("coming back", () => {
  it("Ward Week: a patient left half way offers Carry on and opens at the saved session", async () => {
    const tool = await api.get<C.PractiseTool>("/practise/tools/ward");
    const id = (tool.data.campaigns as { id: string }[])[0]!.id;
    const start = await play<{ token: string; scene: { decision: { options: { id: string }[] } | null } }>("ward", "start", id, { papers: true });
    const moved = await play<{ token: string }>("ward", "pick", { token: start.token, option: start.scene.decision!.options[0]!.id }, { papers: true });
    await play("cases", "mark", "ward", id, { token: moved.token });
    await render(<WardGame />);
    await waitFor(() => expect(screen.getByTestId("start-play")).toBeTruthy());
    await waitFor(() => expect(screen.getByText("Carry on")).toBeTruthy());
    await press("start-play");
    await waitFor(() => expect(screen.getByTestId("game-ward")).toBeTruthy());
  });
});

describe("the last skimmed screens", () => {
  it("Differential duel: after the reveal your own pick is marked in words", async () => {
    await render(<DuelGame />);
    await press("start-play");
    await press("duel-dx-0");
    await press("duel-feature-0");
    await waitFor(() => expect(String(screen.getByTestId("duel-feature-0").props.accessibilityLabel)).toMatch(/Your answer|Correct answer/), { timeout: 9000 });
    expect(screen.getByTestId("duel-dx-line").props.children).toBeTruthy();
    expect(screen.getByText(/Your diagnosis: .*(Right\.|It is )/)).toBeTruthy();
  }, 15000);

  it("a saved mock result shows its score (it has no game frame to hold the number)", async () => {
    const specs = await api.get<C.PrepMocks>("/prep/mock");
    const spec = (specs.specs as unknown as { id: string }[])[0]!;
    const paper = await play<{ specId: string; attemptId: string; sections: { title: string; questions: { id: string }[] }[] }>("prep", "mockStart", spec.id);
    await play("prep", "mockSubmit", { specId: paper.specId, attemptId: paper.attemptId, sections: paper.sections.map((x) => ({ title: x.title, ids: x.questions.map((q) => q.id) })), answers: {}, marked: [], times: {} });
    const after = await api.get<C.PrepMocks>("/prep/mock");
    const saved = (after.history as unknown as { id: string }[])[0]!;
    params.mockReturnValue({ id: saved.id });
    await render(<MockResultScreen />);
    await waitFor(() => expect(screen.getByTestId("mock-saved")).toBeTruthy());
    await waitFor(() => expect(screen.getByTestId("end-score")).toBeTruthy());
    // Reviewing "Blank" steps through the blank ones only.
    await fireEvent.press(screen.getByText(/^Blank \d+/));
    await press("mock-review-1");
    await waitFor(() => expect(screen.getByTestId("mock-review-prev").props.accessibilityState).toMatchObject({ disabled: true }));
  });
});
