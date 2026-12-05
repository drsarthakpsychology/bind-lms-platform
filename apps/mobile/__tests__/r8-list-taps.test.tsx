import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";
import { TextInput } from "react-native";

import { Button, Chips, Row, Screen, screenList } from "@/ds";
import { MoreButton } from "@/ds/more";
import { render } from "./utils";

/**
 * Round 8: the real FlashList (round 7's list mode in Screen), not the stand-in
 * the other tests use. Every part a list screen has (a search field and chips in
 * the header, rows, "Show older" under the list) must answer one tap, and keep
 * answering after the screen redraws.
 */
jest.unmock("@shopify/flash-list");
jest.mock("@shopify/flash-list/dist/recyclerview/utils/measureLayout", () => {
  const actual = jest.requireActual("@shopify/flash-list/dist/recyclerview/utils/measureLayout");
  return {
    ...actual,
    measureParentSize: jest.fn(() => ({ x: 0, y: 0, width: 400, height: 900 })),
    measureFirstChildLayout: jest.fn(() => ({ x: 0, y: 0, width: 400, height: 900 })),
    measureItemLayout: jest.fn(() => ({ x: 0, y: 0, width: 400, height: 100 })),
  };
});

type F = "all" | "open";

function ListScreen({ onRow, onHead, onMore }: { onRow: (id: string, filter: F) => void; onHead: () => void; onMore: () => void }) {
  const [filter, setFilter] = React.useState<F>("all");
  const [q, setQ] = React.useState("");
  const data = React.useMemo(() => Array.from({ length: 40 }, (_, i) => `r${i}`), []);
  return (
    <Screen
      title="List"
      list={screenList<string>({
        data,
        keyOf: (x) => x,
        // The handler reads the screen's current filter: a row drawn before the filter changed must not keep the old one.
        render: (x) => <Row title={x} onPress={() => onRow(x, filter)} testID={`row-${x}`} />,
        after: <MoreButton more busy={false} error={null} onPress={onMore} testID="more" />,
      })}
    >
      <TextInput testID="search" value={q} onChangeText={setQ} />
      <Chips scroll label="Show" options={[{ id: "all", name: "All" }, { id: "open", name: "Open" }]} value={filter} onChange={setFilter} />
      <Button kind="quiet" label="Head action" onPress={onHead} />
    </Screen>
  );
}

describe("Screen list mode with the real FlashList", () => {
  it("header buttons, rows and the button under the list each fire on one tap, also after a redraw", async () => {
    const onRow = jest.fn();
    const onHead = jest.fn();
    const onMore = jest.fn();
    await render(<ListScreen onRow={onRow} onHead={onHead} onMore={onMore} />);
    await waitFor(() => expect(screen.getByTestId("row-r0")).toBeTruthy());

    await fireEvent.press(screen.getByRole("button", { name: "Head action" }));
    expect(onHead).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByTestId("row-r1"));
    expect(onRow).toHaveBeenLastCalledWith("r1", "all");

    // Typing in the header redraws the screen; the header button and rows still answer.
    await fireEvent.changeText(screen.getByTestId("search"), "a");
    await fireEvent.press(screen.getByRole("button", { name: "Head action" }));
    expect(onHead).toHaveBeenCalledTimes(2);

    // A chip in the header changes what a row's tap means: the row must use the new one.
    await fireEvent.press(screen.getByText("Open"));
    await act(async () => undefined);
    await fireEvent.press(screen.getByTestId("row-r1"));
    expect(onRow).toHaveBeenLastCalledWith("r1", "open");
    expect(onRow).toHaveBeenCalledTimes(2);

    await waitFor(() => expect(screen.getByTestId("more")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("more"));
    expect(onMore).toHaveBeenCalledTimes(1);
  });
});
