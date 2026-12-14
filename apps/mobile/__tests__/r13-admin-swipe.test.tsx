import { fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";

import { FilterChips, SWIPE_W, SwipeRow, swipeRest } from "@/admin/kit";
import { T } from "@/ds";
import { render } from "./utils";

describe("admin swipe row and chips on the UI thread", () => {
  it("rests open past half way or on a quick flick left, closed otherwise", () => {
    expect(swipeRest(-SWIPE_W * 0.6, 0)).toBe(-SWIPE_W);
    expect(swipeRest(-SWIPE_W * 0.4, 0)).toBe(0);
    expect(swipeRest(-10, -900)).toBe(-SWIPE_W);
    expect(swipeRest(-SWIPE_W, 900)).toBe(0);
  });

  it("keeps the action as a pressable button and a named screen reader action", async () => {
    const onPress = jest.fn();
    await render(
      <SwipeRow action={{ label: "Revoke", onPress, danger: true }} testID="sw">
        <T>Asha</T>
      </SwipeRow>,
    );
    await fireEvent.press(screen.getByTestId("sw-action"));
    expect(onPress).toHaveBeenCalledTimes(1);
    await fireEvent(screen.getByTestId("sw"), "accessibilityAction", { nativeEvent: { actionName: "Revoke" } });
    expect(onPress).toHaveBeenCalledTimes(2);
  });

  it("a switched-off row is just its content", async () => {
    await render(
      <SwipeRow action={{ label: "Revoke", onPress: jest.fn() }} enabled={false} testID="sw">
        <T>Asha</T>
      </SwipeRow>,
    );
    expect(screen.queryByTestId("sw")).toBeNull();
    expect(screen.getByText("Asha")).toBeTruthy();
  });

  it("a filter chip answers a tap at once and says it is picked", async () => {
    const onChange = jest.fn();
    await render(<FilterChips label="Filter" value="all" onChange={onChange} options={[{ id: "all", name: "All", count: 3 }, { id: "late", name: "Late" }]} testID="f" />);
    await fireEvent(screen.getByTestId("f-late"), "pressIn");
    await fireEvent.press(screen.getByTestId("f-late"));
    expect(onChange).toHaveBeenCalledWith("late");
    expect(screen.getByLabelText("All, 3").props.accessibilityState).toMatchObject({ selected: true });
  });
});
