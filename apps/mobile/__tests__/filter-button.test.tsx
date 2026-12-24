import { fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";
import { Text } from "react-native";

import { filterGroup, FilterRow, Filters } from "@/ds";
import { pickFilter, render } from "./utils";

/** The one small Filter button (src/ds/filter.tsx). */
function Page({ row }: { row?: boolean }) {
  const [time, setTime] = React.useState<"" | "am" | "pm">("");
  const [batch, setBatch] = React.useState("");
  const [show, setShow] = React.useState<"wait" | "all">("wait");
  const groups = [
    filterGroup({ label: "Time of day", value: time, onChange: setTime, testID: "time", options: [{ id: "", name: "Any time" }, { id: "am", name: "Morning" }, { id: "pm", name: "Evening", count: 4 }] }),
    filterGroup({ label: "Batch", value: batch, onChange: setBatch, testID: "batch", options: [{ id: "", name: "All" }, { id: "b2", name: "Batch 2" }] }),
    ...(row ? [filterGroup({ label: "Show", value: show, onChange: setShow, testID: "show", say: true, options: [{ id: "wait", name: "Waiting" }, { id: "all", name: "All" }] })] : []),
  ];
  return (
    <>
      {row ? (
        <FilterRow groups={groups} testID="f">
          <Text>search</Text>
        </FilterRow>
      ) : (
        <Filters groups={groups} testID="f" />
      )}
      <Text testID="state">{`${time}|${batch}|${show}`}</Text>
    </>
  );
}
const state = () => screen.getByTestId("state").props.children;

describe("the Filter button", () => {
  it("changes nothing until Apply, then one line says what is on with one tap to clear", async () => {
    await render(<Page />);
    expect(screen.queryByTestId("time-pm")).toBeNull();
    await fireEvent.press(screen.getByTestId("f"));
    await fireEvent.press(screen.getByTestId("time-pm"));
    expect(state()).toBe("||wait");
    await fireEvent.press(screen.getByTestId("batch-b2"));
    await fireEvent.press(screen.getByTestId("f-apply"));
    expect(state()).toBe("pm|b2|wait");
    expect(screen.getByTestId("f-line").props.children).toBe("Evening, Batch 2");
    expect(screen.getByLabelText("Filter, 2 on: Evening, Batch 2")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("f-clear"));
    expect(state()).toBe("||wait");
    expect(screen.queryByTestId("f-line")).toBeNull();
  });

  it("says a normal choice that already narrows the list, without a Clear", async () => {
    await render(<Page row />);
    expect(screen.getByTestId("f-line").props.children).toBe("Waiting");
    expect(screen.queryByTestId("f-clear")).toBeNull();
    await pickFilter("f", "show-all");
    expect(state()).toBe("||all");
    expect(screen.getByTestId("f-clear")).toBeTruthy();
  });
});
