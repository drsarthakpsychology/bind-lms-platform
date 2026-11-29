import { fireEvent, screen, waitFor, within } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { AccessibilityInfo, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { mock } from "@/api/mock/server";
import { session } from "@/auth";
import { DailyCase } from "@/practise/cases/daily";
import { DetectiveCase } from "@/practise/cases/detective";
import { EndPanel, GameFrame, MoveError, Verdict } from "@/practise/frame";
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
        <AnswerRow index={0} text="Panic disorder" testID="row-0" disabled={busy} onPress={() => setBusy(true)} />
        <AnswerRow index={1} text="Social anxiety" testID="row-1" disabled={busy} />
      </>
    );
  }
  it("a tapped answer holds ink while the rows wait for the server", async () => {
    await render(<Sends />);
    await fireEvent.press(screen.getByTestId("row-0"));
    await waitFor(() => expect(screen.getByTestId("row-0").props.accessibilityState).toMatchObject({ selected: true, disabled: true }));
    expect(screen.getByTestId("row-1").props.accessibilityState).toMatchObject({ selected: false });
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
