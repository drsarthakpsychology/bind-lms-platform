/** Added ahead: only Today and Me in the bar, and no OPD pop-up, until the first day. */
import { screen } from "@testing-library/react-native";
import * as React from "react";
import { Text } from "react-native";

import { render } from "./utils";

let mockStart: string | null = null;
jest.mock("@/api/queries", () => ({ ...jest.requireActual("@/api/queries"), useMe: () => ({ data: { startsOn: mockStart } }) }));
jest.mock("@/clinic/must-fill", () => ({ OpdMustFill: () => { const { Text: T } = jest.requireActual("react-native"); return <T>must fill</T>; } }));
jest.mock("@/moments/host", () => ({ MomentHost: () => null }));
jest.mock("@/nav/study", () => ({ loadStudySide: async () => undefined }));
jest.mock("@/nav/tabs", () => ({ TabBar: ({ tabs }: { tabs: { title: string; hidden?: boolean }[] }) => { const { Text: T } = jest.requireActual("react-native"); return <T testID="bar">{tabs.filter((t) => !t.hidden).map((t) => t.title).join(",")}</T>; } }));

import StudentTabs from "../app/(student)/_layout";

const bar = () => screen.getByTestId("bar").props.children as string;

it("waiting: Today and Me only, no pop-up", async () => {
  mockStart = "2027-01-05";
  await render(<><StudentTabs /><Text>x</Text></>);
  expect(bar()).toBe("Today,Me");
  expect(screen.queryByText("must fill")).toBeNull();
});
it("started: all five", async () => {
  mockStart = null;
  await render(<StudentTabs />);
  expect(bar()).toBe("Today,Learn,Practise,Clinic,Me");
  expect(screen.getByText("must fill")).toBeTruthy();
});
