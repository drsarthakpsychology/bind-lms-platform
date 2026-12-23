import { fireEvent, screen, waitFor, within } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { Text } from "react-native";

import { Footer, Pinned, Screen } from "@/admin/ui";
import { session } from "@/auth";
import { AdminSessionScreen, ROSTER_CHIPS } from "@/clinic/admin/session";
import { cohortStore } from "@/clinic/api";
import { clinicMock } from "@/clinic/mock";
import { pickFilter, render } from "./utils";

/**
 * Round 17, admin convenience in the app: finding one student in a long list
 * never needs a long scroll. The finder sits in the screen's pinned place (it
 * does not scroll away), the attendance list is in name order with the states
 * as chips, and the bar for the students picked is in the pinned footer.
 */

const params = useLocalSearchParams as jest.Mock;
const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(20_000);

beforeAll(async () => {
  await session.boot();
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn("admin@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => {
  clinicMock.reset();
  cohortStore.set({ id: null });
  params.mockReturnValue({});
});

const classToday = () => clinicMock.todaySessions().find((x) => x.kind === "class")!;

describe("the admin screen's pinned places", () => {
  it("a part deep in the screen can hand up a finder and a footer; both sit outside the scrolling list", async () => {
    const Part = () => {
      const [bar, setBar] = React.useState(true);
      return (
        <>
          <Pinned>
            <Text testID="my-finder">finder</Text>
          </Pinned>
          <Footer>{bar ? <Text testID="my-bar">bar</Text> : null}</Footer>
          <Text testID="my-body" onPress={() => setBar(false)}>
            body
          </Text>
        </>
      );
    };
    await render(
      <Screen title="List" testID="s">
        <Part />
      </Screen>,
    );
    await wf(() => expect(screen.getByTestId("screen-pinned")).toBeTruthy());
    expect(within(screen.getByTestId("screen-pinned")).getByTestId("my-finder")).toBeTruthy();
    expect(within(screen.getByTestId("screen-pinned")).queryByTestId("my-body")).toBeNull();
    expect(screen.getByTestId("my-bar")).toBeTruthy();
    // Nothing picked any more: the footer goes, the finder stays.
    await fireEvent.press(screen.getByTestId("my-body"));
    await wf(() => expect(screen.queryByTestId("my-bar")).toBeNull());
    expect(screen.getByTestId("my-finder")).toBeTruthy();
  });

  it("outside an admin screen they draw where they stand", async () => {
    await render(
      <Pinned>
        <Text testID="alone">finder</Text>
      </Pinned>,
    );
    expect(screen.getByTestId("alone")).toBeTruthy();
  });
});

describe("attendance: the finder", () => {
  const open = async () => {
    const c = classToday();
    params.mockReturnValue({ id: c.id });
    await render(<AdminSessionScreen />);
    await wf(() => expect(screen.getByTestId("roster-u-student")).toBeTruthy());
    return c;
  };

  it("is pinned, and two letters find a student by the start of a name or by the roll", async () => {
    await open();
    const pinned = screen.getByTestId("screen-pinned");
    expect(within(pinned).getByTestId("roster-find-search")).toBeTruthy();
    expect(screen.getByTestId("roster-u3")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("roster-find-search"), "me");
    // Ananya Mehta and Meera Pillai start a word with "me"; Dev Malhotra does not.
    await wf(() => expect(screen.queryByTestId("roster-u8")).toBeNull());
    expect(screen.getByTestId("roster-u-student")).toBeTruthy();
    expect(screen.getByTestId("roster-u3")).toBeTruthy();
    expect(screen.getByTestId("roster-find-count").props.children).toMatch(/^2 of \d+$/);
    await fireEvent.changeText(screen.getByTestId("roster-find-search"), "000170");
    await wf(() => expect(screen.getByTestId("roster-u8")).toBeTruthy());
    expect(screen.queryByTestId("roster-u-student")).toBeNull();
    await fireEvent.press(screen.getByTestId("roster-find-clear"));
    await wf(() => expect(screen.getByTestId("roster-u-student")).toBeTruthy());
    expect(screen.queryByTestId("roster-find-clear")).toBeNull();
  });

  it("while a name is typed nothing stands between the box and the list; no match says what to do", async () => {
    await open();
    expect(screen.getByTestId("session-code")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("roster-find-search"), "an");
    await wf(() => expect(screen.queryByTestId("session-code")).toBeNull());
    await fireEvent.changeText(screen.getByTestId("roster-find-search"), "zzz");
    await wf(() => expect(screen.getByText("No student matches. Check the spelling, or try the roll number.")).toBeTruthy());
  });

  it("the list is in name order, and the states are chips with their counts (no number tiles)", async () => {
    const c = await open();
    expect(screen.queryByTestId("tile-all")).toBeNull();
    expect(ROSTER_CHIPS.map((x) => x.label)).toEqual(["Everyone", "In", "Left", "Not here", "Late", "On leave"]);
    clinicMock.state().scans[`${c.id}|u-student`] = { inAt: new Date().toISOString(), outAt: null, manual: false, note: null };
    await pickFilter("roster-find-filter", "roster-find-chips-in");
    await wf(() => expect(screen.queryByTestId("roster-u3")).toBeNull());
  });

  it("the keyboard's Search key with one student left opens that student's mark sheet, and a save clears the box", async () => {
    const c = await open();
    delete clinicMock.state().scans[`${c.id}|u-student`];
    await fireEvent.changeText(screen.getByTestId("roster-find-search"), "anan");
    await wf(() => expect(screen.queryByTestId("roster-u3")).toBeNull());
    await fireEvent(screen.getByTestId("roster-find-search"), "submitEditing");
    await wf(() => expect(screen.getByTestId("mark-save")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("mark-save"));
    await wf(() => expect(clinicMock.state().scans[`${c.id}|u-student`]?.inAt).toBeTruthy());
    await wf(() => expect(screen.getByTestId("roster-find-search").props.value).toBe(""));
  });

  it("picking: the bar for the picked students is in the pinned footer, with Pick all for the rows shown", async () => {
    await open();
    expect(screen.queryByTestId("session-pick-done")).toBeNull();
    await fireEvent.press(screen.getByTestId("session-pick"));
    await wf(() => expect(screen.getByTestId("session-pick-done")).toBeTruthy());
    expect(screen.queryByTestId("picked-bar")).toBeNull();
    await fireEvent.changeText(screen.getByTestId("roster-find-search"), "me");
    await wf(() => expect(screen.getByText("Pick all 2")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("session-pick-all"));
    await wf(() => expect(screen.getByTestId("picked-bar")).toBeTruthy());
    expect(screen.getByText("2 selected")).toBeTruthy();
    // The bar is still there with the header out of sight (a name is typed): it is not part of the list.
    expect(screen.queryByTestId("session-pick")).toBeNull();
    await fireEvent.press(screen.getByTestId("action-clear"));
    await wf(() => expect(screen.getByTestId("session-pick-done")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("session-pick-done"));
    await wf(() => expect(screen.queryByTestId("session-pick-done")).toBeNull());
  });
});
